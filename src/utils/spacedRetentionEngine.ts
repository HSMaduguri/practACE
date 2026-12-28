/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Closed-Loop Weak-Area & Spaced-Retention Engine
 *
 * Implements a Leitner / SM-2 hybrid spaced-repetition scheduler tailored for
 * CA & CMA exam preparation:
 *   Box 0 (1 day) -> Box 1 (3 days) -> Box 2 (7 days) -> Box 3 (14 days) -> Box 4 (30 days)
 *
 * Closed Loop:
 *   1. Signals enter automatically from:
 *      - Missed MCQs in Practice Arena / QuizView
 *      - Low-confidence Flashcards (1★–2★) in FlashcardsView
 *      - Revision Planner completed chapters aging past retention window (>= 7d / >= 14d)
 *      - Manual student pinning of tough chapters
 *   2. Engine computes a unified, priority-sorted Spaced Review Queue (Due Today,
 *      Overdue, Critical Weak Chapters, Fading Memory).
 *   3. Student acts in one click:
 *      - Inline Recall Check-In (Forgot / Hard / Good / Mastered) updates next interval
 *      - Push to Today's Daily Planner (+ Daily Target)
 *      - Launch directly in Study Room Focus Timer
 */

import { SubjectId } from '../types';
import { CALevel, getActiveCALevel } from '../data/curriculumLevels';
import { getLevelScopedKey, getRevisionSubjectStorageKey } from './levelStorage';
import { getSystemLocalDateString, toIsoLocalDate } from './revisionPlannerHelpers';
import { notifyStudyPipelineChanged } from './studyPipelineStore';
import { getWeakChaptersForSubjects, loadMistakeBank, WeakChapterSignal } from './weakAreaEngine';

export const SPACED_RETENTION_STORAGE_KEY = 'practca_spaced_retention_cards_v1';
export const SPACED_RETENTION_UPDATED_EVENT = 'practca_spaced_retention_updated';

export type RecallRating = 'forgot' | 'hard' | 'good' | 'mastered';

export type RetentionCardSource =
  | 'mcq_mistake'
  | 'flashcard_low_confidence'
  | 'revision_decay'
  | 'manual';

export interface SpacedRetentionCard {
  id: string; // `${subjectId}::${normalizedChapter}`
  subjectId: SubjectId;
  chapterName: string;
  box: 0 | 1 | 2 | 3 | 4;
  intervalDays: number;
  retentionStrength: number; // 0 - 100
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedAt: string; // ISO
  reviewCount: number;
  lapseCount: number;
  sources: RetentionCardSource[];
  note?: string;
  updatedAt: string; // ISO
}

export interface ComputedRetentionItem {
  id: string;
  subjectId: SubjectId;
  chapterName: string;
  box: 0 | 1 | 2 | 3 | 4;
  intervalDays: number;
  retentionStrength: number;
  nextReviewDate: string;
  daysUntilDue: number; // negative = overdue, 0 = due today, positive = upcoming
  isDue: boolean;
  isVirtualDecay: boolean;
  severity: 'critical' | 'due' | 'upcoming';
  reason: string;
  unresolvedMistakes: number;
  mcqAccuracy: number | null;
  lowConfidenceCards: number;
  sources: RetentionCardSource[];
  reviewCount: number;
  lapseCount: number;
}

export interface RetentionQueueSummary {
  dueTodayCount: number;
  overdueCount: number;
  criticalCount: number;
  unresolvedMistakesTotal: number;
  examReadyCount: number; // Box 3 or 4 & not overdue
  totalTrackedCount: number;
  items: ComputedRetentionItem[];
}

const BOX_INTERVALS: Record<0 | 1 | 2 | 3 | 4, number> = {
  0: 1,
  1: 3,
  2: 7,
  3: 14,
  4: 30,
};

function normalizeChapterSlug(name: string): string {
  return (name || 'General')
    .toLowerCase()
    .replace(/^(chapter|unit|module|study note)\s*\d+[:.\-\s]*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function buildRetentionCardId(subjectId: SubjectId, chapterName: string): string {
  const slug = normalizeChapterSlug(chapterName) || (chapterName || 'general').toLowerCase().trim();
  return `${subjectId}::${slug}`;
}

function addDaysToIsoDate(baseDateStr: string, days: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days, 12, 0, 0);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function diffDaysBetweenIso(targetDateStr: string, baseDateStr: string): number {
  const [ty, tm, td] = targetDateStr.split('-').map(Number);
  const [by, bm, bd] = baseDateStr.split('-').map(Number);
  const tMs = new Date(ty, (tm || 1) - 1, td || 1, 12, 0, 0).getTime();
  const bMs = new Date(by, (bm || 1) - 1, bd || 1, 12, 0, 0).getTime();
  return Math.round((tMs - bMs) / (1000 * 60 * 60 * 24));
}

export function loadSpacedRetentionCards(
  level: CALevel = getActiveCALevel()
): Record<string, SpacedRetentionCard> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getLevelScopedKey(SPACED_RETENTION_STORAGE_KEY, level));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSpacedRetentionCards(
  cards: Record<string, SpacedRetentionCard>,
  level: CALevel = getActiveCALevel(),
  options?: { silent?: boolean }
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      getLevelScopedKey(SPACED_RETENTION_STORAGE_KEY, level),
      JSON.stringify(cards)
    );
    if (!options?.silent) {
      window.dispatchEvent(new Event(SPACED_RETENTION_UPDATED_EVENT));
      window.dispatchEvent(new Event('practca_weak_areas_updated'));
      notifyStudyPipelineChanged('revision', level);
    }
  } catch {
    // ignore quota errors
  }
}

/**
 * Automatically creates or updates a Spaced Retention Card when a learning signal
 * occurs (missed MCQ, low-confidence flashcard, high-confidence recall, or manual pin).
 */
export function recordRetentionSignal(params: {
  subjectId: SubjectId;
  chapterName: string;
  source: RetentionCardSource;
  outcome: 'lapse' | 'weak' | 'reinforce';
  note?: string;
  level?: CALevel;
}): SpacedRetentionCard {
  const level = params.level || getActiveCALevel();
  const todayStr = getSystemLocalDateString();
  const nowIso = new Date().toISOString();
  const cleanChapter = (params.chapterName || 'General').trim() || 'General';
  const id = buildRetentionCardId(params.subjectId, cleanChapter);

  const cards = loadSpacedRetentionCards(level);
  const existing = cards[id];
  const mergedSources = Array.from(
    new Set<RetentionCardSource>([...(existing?.sources || []), params.source])
  );

  let nextBox: 0 | 1 | 2 | 3 | 4 = existing?.box ?? 0;
  let nextStrength = existing?.retentionStrength ?? 45;
  let nextReviewDate = todayStr;
  let lapseCount = existing?.lapseCount ?? 0;
  let reviewCount = existing?.reviewCount ?? 0;

  if (params.outcome === 'lapse') {
    nextBox = 0;
    nextStrength = Math.max(15, Math.min(nextStrength, 40) - 10);
    // Due immediately (today) for same-day remediation if missed in practice
    nextReviewDate = todayStr;
    lapseCount += 1;
  } else if (params.outcome === 'weak') {
    nextBox = existing && existing.box > 1 ? 1 : 0;
    nextStrength = Math.max(25, Math.min(nextStrength, 55) - 5);
    nextReviewDate = todayStr;
  } else {
    // Positive reinforcement (e.g., answered previously missed MCQ correctly or rated flashcard 4-5★)
    if (!existing) {
      nextBox = 1;
      nextStrength = 72;
      nextReviewDate = addDaysToIsoDate(todayStr, BOX_INTERVALS[1]);
      reviewCount = 1;
    } else {
      const bumped = Math.min(4, existing.box + 1) as 0 | 1 | 2 | 3 | 4;
      nextBox = bumped;
      nextStrength = Math.min(98, Math.max(60, existing.retentionStrength + 14));
      nextReviewDate = addDaysToIsoDate(todayStr, BOX_INTERVALS[bumped]);
      reviewCount += 1;
    }
  }

  const updated: SpacedRetentionCard = {
    id,
    subjectId: params.subjectId,
    chapterName: existing?.chapterName || cleanChapter,
    box: nextBox,
    intervalDays: BOX_INTERVALS[nextBox],
    retentionStrength: Math.round(nextStrength),
    nextReviewDate,
    lastReviewedAt: nowIso,
    reviewCount,
    lapseCount,
    sources: mergedSources,
    note: params.note ?? existing?.note,
    updatedAt: nowIso,
  };

  cards[id] = updated;
  saveSpacedRetentionCards(cards, level);
  return updated;
}

/**
 * Interactive Recall Check-In handler (Forgot / Hard / Good / Mastered).
 * Works for both persisted cards and virtual Revision-Planner decay items.
 */
export function recordSpacedRecallRating(params: {
  subjectId: SubjectId;
  chapterName: string;
  rating: RecallRating;
  level?: CALevel;
}): SpacedRetentionCard {
  const level = params.level || getActiveCALevel();
  const todayStr = getSystemLocalDateString();
  const nowIso = new Date().toISOString();
  const cleanChapter = (params.chapterName || 'General').trim() || 'General';
  const id = buildRetentionCardId(params.subjectId, cleanChapter);

  const cards = loadSpacedRetentionCards(level);
  const existing = cards[id];
  const currentBox = existing?.box ?? 0;

  let nextBox: 0 | 1 | 2 | 3 | 4 = currentBox;
  let intervalDays = BOX_INTERVALS[0];
  let retentionStrength = existing?.retentionStrength ?? 50;
  let lapseCount = existing?.lapseCount ?? 0;

  if (params.rating === 'forgot') {
    nextBox = 0;
    intervalDays = 1;
    retentionStrength = 25;
    lapseCount += 1;
  } else if (params.rating === 'hard') {
    nextBox = currentBox >= 2 ? 1 : 0;
    intervalDays = 2;
    retentionStrength = Math.max(40, Math.min(62, retentionStrength + 5));
  } else if (params.rating === 'good') {
    nextBox = Math.min(4, currentBox + 1) as 0 | 1 | 2 | 3 | 4;
    intervalDays = BOX_INTERVALS[nextBox];
    retentionStrength = Math.min(92, Math.max(68, retentionStrength + 18));
  } else {
    // mastered
    nextBox = 4;
    intervalDays = 30;
    retentionStrength = 98;
  }

  const updated: SpacedRetentionCard = {
    id,
    subjectId: params.subjectId,
    chapterName: existing?.chapterName || cleanChapter,
    box: nextBox,
    intervalDays,
    retentionStrength: Math.round(retentionStrength),
    nextReviewDate: addDaysToIsoDate(todayStr, intervalDays),
    lastReviewedAt: nowIso,
    reviewCount: (existing?.reviewCount ?? 0) + 1,
    lapseCount,
    sources: existing?.sources?.length ? existing.sources : ['manual'],
    note: existing?.note,
    updatedAt: nowIso,
  };

  cards[id] = updated;
  saveSpacedRetentionCards(cards, level);
  return updated;
}

export function removeSpacedRetentionCard(
  cardId: string,
  level: CALevel = getActiveCALevel()
): void {
  const cards = loadSpacedRetentionCards(level);
  if (!cards[cardId]) return;
  delete cards[cardId];
  saveSpacedRetentionCards(cards, level);
}

/**
 * Scans Revision Planner per-subject chapter completion dates to detect chapters
 * that were completed/revised earlier and are now entering the forgetting window
 * (>= 7 days after 1st revision, >= 14 days after 2nd+ revision).
 */
function detectRevisionMemoryDecay(
  subjectIds: SubjectId[],
  level: CALevel,
  todayStr: string
): Array<{
  id: string;
  subjectId: SubjectId;
  chapterName: string;
  daysSinceLastRev: number;
  completedStageCount: number;
  dueDate: string;
}> {
  if (typeof window === 'undefined') return [];
  const results: Array<{
    id: string;
    subjectId: SubjectId;
    chapterName: string;
    daysSinceLastRev: number;
    completedStageCount: number;
    dueDate: string;
  }> = [];

  subjectIds.forEach((subjectId) => {
    try {
      const raw = localStorage.getItem(getRevisionSubjectStorageKey(subjectId, level));
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;

      Object.entries(parsed).forEach(([chapterKey, state]: [string, any]) => {
        if (!state || typeof state !== 'object') return;
        const stages = ['baseline', 'rev1', 'rev2', 'rev3', 'rev4', 'rev5'];
        let latestDate: string | null = null;
        let completedCount = 0;

        stages.forEach((st) => {
          const entry = state[st];
          if (entry && entry.completed) {
            completedCount += 1;
            const d = toIsoLocalDate(entry.date || entry.completedAt);
            if (d && (!latestDate || d > latestDate)) {
              latestDate = d;
            }
          }
        });

        if (completedCount === 0 || !latestDate) return;
        const daysAgo = diffDaysBetweenIso(todayStr, latestDate);
        const decayWindow = completedCount === 1 ? 7 : completedCount === 2 ? 14 : 21;

        if (daysAgo >= decayWindow) {
          const cleanName = chapterKey.trim();
          if (!cleanName || cleanName.toLowerCase().includes('general / entire')) return;
          results.push({
            id: buildRetentionCardId(subjectId, cleanName),
            subjectId,
            chapterName: cleanName,
            daysSinceLastRev: daysAgo,
            completedStageCount: completedCount,
            dueDate: addDaysToIsoDate(latestDate, decayWindow),
          });
        }
      });
    } catch {
      // ignore parse failures
    }
  });

  return results;
}

/**
 * Computes the complete, priority-sorted Closed-Loop Weak-Area & Spaced-Retention Queue
 * across the student's active subjects.
 */
export function computeSpacedRetentionQueue(
  subjectIds: SubjectId[],
  level: CALevel = getActiveCALevel(),
  todayStr: string = getSystemLocalDateString()
): RetentionQueueSummary {
  const allowed = new Set<SubjectId>(subjectIds);
  const persistedCards = loadSpacedRetentionCards(level);
  const weakSignals = getWeakChaptersForSubjects(subjectIds, level);
  const decaySignals = detectRevisionMemoryDecay(subjectIds, level, todayStr);
  const mistakeBank = loadMistakeBank(level);

  const weakById = new Map<string, WeakChapterSignal>();
  weakSignals.forEach((sig) => {
    weakById.set(buildRetentionCardId(sig.subjectId, sig.chapterName), sig);
  });

  const mergedMap = new Map<string, ComputedRetentionItem>();

  // 1. Hydrate all persisted spaced-retention cards
  Object.values(persistedCards).forEach((card) => {
    if (!allowed.has(card.subjectId)) return;
    const weak = weakById.get(card.id);
    const daysUntilDue = diffDaysBetweenIso(card.nextReviewDate, todayStr);
    const isDue = daysUntilDue <= 0;

    // Effective retention strength decays slightly each overdue day
    const overdueDecay = daysUntilDue < 0 ? Math.min(35, Math.abs(daysUntilDue) * 5) : 0;
    const effectiveStrength = Math.max(10, Math.round(card.retentionStrength - overdueDecay));

    const reasons: string[] = [];
    if (weak?.reason) reasons.push(weak.reason);
    if (card.lapseCount > 0 && !weak?.unresolvedMistakes) {
      reasons.push(`${card.lapseCount} recall lapse${card.lapseCount > 1 ? 's' : ''}`);
    }
    if (daysUntilDue < 0) {
      reasons.push(`Overdue by ${Math.abs(daysUntilDue)}d (Box ${card.box})`);
    } else if (daysUntilDue === 0) {
      reasons.push(`Due for Box ${card.box} active recall today`);
    } else {
      reasons.push(`Box ${card.box} · Next recall in ${daysUntilDue}d`);
    }

    const severity: ComputedRetentionItem['severity'] =
      weak?.severity === 'critical' || daysUntilDue <= -2 || effectiveStrength < 40
        ? 'critical'
        : isDue
        ? 'due'
        : 'upcoming';

    mergedMap.set(card.id, {
      id: card.id,
      subjectId: card.subjectId,
      chapterName: card.chapterName,
      box: card.box,
      intervalDays: card.intervalDays,
      retentionStrength: effectiveStrength,
      nextReviewDate: card.nextReviewDate,
      daysUntilDue,
      isDue,
      isVirtualDecay: false,
      severity,
      reason: reasons.join(' · '),
      unresolvedMistakes: weak?.unresolvedMistakes || 0,
      mcqAccuracy: weak?.mcqAccuracy ?? null,
      lowConfidenceCards: weak?.lowConfidenceCards || 0,
      sources: card.sources,
      reviewCount: card.reviewCount,
      lapseCount: card.lapseCount,
    });
  });

  // 2. Add auto-flagged weak chapters not yet persisted as retention cards
  weakSignals.forEach((sig) => {
    const id = buildRetentionCardId(sig.subjectId, sig.chapterName);
    if (mergedMap.has(id)) return;
    const estStrength =
      sig.severity === 'critical'
        ? 30
        : sig.mcqAccuracy !== null
        ? Math.min(60, Math.max(25, sig.mcqAccuracy))
        : 45;

    mergedMap.set(id, {
      id,
      subjectId: sig.subjectId,
      chapterName: sig.chapterName,
      box: 0,
      intervalDays: 1,
      retentionStrength: estStrength,
      nextReviewDate: todayStr,
      daysUntilDue: 0,
      isDue: true,
      isVirtualDecay: false,
      severity: sig.severity === 'critical' ? 'critical' : 'due',
      reason: sig.reason,
      unresolvedMistakes: sig.unresolvedMistakes,
      mcqAccuracy: sig.mcqAccuracy,
      lowConfidenceCards: sig.lowConfidenceCards,
      sources: [
        ...(sig.unresolvedMistakes > 0 ? (['mcq_mistake'] as RetentionCardSource[]) : []),
        ...(sig.lowConfidenceCards > 0
          ? (['flashcard_low_confidence'] as RetentionCardSource[])
          : []),
      ],
      reviewCount: 0,
      lapseCount: sig.unresolvedMistakes,
    });
  });

  // 3. Add Revision Planner memory-decay chapters (completed earlier, now due for recall)
  decaySignals.forEach((dec) => {
    if (mergedMap.has(dec.id)) return;
    const daysUntilDue = diffDaysBetweenIso(dec.dueDate, todayStr);
    const estStrength = Math.max(25, 78 - Math.min(50, dec.daysSinceLastRev * 2));
    mergedMap.set(dec.id, {
      id: dec.id,
      subjectId: dec.subjectId,
      chapterName: dec.chapterName,
      box: Math.min(2, dec.completedStageCount) as 0 | 1 | 2,
      intervalDays: dec.completedStageCount === 1 ? 7 : 14,
      retentionStrength: estStrength,
      nextReviewDate: dec.dueDate,
      daysUntilDue,
      isDue: true,
      isVirtualDecay: true,
      severity: daysUntilDue <= -5 ? 'critical' : 'due',
      reason: `Last revised ${dec.daysSinceLastRev}d ago · Forgetting curve check-in`,
      unresolvedMistakes: 0,
      mcqAccuracy: null,
      lowConfidenceCards: 0,
      sources: ['revision_decay'],
      reviewCount: dec.completedStageCount,
      lapseCount: 0,
    });
  });

  const items = Array.from(mergedMap.values()).sort((a, b) => {
    const rank = (it: ComputedRetentionItem) =>
      it.severity === 'critical' ? 0 : it.severity === 'due' ? 1 : 2;
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    if (a.daysUntilDue !== b.daysUntilDue) return a.daysUntilDue - b.daysUntilDue;
    return a.retentionStrength - b.retentionStrength;
  });

  const unresolvedMistakesTotal = Object.values(mistakeBank).filter((m) =>
    allowed.has(m.subjectId)
  ).length;

  return {
    dueTodayCount: items.filter((i) => i.isDue).length,
    overdueCount: items.filter((i) => i.daysUntilDue < 0).length,
    criticalCount: items.filter((i) => i.severity === 'critical').length,
    unresolvedMistakesTotal,
    examReadyCount: items.filter((i) => i.box >= 3 && !i.isDue).length,
    totalTrackedCount: items.length,
    items,
  };
}

/**
 * Pushes a Spaced-Retention Recall target directly into Today's Daily Planner
 * and notifies the unified study pipeline so Daily Planner, Study Room Target Board,
 * and 24-Hour Clock all see it immediately.
 */
export function scheduleSpacedRecallTarget(params: {
  subjectId: SubjectId;
  chapterName: string;
  reason?: string;
  durationMinutes?: number;
  dateStr?: string;
  level?: CALevel;
}): { added: boolean; alreadyScheduled: boolean } {
  const level = params.level || getActiveCALevel();
  const targetDate = params.dateStr || getSystemLocalDateString();
  const duration = params.durationMinutes || 30;
  const cleanChapter = (params.chapterName || 'General').trim() || 'General';
  const title = `🔴 [High] [${params.subjectId}] Spaced Recall: ${cleanChapter}`;
  const notes = [
    'Priority: High',
    `Subject: ${params.subjectId}`,
    `Chapter: ${cleanChapter}`,
    `Duration: ${duration} mins`,
    'Source: Spaced-Retention & Weak-Area Engine',
    params.reason ? `Diagnostics: ${params.reason}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const newTask = {
    id: `srs-task-${params.subjectId}-${Date.now()}`,
    title,
    notes,
    status: 'needsAction',
    due: targetDate,
    listId: 'local-default',
    relevance: 'Revision',
    targetDurationMinutes: duration,
    subjectCode: params.subjectId,
    chapterName: cleanChapter,
  };

  let alreadyScheduled = false;

  const upsert = (storageKey: string) => {
    try {
      const raw = localStorage.getItem(storageKey);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return;
      const exists = list.some(
        (t: any) =>
          t &&
          t.status !== 'completed' &&
          !t.completed &&
          typeof t.title === 'string' &&
          t.title.toLowerCase().includes(cleanChapter.toLowerCase()) &&
          t.title.toLowerCase().includes(`[${params.subjectId.toLowerCase()}]`) &&
          (t.due === targetDate || t.dueDate === targetDate)
      );
      if (exists) {
        alreadyScheduled = true;
        return;
      }
      localStorage.setItem(storageKey, JSON.stringify([newTask, ...list]));
    } catch {
      // ignore
    }
  };

  upsert(getLevelScopedKey('practca_local_tasks', level));
  if (localStorage.getItem(getLevelScopedKey('practca_cached_cloud_tasks', level))) {
    upsert(getLevelScopedKey('practca_cached_cloud_tasks', level));
  }

  // Persist default duration mapping so Study Room picks up 30m automatically
  try {
    const durRaw = localStorage.getItem('practca_task_target_durations');
    const durMap = durRaw ? JSON.parse(durRaw) : {};
    durMap[newTask.id] = duration;
    durMap[title] = duration;
    localStorage.setItem('practca_task_target_durations', JSON.stringify(durMap));
    window.dispatchEvent(new Event('practca_task_target_durations_update'));
  } catch {}

  window.dispatchEvent(new Event('practca_tasks_updated'));
  notifyStudyPipelineChanged('tasks', level);

  return { added: !alreadyScheduled, alreadyScheduled };
}
