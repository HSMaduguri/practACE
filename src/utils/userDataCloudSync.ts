/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { doc, getDoc, setDoc, fetchMistakeQueueFromSupabase, syncMistakeQueueToSupabase } from '../lib/supabaseStore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/supabase';
import { loadMistakeBank, saveMistakeBank, type MistakeBankEntry } from './weakAreaEngine';
import {
  SPACED_RETENTION_UPDATED_EVENT,
  loadSpacedRetentionCards,
  saveSpacedRetentionCards,
  type SpacedRetentionCard,
} from './spacedRetentionEngine';
import {
  ALL_CA_LEVELS,
  CALevel,
  extractDateFromClockSlotsKey,
  getClockSlotsStorageKey,
  getLevelScopedKey,
  getSelectedCALevel,
} from './levelStorage';
import {
  STUDY_PIPELINE_EVENT,
  type ActiveTimerSnapshot,
  type PipelineSyncMeta,
  readActiveTimerSnapshot,
  readPipelineSyncMeta,
  stampPipelineDomainUpdated,
} from './studyPipelineStore';

let isHydratingFromCloud = false;
let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const lastSyncedLevelHashes: Record<string, string> = {};
let lastSyncedGlobalHash = '';
let lastFocusHydrateMs = 0;

function parseIsoMs(iso?: string | null): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isRealAuthenticatedUser(uid?: string | null): boolean {
  const targetUid = uid || auth.currentUser?.uid;
  return Boolean(
    targetUid &&
      targetUid !== 'guest_user' &&
      auth.currentUser &&
      !auth.currentUser.isAnonymous &&
      auth.currentUser.uid === targetUid
  );
}

export interface GlobalPrefsPayload {
  videoWatchHistory: any[];
  hydrationSettings: {
    dailyTarget?: string | null;
    interval?: string | null;
    reminderEnabled?: string | null;
    history?: any[];
    calmChimesEnabled?: string | null;
    smartBreakEnabled?: string | null;
    smartBreakThreshold?: string | null;
    smartBreakDefaultContinueMins?: string | null;
    smartBreakAlertType?: string | null;
  };
  activeTimerSnapshot?: ActiveTimerSnapshot;
  updatedAt: string;
}

export interface LevelPrefsPayload {
  caLevel: CALevel;
  coursePreference?: string | null;
  subjectHourlyTargets: Record<string, any>;
  subjectFinalExamDates: Record<string, any>;
  dailyGoalsHistory: Record<string, number>;
  pomoLogs: any[];
  clockSlotsByDate: Record<string, any>;
  lmrPreferences: {
    modeActive?: string | null;
    modeDisabled?: string | null;
    selectedSubject?: string | null;
    sortBy?: string | null;
    sprintMode?: string | null;
    customOrder?: any;
    manualOffSig?: string | null;
  };
  studyMilestones: any[];
  roadmapCheckpoints?: any[];
  spacedRetentionCards?: Record<string, SpacedRetentionCard>;
  syncMeta?: PipelineSyncMeta;
  updatedAt: string;
}

function collectGlobalPrefsFromLocal(): Omit<GlobalPrefsPayload, 'updatedAt'> {
  const videoWatchHistory = safeJsonParse<any[]>(
    localStorage.getItem('practca_video_watch_history'),
    []
  );
  const hydrationHistory = safeJsonParse<any[]>(
    localStorage.getItem('practca_hydration_history'),
    []
  );

  const activeTimerSnapshot = readActiveTimerSnapshot();

  return {
    videoWatchHistory: Array.isArray(videoWatchHistory) ? videoWatchHistory.slice(0, 100) : [],
    hydrationSettings: {
      dailyTarget: localStorage.getItem('practca_daily_hydration_target'),
      interval: localStorage.getItem('practca_hydration_interval'),
      reminderEnabled: localStorage.getItem('practca_hydration_reminder_enabled'),
      history: Array.isArray(hydrationHistory) ? hydrationHistory.slice(-180) : [],
      calmChimesEnabled: localStorage.getItem('practca_calm_chimes_enabled'),
      smartBreakEnabled: localStorage.getItem('practca_smart_break_enabled'),
      smartBreakThreshold: localStorage.getItem('practca_smart_break_threshold'),
      smartBreakDefaultContinueMins: localStorage.getItem('practca_smart_break_default_continue_mins'),
      smartBreakAlertType: localStorage.getItem('practca_smart_break_alert_type'),
    },
    activeTimerSnapshot: {
      ...activeTimerSnapshot,
      // Omit volatile per-call updatedAt from hash comparisons by pinning to startIso or mode
      updatedAt: activeTimerSnapshot.startIso || activeTimerSnapshot.mode,
    },
  };
}

function collectLevelPrefsFromLocal(level: CALevel): Omit<LevelPrefsPayload, 'updatedAt'> {
  const subjectHourlyTargets = safeJsonParse<Record<string, any>>(
    localStorage.getItem(getLevelScopedKey('practca_subject_hourly_targets', level)) ||
      (level === 'final' ? localStorage.getItem('practca_subject_hourly_targets') : null),
    {}
  );

  const subjectFinalExamDates = safeJsonParse<Record<string, any>>(
    localStorage.getItem(getLevelScopedKey('practca_subject_final_exam_dates', level)),
    {}
  );

  const dailyGoalsHistory = safeJsonParse<Record<string, number>>(
    localStorage.getItem(getLevelScopedKey('practca_daily_goals_history', level)),
    {}
  );

  const pomoLogsRaw = safeJsonParse<any[]>(
    localStorage.getItem(getLevelScopedKey('practca_pomo_logs', level)),
    []
  );
  const pomoLogs = Array.isArray(pomoLogsRaw) ? pomoLogsRaw.slice(-500) : [];

  const clockSlotsByDate: Record<string, any> = {};
  const matchedDateKeys: { dateStr: string; key: string }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    const dateStr = extractDateFromClockSlotsKey(key, level);
    if (dateStr) {
      matchedDateKeys.push({ dateStr, key });
    }
  }
  matchedDateKeys
    .sort((a, b) => b.dateStr.localeCompare(a.dateStr))
    .slice(0, 90)
    .forEach(({ dateStr, key }) => {
      const parsed = safeJsonParse<any>(localStorage.getItem(key), null);
      // Preserve explicit empty arrays so cross-device deletion tombstones propagate cleanly
      if (Array.isArray(parsed)) {
        clockSlotsByDate[dateStr] = parsed;
      } else if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        clockSlotsByDate[dateStr] = parsed;
      }
    });

  const studyMilestones = safeJsonParse<any[]>(
    localStorage.getItem(getLevelScopedKey('practca_study_milestones', level)),
    []
  );

  const roadmapCheckpoints = safeJsonParse<any[]>(
    localStorage.getItem(getLevelScopedKey('practca_roadmap_user_checkpoints', level)),
    []
  );

  const spacedRetentionCards = loadSpacedRetentionCards(level);
  const syncMeta = readPipelineSyncMeta(level);

  return {
    caLevel: level,
    coursePreference: localStorage.getItem(getLevelScopedKey('practca_course_preference', level)),
    subjectHourlyTargets: subjectHourlyTargets && typeof subjectHourlyTargets === 'object' ? subjectHourlyTargets : {},
    subjectFinalExamDates: subjectFinalExamDates && typeof subjectFinalExamDates === 'object' ? subjectFinalExamDates : {},
    dailyGoalsHistory: dailyGoalsHistory && typeof dailyGoalsHistory === 'object' ? dailyGoalsHistory : {},
    pomoLogs,
    clockSlotsByDate,
    lmrPreferences: {
      modeActive: localStorage.getItem(getLevelScopedKey('practca_lmr_mode_active', level)),
      modeDisabled: localStorage.getItem(getLevelScopedKey('practca_lmr_mode_disabled', level)),
      selectedSubject: localStorage.getItem('practca_lmr_selected_subject'),
      sortBy: localStorage.getItem('practca_lmr_sort_by'),
      sprintMode: localStorage.getItem('practca_lmr_sprint_mode'),
      customOrder: safeJsonParse<any>(localStorage.getItem('practca_lmr_custom_order'), null),
      manualOffSig: localStorage.getItem(getLevelScopedKey('practca_lmr_manual_off_sig', level)),
    },
    studyMilestones: Array.isArray(studyMilestones) ? studyMilestones.slice(-200) : [],
    roadmapCheckpoints: Array.isArray(roadmapCheckpoints) ? roadmapCheckpoints.slice(-200) : [],
    spacedRetentionCards,
    syncMeta,
  };
}

function applyGlobalPrefsToLocal(cloud: Partial<GlobalPrefsPayload>): boolean {
  let changed = false;

  if (Array.isArray(cloud.videoWatchHistory) && cloud.videoWatchHistory.length > 0) {
    const localHistory = safeJsonParse<any[]>(localStorage.getItem('practca_video_watch_history'), []);
    const mergedMap = new Map<string, any>();
    [...cloud.videoWatchHistory, ...(Array.isArray(localHistory) ? localHistory : [])].forEach((item) => {
      if (!item) return;
      const key = String(item.id || item.videoId || item.url || JSON.stringify(item));
      if (!mergedMap.has(key)) mergedMap.set(key, item);
    });
    const merged = Array.from(mergedMap.values()).slice(0, 100);
    const nextStr = JSON.stringify(merged);
    if (localStorage.getItem('practca_video_watch_history') !== nextStr) {
      localStorage.setItem('practca_video_watch_history', nextStr);
      changed = true;
    }
  }

  if (cloud.hydrationSettings && typeof cloud.hydrationSettings === 'object') {
    const hs = cloud.hydrationSettings;
    const setIfMissingOrCloud = (key: string, val?: string | null) => {
      if (typeof val === 'string' && val.length > 0 && localStorage.getItem(key) !== val) {
        localStorage.setItem(key, val);
        changed = true;
      }
    };
    setIfMissingOrCloud('practca_daily_hydration_target', hs.dailyTarget);
    setIfMissingOrCloud('practca_hydration_interval', hs.interval);
    setIfMissingOrCloud('practca_hydration_reminder_enabled', hs.reminderEnabled);
    setIfMissingOrCloud('practca_calm_chimes_enabled', hs.calmChimesEnabled);
    setIfMissingOrCloud('practca_smart_break_enabled', hs.smartBreakEnabled);
    setIfMissingOrCloud('practca_smart_break_threshold', hs.smartBreakThreshold);
    setIfMissingOrCloud('practca_smart_break_default_continue_mins', hs.smartBreakDefaultContinueMins);
    setIfMissingOrCloud('practca_smart_break_alert_type', hs.smartBreakAlertType);

    if (Array.isArray(hs.history) && hs.history.length > 0) {
      const localHyd = safeJsonParse<any[]>(localStorage.getItem('practca_hydration_history'), []);
      const map = new Map<string, any>();
      [...hs.history, ...(Array.isArray(localHyd) ? localHyd : [])].forEach((entry) => {
        if (!entry) return;
        const k = String(entry.id || entry.timestamp || entry.date || JSON.stringify(entry));
        map.set(k, entry);
      });
      const mergedHyd = Array.from(map.values()).slice(-180);
      const nextStr = JSON.stringify(mergedHyd);
      if (localStorage.getItem('practca_hydration_history') !== nextStr) {
        localStorage.setItem('practca_hydration_history', nextStr);
        changed = true;
      }
    }
  }

  return changed;
}

function applyLevelPrefsToLocal(cloud: Partial<LevelPrefsPayload>, level: CALevel): boolean {
  let changed = false;
  const localMeta = readPipelineSyncMeta(level);
  const cloudFallbackMs = parseIsoMs(cloud.updatedAt);

  const isCloudNewerForDomain = (domain: string): boolean => {
    const cloudDomainMs = parseIsoMs(cloud.syncMeta?.domains?.[domain]) || cloudFallbackMs;
    const localDomainMs = parseIsoMs(localMeta.domains[domain]);
    return localDomainMs === 0 || cloudDomainMs >= localDomainMs;
  };

  if (typeof cloud.coursePreference === 'string' && cloud.coursePreference) {
    const key = getLevelScopedKey('practca_course_preference', level);
    if (localStorage.getItem(key) !== cloud.coursePreference && isCloudNewerForDomain('preferences')) {
      localStorage.setItem(key, cloud.coursePreference);
      changed = true;
    }
  }

  if (cloud.subjectHourlyTargets && typeof cloud.subjectHourlyTargets === 'object' && Object.keys(cloud.subjectHourlyTargets).length > 0) {
    const key = getLevelScopedKey('practca_subject_hourly_targets', level);
    const localObj = safeJsonParse<Record<string, any>>(localStorage.getItem(key), {});
    const merged = isCloudNewerForDomain('preferences')
      ? { ...localObj, ...cloud.subjectHourlyTargets }
      : { ...cloud.subjectHourlyTargets, ...localObj };
    const nextStr = JSON.stringify(merged);
    if (localStorage.getItem(key) !== nextStr) {
      localStorage.setItem(key, nextStr);
      changed = true;
    }
  }

  if (cloud.subjectFinalExamDates && typeof cloud.subjectFinalExamDates === 'object' && Object.keys(cloud.subjectFinalExamDates).length > 0) {
    const key = getLevelScopedKey('practca_subject_final_exam_dates', level);
    const localObj = safeJsonParse<Record<string, any>>(localStorage.getItem(key), {});
    const merged = isCloudNewerForDomain('preferences')
      ? { ...localObj, ...cloud.subjectFinalExamDates }
      : { ...cloud.subjectFinalExamDates, ...localObj };
    const nextStr = JSON.stringify(merged);
    if (localStorage.getItem(key) !== nextStr) {
      localStorage.setItem(key, nextStr);
      changed = true;
    }
  }

  if (cloud.dailyGoalsHistory && typeof cloud.dailyGoalsHistory === 'object' && Object.keys(cloud.dailyGoalsHistory).length > 0) {
    const key = getLevelScopedKey('practca_daily_goals_history', level);
    const localObj = safeJsonParse<Record<string, number>>(localStorage.getItem(key), {});
    const merged = isCloudNewerForDomain('preferences')
      ? { ...localObj, ...cloud.dailyGoalsHistory }
      : { ...cloud.dailyGoalsHistory, ...localObj };
    const nextStr = JSON.stringify(merged);
    if (localStorage.getItem(key) !== nextStr) {
      localStorage.setItem(key, nextStr);
      changed = true;
    }
  }

  if (Array.isArray(cloud.pomoLogs) && cloud.pomoLogs.length > 0) {
    const key = getLevelScopedKey('practca_pomo_logs', level);
    const localLogs = safeJsonParse<any[]>(localStorage.getItem(key), []);
    const map = new Map<string, any>();
    cloud.pomoLogs.forEach((l) => {
      if (l) map.set(String(l.id || `${l.startTime}_${l.endTime}`), l);
    });
    if (Array.isArray(localLogs)) {
      localLogs.forEach((l) => {
        if (l) map.set(String(l.id || `${l.startTime}_${l.endTime}`), l);
      });
    }
    const merged = Array.from(map.values())
      .sort((a, b) => String(a.startTime || a.timestamp || '').localeCompare(String(b.startTime || b.timestamp || '')))
      .slice(-500);
    const nextStr = JSON.stringify(merged);
    if (localStorage.getItem(key) !== nextStr) {
      localStorage.setItem(key, nextStr);
      changed = true;
    }
  }

  if (cloud.clockSlotsByDate && typeof cloud.clockSlotsByDate === 'object') {
    Object.entries(cloud.clockSlotsByDate).forEach(([dateStr, cloudVal]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || cloudVal === undefined || cloudVal === null) return;
      const slotKey = getClockSlotsStorageKey(dateStr, level);
      const localVal = safeJsonParse<any>(localStorage.getItem(slotKey), null);
      const cloudDateMs =
        parseIsoMs(cloud.syncMeta?.clockSlotDates?.[dateStr]) ||
        parseIsoMs(cloud.syncMeta?.domains?.clock_slots) ||
        cloudFallbackMs;
      const localDateMs = parseIsoMs(localMeta.clockSlotDates[dateStr]);

      // Timestamp-aware conflict resolution prevents zombie slots when deleted on another device
      if (localVal === null || localDateMs === 0 || cloudDateMs > localDateMs) {
        const nextStr = JSON.stringify(cloudVal);
        if (localStorage.getItem(slotKey) !== nextStr) {
          localStorage.setItem(slotKey, nextStr);
          stampPipelineDomainUpdated('clock_slots', level, dateStr, cloud.syncMeta?.clockSlotDates?.[dateStr] || cloud.updatedAt);
          changed = true;
        }
      } else if (Array.isArray(localVal) && Array.isArray(cloudVal) && cloudDateMs === localDateMs) {
        const slotMap = new Map<string, any>();
        cloudVal.forEach((s: any) => {
          if (s) slotMap.set(String(s.id || `${s.startHour}_${s.endHour}_${s.title}`), s);
        });
        localVal.forEach((s: any) => {
          if (s) slotMap.set(String(s.id || `${s.startHour}_${s.endHour}_${s.title}`), s);
        });
        const mergedSlots = Array.from(slotMap.values());
        const nextStr = JSON.stringify(mergedSlots);
        if (localStorage.getItem(slotKey) !== nextStr) {
          localStorage.setItem(slotKey, nextStr);
          changed = true;
        }
      }
    });
  }

  if (cloud.lmrPreferences && typeof cloud.lmrPreferences === 'object') {
    const lmr = cloud.lmrPreferences;
    const preferCloud = isCloudNewerForDomain('preferences');
    const setIfNeeded = (k: string, val?: string | null) => {
      if (typeof val === 'string' && (preferCloud || localStorage.getItem(k) == null) && localStorage.getItem(k) !== val) {
        localStorage.setItem(k, val);
        changed = true;
      }
    };
    setIfNeeded(getLevelScopedKey('practca_lmr_mode_active', level), lmr.modeActive);
    setIfNeeded(getLevelScopedKey('practca_lmr_mode_disabled', level), lmr.modeDisabled);
    setIfNeeded('practca_lmr_selected_subject', lmr.selectedSubject);
    setIfNeeded('practca_lmr_sort_by', lmr.sortBy);
    setIfNeeded('practca_lmr_sprint_mode', lmr.sprintMode);
    setIfNeeded(getLevelScopedKey('practca_lmr_manual_off_sig', level), lmr.manualOffSig);
    if (lmr.customOrder && (preferCloud || localStorage.getItem('practca_lmr_custom_order') == null)) {
      const nextStr = JSON.stringify(lmr.customOrder);
      if (localStorage.getItem('practca_lmr_custom_order') !== nextStr) {
        localStorage.setItem('practca_lmr_custom_order', nextStr);
        changed = true;
      }
    }
  }

  if (Array.isArray(cloud.studyMilestones)) {
    const key = getLevelScopedKey('practca_study_milestones', level);
    const localMs = safeJsonParse<any[]>(localStorage.getItem(key), []);
    if (
      (cloud.studyMilestones.length > 0 && (!Array.isArray(localMs) || localMs.length === 0)) ||
      isCloudNewerForDomain('checkpoints')
    ) {
      const nextStr = JSON.stringify(cloud.studyMilestones);
      if (localStorage.getItem(key) !== nextStr) {
        localStorage.setItem(key, nextStr);
        changed = true;
      }
    }
  }

  if (Array.isArray(cloud.roadmapCheckpoints)) {
    const key = getLevelScopedKey('practca_roadmap_user_checkpoints', level);
    const localCp = safeJsonParse<any[]>(localStorage.getItem(key), []);
    if (
      (cloud.roadmapCheckpoints.length > 0 && (!Array.isArray(localCp) || localCp.length === 0)) ||
      isCloudNewerForDomain('checkpoints')
    ) {
      const nextStr = JSON.stringify(cloud.roadmapCheckpoints);
      if (localStorage.getItem(key) !== nextStr) {
        localStorage.setItem(key, nextStr);
        stampPipelineDomainUpdated('checkpoints', level, undefined, cloud.syncMeta?.domains?.checkpoints || cloud.updatedAt);
        changed = true;
      }
    }
  }

  if (cloud.spacedRetentionCards && typeof cloud.spacedRetentionCards === 'object') {
    const localCards = loadSpacedRetentionCards(level);
    const mergedCards: Record<string, SpacedRetentionCard> = { ...localCards };
    let cardsChanged = false;
    Object.entries(cloud.spacedRetentionCards).forEach(([cardId, cloudCard]) => {
      if (!cloudCard || typeof cloudCard !== 'object') return;
      const prev = mergedCards[cardId];
      if (!prev || parseIsoMs(cloudCard.updatedAt) > parseIsoMs(prev.updatedAt)) {
        mergedCards[cardId] = cloudCard;
        cardsChanged = true;
      }
    });
    if (cardsChanged) {
      saveSpacedRetentionCards(mergedCards, level, { silent: true });
      changed = true;
    }
  }

  if (changed && cloud.updatedAt) {
    stampPipelineDomainUpdated('preferences', level, undefined, cloud.updatedAt);
  }

  return changed;
}

export async function syncAllUserDataToFirestore(
  uid?: string | null,
  caLevel: CALevel = getSelectedCALevel(),
  force = false
): Promise<boolean> {
  if (isHydratingFromCloud) return false;
  const resolvedUid = uid || auth.currentUser?.uid;
  if (!isRealAuthenticatedUser(resolvedUid) || !resolvedUid) return false;

  const nowIso = new Date().toISOString();
  let didWrite = false;

  try {
    // 1. Global user prefs
    const globalBody = collectGlobalPrefsFromLocal();
    const globalHash = JSON.stringify(globalBody);
    if (force || globalHash !== lastSyncedGlobalHash) {
      const globalPath = `users/${resolvedUid}/userData/global_prefs`;
      try {
        await setDoc(
          doc(db, 'users', resolvedUid, 'userData', 'global_prefs'),
          { ...globalBody, updatedAt: nowIso },
          { merge: true }
        );
        lastSyncedGlobalHash = globalHash;
        didWrite = true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, globalPath);
      }
    }

    // 2. Active level workspace prefs
    const levelBody = collectLevelPrefsFromLocal(caLevel);
    const levelHash = JSON.stringify(levelBody);
    const levelDocId = `prefs_${caLevel}`;
    if (force || levelHash !== lastSyncedLevelHashes[caLevel]) {
      const levelPath = `users/${resolvedUid}/userData/${levelDocId}`;
      try {
        await setDoc(
          doc(db, 'users', resolvedUid, 'userData', levelDocId),
          { ...levelBody, updatedAt: nowIso },
          { merge: true }
        );
        lastSyncedLevelHashes[caLevel] = levelHash;
        didWrite = true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, levelPath);
      }
    }

    // 3. Sync Mistake Review Queue to relational public.mistake_queue table
    try {
      const localMistakes = loadMistakeBank(caLevel);
      await syncMistakeQueueToSupabase(resolvedUid, caLevel, localMistakes);
    } catch (mistakeErr) {
      console.warn('Mistake queue sync warning:', mistakeErr);
    }

    if (didWrite && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('practca_cloud_sync_status', {
          detail: { status: 'synced', timestamp: nowIso, level: caLevel },
        })
      );
    }
    return didWrite;
  } catch (err) {
    console.warn('Cloud user data sync warning:', err);
    return false;
  }
}

export async function hydrateAllUserDataFromFirestore(
  uid?: string | null,
  caLevel: CALevel = getSelectedCALevel()
): Promise<boolean> {
  const resolvedUid = uid || auth.currentUser?.uid;
  if (!isRealAuthenticatedUser(resolvedUid) || !resolvedUid) return false;

  isHydratingFromCloud = true;
  let anyLocalChanged = false;

  try {
    // 1. Hydrate global prefs
    const globalPath = `users/${resolvedUid}/userData/global_prefs`;
    try {
      const globalSnap = await getDoc(doc(db, 'users', resolvedUid, 'userData', 'global_prefs'));
      if (globalSnap.exists()) {
        const changed = applyGlobalPrefsToLocal(globalSnap.data() as Partial<GlobalPrefsPayload>);
        if (changed) anyLocalChanged = true;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, globalPath);
    }

    // 2. Hydrate active level prefs
    const levelDocId = `prefs_${caLevel}`;
    const levelPath = `users/${resolvedUid}/userData/${levelDocId}`;
    try {
      const levelSnap = await getDoc(doc(db, 'users', resolvedUid, 'userData', levelDocId));
      if (levelSnap.exists()) {
        const changed = applyLevelPrefsToLocal(
          levelSnap.data() as Partial<LevelPrefsPayload>,
          caLevel
        );
        if (changed) anyLocalChanged = true;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, levelPath);
    }

    // 3. Hydrate Mistake Review Queue from relational public.mistake_queue table
    try {
      const cloudMistakes = await fetchMistakeQueueFromSupabase(resolvedUid, caLevel);
      if (Object.keys(cloudMistakes).length > 0) {
        const localMistakes = loadMistakeBank(caLevel);
        const mergedMistakes: Record<string, MistakeBankEntry> = { ...localMistakes };
        let mistakesChanged = false;
        Object.entries(cloudMistakes).forEach(([qId, entry]) => {
          const prev = mergedMistakes[qId];
          if (!prev || entry.missedCount > prev.missedCount || entry.lastMissedAt > prev.lastMissedAt) {
            mergedMistakes[qId] = {
              questionId: entry.questionId,
              subjectId: entry.subjectId as any,
              chapterName: entry.chapterName,
              missedCount: entry.missedCount,
              lastMissedAt: entry.lastMissedAt,
            };
            mistakesChanged = true;
          }
        });
        if (mistakesChanged) {
          saveMistakeBank(mergedMistakes, caLevel);
          anyLocalChanged = true;
        }
      }
    } catch (mistakeHydrateErr) {
      console.warn('Mistake queue hydration warning:', mistakeHydrateErr);
    }

    if (anyLocalChanged && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('practca_pomo_logs_update'));
      window.dispatchEvent(new Event('practca_clock_slots_update'));
      window.dispatchEvent(new Event('practca_subject_hourly_targets_updated'));
      window.dispatchEvent(new Event('practca_lmr_preference_updated'));
      window.dispatchEvent(new Event('practca_exam_date_updated'));
      window.dispatchEvent(new Event('practca_course_preference_updated'));
      window.dispatchEvent(new Event('practca_target_system_synced'));
      window.dispatchEvent(new Event('practca_weak_areas_updated'));
      window.dispatchEvent(new CustomEvent(STUDY_PIPELINE_EVENT, { detail: { domain: 'all', level: caLevel, source: 'cloud_hydrate' } }));
    }
  } finally {
    isHydratingFromCloud = false;
  }

  // Push merged state back up if local had newer or extra entries
  await syncAllUserDataToFirestore(resolvedUid, caLevel);
  return anyLocalChanged;
}

export async function migrateAllLevelsLocalDataToFirestore(uid?: string | null): Promise<void> {
  const resolvedUid = uid || auth.currentUser?.uid;
  if (!isRealAuthenticatedUser(resolvedUid) || !resolvedUid) return;

  for (const level of ALL_CA_LEVELS) {
    const levelBody = collectLevelPrefsFromLocal(level);
    const hasMeaningfulData =
      Object.keys(levelBody.subjectHourlyTargets).length > 0 ||
      Object.keys(levelBody.subjectFinalExamDates).length > 0 ||
      Object.keys(levelBody.dailyGoalsHistory).length > 0 ||
      levelBody.pomoLogs.length > 0 ||
      Object.keys(levelBody.clockSlotsByDate).length > 0 ||
      levelBody.studyMilestones.length > 0;

    if (hasMeaningfulData) {
      await syncAllUserDataToFirestore(resolvedUid, level);
    }
  }
}

export function scheduleUserDataCloudSync(
  uid?: string | null,
  caLevel: CALevel = getSelectedCALevel(),
  delayMs = 1200
): void {
  if (isHydratingFromCloud) return;
  const resolvedUid = uid || auth.currentUser?.uid;
  if (!isRealAuthenticatedUser(resolvedUid)) return;

  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
  }
  syncDebounceTimer = setTimeout(() => {
    void syncAllUserDataToFirestore(resolvedUid, caLevel);
  }, delayMs);
}

export function registerAutoCloudSyncListeners(
  getUid: () => string | null | undefined,
  getLevel: () => CALevel
): () => void {
  const triggerDebounced = (ev?: Event) => {
    const activeLevel = getLevel();
    const evType = ev?.type || '';
    if (!isHydratingFromCloud && evType && evType !== 'storage') {
      if (evType === 'practca_clock_slots_update') {
        const selectedDate = localStorage.getItem('practca_selected_clock_date') || undefined;
        stampPipelineDomainUpdated('clock_slots', activeLevel, selectedDate);
      } else if (evType === 'practca_target_system_synced') {
        stampPipelineDomainUpdated('checkpoints', activeLevel);
        stampPipelineDomainUpdated('tasks', activeLevel);
      } else if (evType === 'practca_pomo_logs_update' || evType === 'practca_pomo_mode_change') {
        stampPipelineDomainUpdated('focus_sessions', activeLevel);
      } else if (
        evType === 'practca_exam_date_updated' ||
        evType === 'practca_subject_hourly_targets_updated' ||
        evType === 'practca_course_preference_updated' ||
        evType === 'practca_lmr_preference_updated'
      ) {
        stampPipelineDomainUpdated('preferences', activeLevel);
      }
    }
    const uid = getUid();
    if (!uid || !isRealAuthenticatedUser(uid)) return;
    scheduleUserDataCloudSync(uid, activeLevel, 1200);
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      const uid = getUid();
      if (uid && isRealAuthenticatedUser(uid)) {
        void syncAllUserDataToFirestore(uid, getLevel());
      }
    }
  };

  const handleOnlineRecovery = () => {
    const uid = getUid();
    if (uid && isRealAuthenticatedUser(uid)) {
      void hydrateAllUserDataFromFirestore(uid, getLevel());
    }
  };

  const handleWindowFocusRefresh = () => {
    const now = Date.now();
    // Throttle cross-device cloud re-hydration on tab focus to once per 60 seconds (quota-safe)
    if (now - lastFocusHydrateMs < 60000) return;
    lastFocusHydrateMs = now;
    const uid = getUid();
    if (uid && isRealAuthenticatedUser(uid)) {
      void hydrateAllUserDataFromFirestore(uid, getLevel());
    }
  };

  const eventNames = [
    STUDY_PIPELINE_EVENT,
    'practca_pomo_logs_update',
    'practca_pomo_mode_change',
    'practca_clock_slots_update',
    'practca_exam_date_updated',
    'practca_subject_hourly_targets_updated',
    'practca_lmr_preference_updated',
    'practca_lmr_mode_changed',
    'practca_lmr_timing_mode_updated',
    'practca_course_preference_updated',
    'practca_target_system_synced',
    'practca_weak_areas_updated',
    SPACED_RETENTION_UPDATED_EVENT,
    'practca_user_data_dirty',
    'storage',
  ];

  eventNames.forEach((ev) => window.addEventListener(ev, triggerDebounced));
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('online', handleOnlineRecovery);
  window.addEventListener('focus', handleWindowFocusRefresh);

  // Also periodically check dirty hash every 30s for keys written without custom events (hydration, video history)
  const intervalId = window.setInterval(() => {
    const uid = getUid();
    if (uid && isRealAuthenticatedUser(uid)) {
      void syncAllUserDataToFirestore(uid, getLevel());
    }
  }, 30000);

  return () => {
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }
    eventNames.forEach((ev) => window.removeEventListener(ev, triggerDebounced));
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('online', handleOnlineRecovery);
    window.removeEventListener('focus', handleWindowFocusRefresh);
    window.clearInterval(intervalId);
  };
}
