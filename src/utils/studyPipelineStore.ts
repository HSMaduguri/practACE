/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Canonical Unified Study Pipeline Store (Single Source of Truth)
 *
 * Connects the 5-stage practACE study architecture through one normalized data
 * and event layer so every consumer (Checkpoints, Daily Planner, 24-Hour Clock,
 * Study Room Workbench, Weekly Report, Revision Report & Dashboard Charts)
 * reads consistent numbers without drift:
 *
 *   Checkpoints -> Daily Targets -> 24-Hour Clock -> Live Focus Actuals -> Reports & Charts
 */

import { useEffect, useMemo, useState } from 'react';
import { FocusSession, SubjectId } from '../types';
import {
  CALevel,
  getClockSlotsStorageKey,
  getLevelScopedKey,
  getSelectedCALevel,
} from './levelStorage';
import { getSystemLocalDateString, toIsoLocalDate } from './revisionPlannerHelpers';

export const STUDY_PIPELINE_EVENT = 'practca_study_pipeline_updated';

export type StudyPipelineDomain =
  | 'checkpoints'
  | 'tasks'
  | 'clock_slots'
  | 'focus_sessions'
  | 'timer_state'
  | 'revision'
  | 'preferences'
  | 'all';

export interface PipelineSyncMeta {
  /** Last local write timestamp (ISO) per domain/key for conflict-safe cross-device sync */
  domains: Record<string, string>;
  /** Last local write timestamp (ISO) per YYYY-MM-DD clock slot date (supports empty-date deletion sync) */
  clockSlotDates: Record<string, string>;
}

export interface CanonicalCheckpoint {
  id: string;
  subjectId: SubjectId | 'CUSTOM' | string;
  customTitle?: string;
  revisionCycle?: string;
  startDate?: string;
  targetDate: string;
  completed?: boolean;
  selectedChapters?: string[];
  targetChapters?: number;
}

export interface CanonicalDailyTask {
  id: string;
  title: string;
  cleanTitle: string;
  subjectCode: string;
  chapterName?: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  status?: string;
  relevance?: 'General' | 'Revision' | 'Final Revision';
  revKey?: string;
  targetDurationMinutes?: number;
  milestoneId?: string;
}

export interface CanonicalClockSlot {
  id: string;
  dateStr: string;
  title: string;
  subjectId?: string;
  startHour: number;
  endHour: number;
  durationMins: number;
  type?: string;
  taskId?: string;
  completed?: boolean;
}

export interface ActiveTimerSnapshot {
  mode: 'idle' | 'study' | 'break' | 'routine' | 'sleep';
  startIso: string | null;
  subjectId: string | null;
  notes: string | null;
  intensityMode: 'deep_work' | 'light_revision';
  activeTaskId: string | null;
  updatedAt: string;
}

export interface TodayExecutionSnapshot {
  dateStr: string;
  dailyGoalMinutes: number;
  actualStudyMinutes: number;
  plannedClockMinutes: number;
  goalCompletionPct: number;
  tasksToday: CanonicalDailyTask[];
  completedTasksToday: number;
  pendingTasksToday: number;
  overdueTasksCount: number;
  clockSlotsToday: CanonicalClockSlot[];
  activeTimer: ActiveTimerSnapshot;
}

export interface WeeklyReportDayRow {
  dateStr: string;
  dayLabel: string;
  actualStudyMinutes: number;
  plannedClockMinutes: number;
  goalMinutes: number;
  goalMet: boolean;
  tasksTotal: number;
  tasksCompleted: number;
}

export interface WeeklyReportSnapshot {
  /** Strictly read-only 7-day rolling window ending on anchorDateStr */
  startDateStr: string;
  endDateStr: string;
  days: WeeklyReportDayRow[];
  totalStudyMinutes: number;
  totalGoalMinutes: number;
  totalPlannedClockMinutes: number;
  averageDailyMinutes: number;
  daysMetGoal: number;
  tasksTotal: number;
  tasksCompleted: number;
  taskCompletionPct: number;
  subjectMinutes: { subjectId: string; minutes: number; sharePct: number }[];
  paceStatus: 'ahead' | 'on_track' | 'needs_push';
}

export interface CheckpointSummarySnapshot {
  totalCheckpoints: number;
  completedCheckpoints: number;
  activeCheckpoints: number;
  overdueCheckpoints: number;
  upcomingCheckpoint: CanonicalCheckpoint | null;
}

export interface StudyPipelineSnapshot {
  caLevel: CALevel;
  dateStr: string;
  today: TodayExecutionSnapshot;
  weeklyReport: WeeklyReportSnapshot;
  checkpointsSummary: CheckpointSummarySnapshot;
  lastUpdatedAt: string;
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getPipelineMetaStorageKey(level: CALevel): string {
  return getLevelScopedKey('practca_pipeline_sync_meta_v2', level);
}

export function readPipelineSyncMeta(level: CALevel = getSelectedCALevel()): PipelineSyncMeta {
  const parsed = safeParseJson<Partial<PipelineSyncMeta>>(
    typeof window !== 'undefined' ? localStorage.getItem(getPipelineMetaStorageKey(level)) : null,
    {}
  );
  return {
    domains: parsed.domains && typeof parsed.domains === 'object' ? { ...parsed.domains } : {},
    clockSlotDates:
      parsed.clockSlotDates && typeof parsed.clockSlotDates === 'object'
        ? { ...parsed.clockSlotDates }
        : {},
  };
}

export function stampPipelineDomainUpdated(
  domain: StudyPipelineDomain,
  level: CALevel = getSelectedCALevel(),
  clockSlotDateStr?: string,
  isoOverride?: string
): string {
  const nowIso = isoOverride || new Date().toISOString();
  if (typeof window === 'undefined') return nowIso;
  try {
    const meta = readPipelineSyncMeta(level);
    meta.domains[domain] = nowIso;
    if (clockSlotDateStr && /^\d{4}-\d{2}-\d{2}$/.test(clockSlotDateStr)) {
      meta.clockSlotDates[clockSlotDateStr] = nowIso;
    }
    localStorage.setItem(getPipelineMetaStorageKey(level), JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
  return nowIso;
}

export function notifyStudyPipelineChanged(
  domain: StudyPipelineDomain = 'all',
  level: CALevel = getSelectedCALevel(),
  clockSlotDateStr?: string
): void {
  stampPipelineDomainUpdated(domain, level, clockSlotDateStr);
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent(STUDY_PIPELINE_EVENT, {
        detail: { domain, level, clockSlotDateStr, timestamp: Date.now() },
      })
    );
    window.dispatchEvent(new Event('practca_user_data_dirty'));
  } catch {
    // ignore
  }
}

export function readCanonicalCheckpoints(
  level: CALevel = getSelectedCALevel()
): CanonicalCheckpoint[] {
  if (typeof window === 'undefined') return [];
  const raw =
    localStorage.getItem(getLevelScopedKey('practca_roadmap_user_checkpoints', level)) ||
    localStorage.getItem(getLevelScopedKey('practca_roadmap_checkpoints_v3', level)) ||
    localStorage.getItem(getLevelScopedKey('practca_study_milestones', level));
  const parsed = safeParseJson<any[]>(raw, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((cp) => cp && typeof cp === 'object')
    .map((cp, idx) => ({
      id: String(cp.id || `cp_${idx}`),
      subjectId: String(cp.subjectId || 'CUSTOM'),
      customTitle: typeof cp.customTitle === 'string' ? cp.customTitle : undefined,
      revisionCycle: typeof cp.revisionCycle === 'string' ? cp.revisionCycle : undefined,
      startDate: toIsoLocalDate(cp.startDate) || undefined,
      targetDate: toIsoLocalDate(cp.targetDate) || getSystemLocalDateString(),
      completed: Boolean(cp.completed),
      selectedChapters: Array.isArray(cp.selectedChapters) ? cp.selectedChapters : undefined,
      targetChapters: typeof cp.targetChapters === 'number' ? cp.targetChapters : undefined,
    }));
}

function cleanTaskDisplayTitle(rawTitle: string): string {
  return (
    String(rawTitle || '')
      .replace(/[🔴🟡🔵]/g, '')
      .replace(/\[\s*(High|Medium|Low|General|Revision|Final Revision)\s*\]/gi, '')
      .replace(
        /\[\s*(AFM|FR|Audit|DT|IDT|IBS|Accounts|Law|MathStats|Econ|AdvAcc|CorpLaw|Tax|Cost|AuditInter|FMSM|CMA[A-Za-z0-9]+)\s*\]/gi,
        ''
      )
      .replace(/^[\s\-|]+|[\s\-|]+$/g, '')
      .trim() || String(rawTitle || 'Untitled Target')
  );
}

export function readCanonicalTasks(level: CALevel = getSelectedCALevel()): CanonicalDailyTask[] {
  if (typeof window === 'undefined') return [];
  const localRaw = safeParseJson<any[]>(
    localStorage.getItem(getLevelScopedKey('practca_local_tasks', level)),
    []
  );
  const cloudRaw = safeParseJson<any[]>(
    localStorage.getItem(getLevelScopedKey('practca_cached_cloud_tasks', level)),
    []
  );

  const byId = new Map<string, any>();
  if (Array.isArray(cloudRaw)) {
    cloudRaw.forEach((t) => {
      if (t && t.id) byId.set(String(t.id), t);
    });
  }
  if (Array.isArray(localRaw)) {
    localRaw.forEach((t) => {
      if (t && t.id) byId.set(String(t.id), t);
    });
  }

  return Array.from(byId.values()).map((t) => {
    const title = String(t.title || t.chapterName || 'Study Target');
    const dueDate =
      toIsoLocalDate(t.dueDate || t.due || t.scheduledDate || t.date) ||
      getSystemLocalDateString();
    let subjectCode = String(t.subjectCode || t.subjectId || '').trim();
    if (!subjectCode) {
      const m = title.match(
        /\[\s*(AFM|FR|Audit|DT|IDT|IBS|Accounts|Law|MathStats|Econ|AdvAcc|CorpLaw|Tax|Cost|AuditInter|FMSM|CMA[A-Za-z0-9]+)\s*\]/i
      );
      if (m) subjectCode = m[1];
    }
    return {
      id: String(t.id),
      title,
      cleanTitle: String(t.cleanTitle || cleanTaskDisplayTitle(title)),
      subjectCode: subjectCode || 'General',
      chapterName: typeof t.chapterName === 'string' ? t.chapterName : undefined,
      dueDate,
      completed: Boolean(t.completed || t.status === 'completed'),
      status: typeof t.status === 'string' ? t.status : undefined,
      relevance: t.relevance,
      revKey: typeof t.revKey === 'string' ? t.revKey : undefined,
      targetDurationMinutes:
        typeof t.targetDurationMinutes === 'number'
          ? t.targetDurationMinutes
          : typeof t.durationMinutes === 'number'
          ? t.durationMinutes
          : undefined,
      milestoneId: typeof t.milestoneId === 'string' ? t.milestoneId : undefined,
    };
  });
}

export function readCanonicalClockSlots(
  dateStr: string = getSystemLocalDateString(),
  level: CALevel = getSelectedCALevel()
): CanonicalClockSlot[] {
  if (typeof window === 'undefined') return [];
  const key = getClockSlotsStorageKey(dateStr, level);
  const raw = safeParseJson<any>(localStorage.getItem(key), []);
  const list: any[] = Array.isArray(raw)
    ? raw
    : raw && Array.isArray(raw.slots)
    ? raw.slots
    : [];

  return list
    .filter((s) => s && typeof s === 'object')
    .map((s, idx) => {
      const startHour = Number(s.startHour ?? s.start ?? 0);
      const endHour = Number(s.endHour ?? s.end ?? startHour + 1);
      const spanHours = endHour >= startHour ? endHour - startHour : 24 - startHour + endHour;
      const durationMins =
        typeof s.durationMins === 'number' && s.durationMins > 0
          ? s.durationMins
          : Math.max(15, Math.round(spanHours * 60));
      return {
        id: String(s.id || `slot_${dateStr}_${idx}`),
        dateStr,
        title: String(s.title || s.label || s.subjectId || 'Planned Block'),
        subjectId: typeof s.subjectId === 'string' ? s.subjectId : undefined,
        startHour,
        endHour,
        durationMins,
        type: typeof s.type === 'string' ? s.type : undefined,
        taskId: typeof s.taskId === 'string' ? s.taskId : undefined,
        completed: Boolean(s.completed),
      };
    })
    .sort((a, b) => a.startHour - b.startHour);
}

export function writeCanonicalClockSlots(
  dateStr: string,
  slots: any[],
  level: CALevel = getSelectedCALevel()
): void {
  if (typeof window === 'undefined') return;
  const key = getClockSlotsStorageKey(dateStr, level);
  try {
    localStorage.setItem(key, JSON.stringify(Array.isArray(slots) ? slots : []));
    window.dispatchEvent(new Event('practca_clock_slots_update'));
    notifyStudyPipelineChanged('clock_slots', level, dateStr);
  } catch {
    // ignore storage errors
  }
}

export function readActiveTimerSnapshot(): ActiveTimerSnapshot {
  if (typeof window === 'undefined') {
    return {
      mode: 'idle',
      startIso: null,
      subjectId: null,
      notes: null,
      intensityMode: 'deep_work',
      activeTaskId: null,
      updatedAt: new Date().toISOString(),
    };
  }
  const rawMode = localStorage.getItem('practca_pomo_mode') || 'idle';
  const mode: ActiveTimerSnapshot['mode'] =
    rawMode === 'study' ||
    rawMode === 'break' ||
    rawMode === 'routine' ||
    rawMode === 'sleep'
      ? rawMode
      : 'idle';
  const activeTask = safeParseJson<{ id?: string } | null>(
    localStorage.getItem('practca_active_focus_task'),
    null
  );
  const rawIntensity = localStorage.getItem('practca_focus_intensity_mode');

  return {
    mode,
    startIso: localStorage.getItem('practca_pomo_start'),
    subjectId: localStorage.getItem('practca_pomo_subject'),
    notes: localStorage.getItem('practca_pomo_notes'),
    intensityMode: rawIntensity === 'light_revision' ? 'light_revision' : 'deep_work',
    activeTaskId: activeTask?.id ? String(activeTask.id) : null,
    updatedAt: new Date().toISOString(),
  };
}

function collectDeduplicatedDailyStudyMinutes(
  level: CALevel,
  focusSessions: FocusSession[]
): {
  minutesByDate: Record<string, number>;
  subjectMinutesByDate: Record<string, Record<string, number>>;
} {
  const minutesByDate: Record<string, number> = {};
  const subjectMinutesByDate: Record<string, Record<string, number>> = {};
  const seenKeys = new Set<string>();

  const record = (dateStr: string | null, mins: number, subjectId: string, dedupKey: string) => {
    if (!dateStr || mins <= 0 || seenKeys.has(dedupKey)) return;
    seenKeys.add(dedupKey);
    minutesByDate[dateStr] = (minutesByDate[dateStr] || 0) + mins;
    if (!subjectMinutesByDate[dateStr]) subjectMinutesByDate[dateStr] = {};
    const subKey = subjectId || 'General';
    subjectMinutesByDate[dateStr][subKey] = (subjectMinutesByDate[dateStr][subKey] || 0) + mins;
  };

  // 1. Canonical FocusSessions array from App / Cloud state
  (focusSessions || []).forEach((s) => {
    if (!s || (s.sessionType && s.sessionType !== 'work')) return;
    const mins = Number(s.duration || 0);
    if (mins <= 0) return;
    const dateStr = toIsoLocalDate(s.timestamp);
    const dedupKey = s.id ? `id:${s.id}` : `ts:${s.timestamp}:${Math.round(mins)}:${s.subjectId}`;
    record(dateStr, mins, String(s.subjectId || 'General'), dedupKey);
  });

  // 2. Supplement with level-scoped local pomo logs not already represented in focusSessions
  if (typeof window !== 'undefined') {
    const rawLogs = safeParseJson<any[]>(
      localStorage.getItem(getLevelScopedKey('practca_pomo_logs', level)),
      []
    );
    if (Array.isArray(rawLogs)) {
      rawLogs.forEach((l) => {
        if (!l) return;
        const mode = String(l.mode || '').toLowerCase();
        if (mode !== 'study' && mode !== 'work') return;
        const durationSecs = Number(l.durationSeconds || (l.duration ? l.duration * 60 : 0));
        if (durationSecs < 30) return;
        const mins = Number((durationSecs / 60).toFixed(2));
        const dateStr = l.date || toIsoLocalDate(l.startTime || l.timestamp);
        const dedupKey = l.id
          ? `id:${l.id}`
          : `ts:${l.startTime || l.timestamp}:${Math.round(mins)}:${l.subjectId || ''}`;
        record(dateStr, mins, String(l.subjectId || l.subjectCode || 'General'), dedupKey);
      });
    }
  }

  return { minutesByDate, subjectMinutesByDate };
}

function getGoalMinutesForDate(
  dateStr: string,
  level: CALevel,
  fallbackGoalMinutes: number
): number {
  if (typeof window === 'undefined') return fallbackGoalMinutes;
  const history = safeParseJson<Record<string, number>>(
    localStorage.getItem(getLevelScopedKey('practca_daily_goals_history', level)),
    {}
  );
  const dates = Object.keys(history).sort();
  for (let i = dates.length - 1; i >= 0; i--) {
    if (dates[i] <= dateStr && typeof history[dates[i]] === 'number' && history[dates[i]] > 0) {
      return history[dates[i]];
    }
  }
  return fallbackGoalMinutes;
}

function shiftDateStr(anchorDateStr: string, deltaDays: number): string {
  const [y, m, d] = anchorDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays, 12, 0, 0);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function computeTodayExecutionSnapshot(
  level: CALevel = getSelectedCALevel(),
  dateStr: string = getSystemLocalDateString(),
  focusSessions: FocusSession[] = [],
  dailyGoalMinutes: number = 360
): TodayExecutionSnapshot {
  const allTasks = readCanonicalTasks(level);
  const tasksToday = allTasks.filter((t) => t.dueDate === dateStr);
  const completedTasksToday = tasksToday.filter((t) => t.completed).length;
  const pendingTasksToday = tasksToday.length - completedTasksToday;
  const overdueTasksCount = allTasks.filter((t) => !t.completed && t.dueDate < dateStr).length;

  const clockSlotsToday = readCanonicalClockSlots(dateStr, level);
  const plannedClockMinutes = clockSlotsToday
    .filter((s) => s.type !== 'break' && s.type !== 'routine' && s.type !== 'sleep')
    .reduce((acc, s) => acc + s.durationMins, 0);

  const { minutesByDate } = collectDeduplicatedDailyStudyMinutes(level, focusSessions);
  const actualStudyMinutes = Math.round(minutesByDate[dateStr] || 0);
  const goalForDay = getGoalMinutesForDate(dateStr, level, dailyGoalMinutes);
  const goalCompletionPct =
    goalForDay > 0 ? Math.min(100, Math.round((actualStudyMinutes / goalForDay) * 100)) : 0;

  return {
    dateStr,
    dailyGoalMinutes: goalForDay,
    actualStudyMinutes,
    plannedClockMinutes,
    goalCompletionPct,
    tasksToday,
    completedTasksToday,
    pendingTasksToday,
    overdueTasksCount,
    clockSlotsToday,
    activeTimer: readActiveTimerSnapshot(),
  };
}

export function computeWeeklyReportSnapshot(
  level: CALevel = getSelectedCALevel(),
  focusSessions: FocusSession[] = [],
  dailyGoalMinutes: number = 360,
  anchorDateStr: string = getSystemLocalDateString()
): WeeklyReportSnapshot {
  const allTasks = readCanonicalTasks(level);
  const { minutesByDate, subjectMinutesByDate } = collectDeduplicatedDailyStudyMinutes(
    level,
    focusSessions
  );
  const weekdayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days: WeeklyReportDayRow[] = [];
  const subjectTotals: Record<string, number> = {};

  for (let offset = -6; offset <= 0; offset++) {
    const dStr = shiftDateStr(anchorDateStr, offset);
    const [y, m, d] = dStr.split('-').map(Number);
    const dayIdx = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0).getDay();
    const actualStudyMinutes = Math.round(minutesByDate[dStr] || 0);
    const goalMinutes = getGoalMinutesForDate(dStr, level, dailyGoalMinutes);
    const daySlots = readCanonicalClockSlots(dStr, level);
    const plannedClockMinutes = daySlots
      .filter((s) => s.type !== 'break' && s.type !== 'routine' && s.type !== 'sleep')
      .reduce((acc, s) => acc + s.durationMins, 0);
    const dayTasks = allTasks.filter((t) => t.dueDate === dStr);
    const tasksCompleted = dayTasks.filter((t) => t.completed).length;

    days.push({
      dateStr: dStr,
      dayLabel: weekdayShort[dayIdx] || dStr.slice(5),
      actualStudyMinutes,
      plannedClockMinutes,
      goalMinutes,
      goalMet: goalMinutes > 0 && actualStudyMinutes >= goalMinutes,
      tasksTotal: dayTasks.length,
      tasksCompleted,
    });

    const subMap = subjectMinutesByDate[dStr] || {};
    Object.entries(subMap).forEach(([subId, mins]) => {
      subjectTotals[subId] = (subjectTotals[subId] || 0) + mins;
    });
  }

  const totalStudyMinutes = days.reduce((sum, r) => sum + r.actualStudyMinutes, 0);
  const totalGoalMinutes = days.reduce((sum, r) => sum + r.goalMinutes, 0);
  const totalPlannedClockMinutes = days.reduce((sum, r) => sum + r.plannedClockMinutes, 0);
  const daysMetGoal = days.filter((r) => r.goalMet).length;
  const tasksTotal = days.reduce((sum, r) => sum + r.tasksTotal, 0);
  const tasksCompleted = days.reduce((sum, r) => sum + r.tasksCompleted, 0);
  const taskCompletionPct =
    tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0;

  const subjectMinutes = Object.entries(subjectTotals)
    .map(([subjectId, mins]) => ({
      subjectId,
      minutes: Math.round(mins),
      sharePct: totalStudyMinutes > 0 ? Math.round((mins / totalStudyMinutes) * 100) : 0,
    }))
    .sort((a, b) => b.minutes - a.minutes);

  const ratio = totalGoalMinutes > 0 ? totalStudyMinutes / totalGoalMinutes : 0;
  const paceStatus: WeeklyReportSnapshot['paceStatus'] =
    ratio >= 1 ? 'ahead' : ratio >= 0.72 ? 'on_track' : 'needs_push';

  return {
    startDateStr: days[0]?.dateStr || anchorDateStr,
    endDateStr: days[days.length - 1]?.dateStr || anchorDateStr,
    days,
    totalStudyMinutes,
    totalGoalMinutes,
    totalPlannedClockMinutes,
    averageDailyMinutes: Math.round(totalStudyMinutes / 7),
    daysMetGoal,
    tasksTotal,
    tasksCompleted,
    taskCompletionPct,
    subjectMinutes,
    paceStatus,
  };
}

export function computeCheckpointSummarySnapshot(
  level: CALevel = getSelectedCALevel(),
  todayStr: string = getSystemLocalDateString()
): CheckpointSummarySnapshot {
  const checkpoints = readCanonicalCheckpoints(level);
  const completedCheckpoints = checkpoints.filter((c) => c.completed).length;
  const overdueCheckpoints = checkpoints.filter(
    (c) => !c.completed && c.targetDate < todayStr
  ).length;
  const active = checkpoints
    .filter((c) => !c.completed && c.targetDate >= todayStr)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  return {
    totalCheckpoints: checkpoints.length,
    completedCheckpoints,
    activeCheckpoints: active.length,
    overdueCheckpoints,
    upcomingCheckpoint: active[0] || null,
  };
}

/**
 * Reactive React hook subscribing to the unified study pipeline across all views.
 * Any mutation to Checkpoints, Daily Targets, 24-Hour Clock Slots, Focus Sessions,
 * or Cloud Hydration automatically refreshes the returned snapshot.
 */
export function useStudyPipelineSnapshot(
  level: CALevel,
  focusSessions: FocusSession[],
  dailyGoalMinutes: number,
  dateStr: string = getSystemLocalDateString()
): StudyPipelineSnapshot {
  const [revisionTick, setRevisionTick] = useState<number>(0);

  useEffect(() => {
    let rafHandle: number | null = null;
    const scheduleRefresh = () => {
      if (rafHandle !== null) return;
      rafHandle = window.requestAnimationFrame(() => {
        rafHandle = null;
        setRevisionTick((t) => t + 1);
      });
    };

    const events = [
      STUDY_PIPELINE_EVENT,
      'practca_pomo_logs_update',
      'practca_pomo_mode_change',
      'practca_clock_slots_update',
      'practca_target_system_synced',
      'practca_subject_hourly_targets_updated',
      'practca_exam_date_updated',
      'practca_ca_level_changed',
      'practca_level_changed',
      'storage',
    ];
    events.forEach((ev) => window.addEventListener(ev, scheduleRefresh));
    return () => {
      if (rafHandle !== null) window.cancelAnimationFrame(rafHandle);
      events.forEach((ev) => window.removeEventListener(ev, scheduleRefresh));
    };
  }, []);

  return useMemo(() => {
    void revisionTick;
    return {
      caLevel: level,
      dateStr,
      today: computeTodayExecutionSnapshot(level, dateStr, focusSessions, dailyGoalMinutes),
      weeklyReport: computeWeeklyReportSnapshot(level, focusSessions, dailyGoalMinutes, dateStr),
      checkpointsSummary: computeCheckpointSummarySnapshot(level, dateStr),
      lastUpdatedAt: new Date().toISOString(),
    };
  }, [level, focusSessions, dailyGoalMinutes, dateStr, revisionTick]);
}
