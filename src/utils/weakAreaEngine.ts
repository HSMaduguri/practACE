import { SubjectId, PracticeAttempt } from '../types';
import { CALevel, getActiveCALevel } from '../data/curriculumLevels';
import { getLevelScopedKey } from './levelStorage';
import { HIGH_YIELD_FLASHCARDS } from '../data/flashcards';

export interface MistakeBankEntry {
  questionId: string;
  subjectId: SubjectId;
  chapterName: string;
  missedCount: number;
  lastMissedAt: string;
}

export interface WeakChapterSignal {
  subjectId: SubjectId;
  chapterName: string;
  unresolvedMistakes: number;
  mcqAccuracy: number | null;
  mcqTotal: number;
  lowConfidenceCards: number;
  severity: 'critical' | 'needs_review';
  reason: string;
}

const MISTAKE_BANK_BASE_KEY = 'practca_mistake_bank';
const FLASHCARD_RATINGS_KEY = 'practca_flashcard_ratings';

function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeChapterKey(name: string): string {
  return (name || '')
    .toLowerCase()
    .replace(/^(chapter|unit|module|study note)\s*\d+[:.\-\s]*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function chaptersRoughlyMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a.trim().toLowerCase() === b.trim().toLowerCase()) return true;
  const na = normalizeChapterKey(a);
  const nb = normalizeChapterKey(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

export function loadMistakeBank(level: CALevel = getActiveCALevel()): Record<string, MistakeBankEntry> {
  try {
    const raw = localStorage.getItem(getLevelScopedKey(MISTAKE_BANK_BASE_KEY, level));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMistakeBank(
  bank: Record<string, MistakeBankEntry>,
  level: CALevel = getActiveCALevel()
): void {
  try {
    localStorage.setItem(getLevelScopedKey(MISTAKE_BANK_BASE_KEY, level), JSON.stringify(bank));
    window.dispatchEvent(new Event('practca_weak_areas_updated'));
  } catch {}
}

/**
 * Updates the level-scoped mistake bank whenever an MCQ is answered in Practice or Test mode.
 * Incorrect answers add/increment the question in the Mistake Review Queue.
 * Correct answers resolve and remove the question from the queue.
 */
export function recordMcqOutcome(params: {
  questionId: string;
  subjectId: SubjectId;
  chapterName: string;
  isCorrect: boolean;
  level?: CALevel;
}): { resolvedFromQueue: boolean; remainingCount: number } {
  const level = params.level || getActiveCALevel();
  const bank = loadMistakeBank(level);
  let resolvedFromQueue = false;

  if (params.isCorrect) {
    if (bank[params.questionId]) {
      delete bank[params.questionId];
      resolvedFromQueue = true;
      saveMistakeBank(bank, level);
    }
  } else {
    const prev = bank[params.questionId];
    bank[params.questionId] = {
      questionId: params.questionId,
      subjectId: params.subjectId,
      chapterName: params.chapterName || 'General',
      missedCount: (prev?.missedCount || 0) + 1,
      lastMissedAt: new Date().toISOString()
    };
    saveMistakeBank(bank, level);
  }

  const remainingCount = Object.values(bank).filter(
    entry => entry.subjectId === params.subjectId
  ).length;

  return { resolvedFromQueue, remainingCount };
}

export function getMistakeQuestionIds(
  subjectId?: SubjectId,
  level: CALevel = getActiveCALevel()
): Set<string> {
  const bank = loadMistakeBank(level);
  const ids = new Set<string>();
  Object.values(bank).forEach(entry => {
    if (!subjectId || entry.subjectId === subjectId) {
      ids.add(entry.questionId);
    }
  });
  return ids;
}

export function clearMistakesForSubject(
  subjectId: SubjectId,
  level: CALevel = getActiveCALevel()
): void {
  const bank = loadMistakeBank(level);
  let changed = false;
  Object.keys(bank).forEach(id => {
    if (bank[id]?.subjectId === subjectId) {
      delete bank[id];
      changed = true;
    }
  });
  if (changed) {
    saveMistakeBank(bank, level);
  }
}

/**
 * Computes auto-flagged weak chapters from:
 * 1. Unresolved MCQ mistakes (Mistake Bank)
 * 2. Low chapter MCQ accuracy (<70% with >=2 attempts in practca_practice_attempts)
 * 3. Low flashcard confidence ratings (1★ or 2★ in practca_flashcard_ratings)
 */
export function getWeakChaptersForSubjects(
  subjectIds: SubjectId[],
  level: CALevel = getActiveCALevel()
): WeakChapterSignal[] {
  const allowedSubjects = new Set<SubjectId>(subjectIds);
  if (allowedSubjects.size === 0) return [];

  type Agg = {
    subjectId: SubjectId;
    chapterName: string;
    unresolvedMistakes: number;
    mcqCorrect: number;
    mcqTotal: number;
    lowConfidenceCards: number;
  };

  const aggMap = new Map<string, Agg>();

  const getOrCreate = (subjectId: SubjectId, chapterName: string): Agg => {
    const cleanChapter = (chapterName || 'General').trim() || 'General';
    const key = `${subjectId}::${normalizeChapterKey(cleanChapter) || cleanChapter.toLowerCase()}`;
    const existing = aggMap.get(key);
    if (existing) return existing;
    const created: Agg = {
      subjectId,
      chapterName: cleanChapter,
      unresolvedMistakes: 0,
      mcqCorrect: 0,
      mcqTotal: 0,
      lowConfidenceCards: 0
    };
    aggMap.set(key, created);
    return created;
  };

  // 1. Unresolved mistakes from Mistake Bank
  const bank = loadMistakeBank(level);
  Object.values(bank).forEach(entry => {
    if (!allowedSubjects.has(entry.subjectId)) return;
    const agg = getOrCreate(entry.subjectId, entry.chapterName);
    agg.unresolvedMistakes += 1;
  });

  // 2. Practice MCQ attempts accuracy
  try {
    const attemptsRaw = localStorage.getItem(getLevelScopedKey('practca_practice_attempts', level));
    if (attemptsRaw) {
      const attempts = JSON.parse(attemptsRaw) as PracticeAttempt[];
      if (Array.isArray(attempts)) {
        attempts.forEach(att => {
          if (!att || !allowedSubjects.has(att.subjectId)) return;
          const agg = getOrCreate(att.subjectId, att.chapterName || 'General');
          agg.mcqTotal += 1;
          if (att.isCorrect) agg.mcqCorrect += 1;
        });
      }
    }
  } catch {}

  // 3. Low-confidence flashcards (1★ or 2★ ratings)
  try {
    const ratingsRaw = localStorage.getItem(FLASHCARD_RATINGS_KEY);
    if (ratingsRaw) {
      const ratings = JSON.parse(ratingsRaw) as Record<
        string,
        { cardId?: string; subjectId?: SubjectId; category?: string; rating?: number }
      >;
      if (ratings && typeof ratings === 'object') {
        const cardByCleanId = new Map(
          HIGH_YIELD_FLASHCARDS.map(c => [c.id.replace(/[^a-zA-Z0-9_]/g, '_'), c])
        );
        const cardById = new Map(HIGH_YIELD_FLASHCARDS.map(c => [c.id, c]));
        Object.entries(ratings).forEach(([id, entry]) => {
          const rating = Number(entry?.rating || 0);
          if (rating < 1 || rating > 2) return;
          const lookupKey = entry?.cardId || id;
          const card =
            cardById.get(lookupKey) ||
            cardByCleanId.get(lookupKey) ||
            cardByCleanId.get(id);
          const resolvedSubjectId = (entry?.subjectId || card?.subjectId) as SubjectId | undefined;
          const resolvedCategory = entry?.category || card?.category || 'General';
          if (!resolvedSubjectId || !allowedSubjects.has(resolvedSubjectId)) return;
          const agg = getOrCreate(resolvedSubjectId, resolvedCategory);
          agg.lowConfidenceCards += 1;
        });
      }
    }
  } catch {}

  const signals: WeakChapterSignal[] = [];

  aggMap.forEach(agg => {
    const mcqAccuracy = agg.mcqTotal > 0 ? Math.round((agg.mcqCorrect / agg.mcqTotal) * 100) : null;
    const isLowAccuracy = mcqAccuracy !== null && agg.mcqTotal >= 2 && mcqAccuracy < 70;
    const isWeak = agg.unresolvedMistakes > 0 || isLowAccuracy || agg.lowConfidenceCards > 0;
    if (!isWeak) return;

    const reasons: string[] = [];
    if (agg.unresolvedMistakes > 0) {
      reasons.push(`${agg.unresolvedMistakes} missed MCQ${agg.unresolvedMistakes > 1 ? 's' : ''}`);
    }
    if (isLowAccuracy && mcqAccuracy !== null) {
      reasons.push(`${mcqAccuracy}% MCQ accuracy`);
    }
    if (agg.lowConfidenceCards > 0) {
      reasons.push(`${agg.lowConfidenceCards} low-confidence flashcard${agg.lowConfidenceCards > 1 ? 's' : ''}`);
    }

    const severity: 'critical' | 'needs_review' =
      agg.unresolvedMistakes >= 3 ||
      agg.lowConfidenceCards >= 2 ||
      (mcqAccuracy !== null && agg.mcqTotal >= 3 && mcqAccuracy < 50)
        ? 'critical'
        : 'needs_review';

    signals.push({
      subjectId: agg.subjectId,
      chapterName: agg.chapterName,
      unresolvedMistakes: agg.unresolvedMistakes,
      mcqAccuracy,
      mcqTotal: agg.mcqTotal,
      lowConfidenceCards: agg.lowConfidenceCards,
      severity,
      reason: reasons.join(' · ')
    });
  });

  return signals.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'critical' ? -1 : 1;
    const scoreA = a.unresolvedMistakes * 3 + a.lowConfidenceCards * 2 + (a.mcqAccuracy !== null ? (100 - a.mcqAccuracy) / 20 : 0);
    const scoreB = b.unresolvedMistakes * 3 + b.lowConfidenceCards * 2 + (b.mcqAccuracy !== null ? (100 - b.mcqAccuracy) / 20 : 0);
    return scoreB - scoreA;
  });
}

/**
 * Adds a high-priority targeted revision task for a flagged weak chapter directly into
 * the level-scoped local tasks queue (and cached cloud tasks if present) so TasksPlanner
 * updates immediately via the 'practca_tasks_updated' event.
 */
export function scheduleWeakChapterRevisionTask(params: {
  subjectId: SubjectId;
  chapterName: string;
  reason?: string;
  level?: CALevel;
}): { added: boolean; alreadyScheduled: boolean } {
  const level = params.level || getActiveCALevel();
  const todayStr = getTodayIsoLocal();
  const title = `🔴 [High] [${params.subjectId}] Weak Area Revision: ${params.chapterName}`;
  const notes = [
    'Priority: High',
    `Subject: ${params.subjectId}`,
    `Chapter: ${params.chapterName}`,
    'Source: Auto-Flagged Weak Chapter',
    params.reason ? `Diagnostics: ${params.reason}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const newTask = {
    id: `weak-task-${params.subjectId}-${Date.now()}`,
    title,
    notes,
    status: 'needsAction',
    due: todayStr,
    listId: 'local-default'
  };

  let alreadyScheduled = false;

  const upsertIntoKey = (storageKey: string) => {
    try {
      const raw = localStorage.getItem(storageKey);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return;
      const exists = list.some(
        (t: any) =>
          t &&
          t.status !== 'completed' &&
          typeof t.title === 'string' &&
          t.title.toLowerCase().includes(params.chapterName.toLowerCase()) &&
          t.title.toLowerCase().includes(`[${params.subjectId.toLowerCase()}]`)
      );
      if (exists) {
        alreadyScheduled = true;
        return;
      }
      const next = [newTask, ...list];
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  upsertIntoKey(getLevelScopedKey('practca_local_tasks', level));
  if (localStorage.getItem(getLevelScopedKey('practca_cached_cloud_tasks', level))) {
    upsertIntoKey(getLevelScopedKey('practca_cached_cloud_tasks', level));
  }

  window.dispatchEvent(new Event('practca_tasks_updated'));
  return { added: !alreadyScheduled, alreadyScheduled };
}
