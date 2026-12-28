import { FocusSession } from '../types';

export const SMART_BREAK_ENABLED_KEY = 'practca_smart_break_enabled';
export const SMART_BREAK_THRESHOLD_KEY = 'practca_smart_break_threshold';
export const SMART_BREAK_DEFAULT_CONTINUE_KEY = 'practca_smart_break_default_continue_mins';
export const SMART_BREAK_ALERT_TYPE_KEY = 'practca_smart_break_alert_type';
export const SMART_BREAK_CONFIG_EVENT = 'practca_smart_break_config_change';
export const SMART_BREAK_TEST_EVENT = 'practca_smart_break_test_trigger';

export const SMART_BREAK_CONTINUE_TABS = [15, 30, 45, 60] as const;
export type SmartBreakContinueOption = (typeof SMART_BREAK_CONTINUE_TABS)[number];

export const SMART_BREAK_DESK_BREAK_PRESETS = [5, 10, 15, 20, 30] as const;

export const SMART_BREAK_COUNTDOWN_SECONDS = 5 * 60; // 5 minutes
export const SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS = 60; // < 1 minute triggers hard alert
export const SMART_BREAK_VIBRATE_DURATION_MS = 30 * 1000; // 30 seconds

export interface SmartBreakConfig {
  enabled: boolean;
  thresholdMinutes: number;
  defaultContinueMinutes: SmartBreakContinueOption;
  alertType: 'all' | 'toast' | 'speech' | 'browser';
}

export interface SmartBreakRoutineOption {
  id: string;
  label: string;
  durationMins: number;
  maxDailyUses: number;
  usedToday: number;
  isEligibleNow: boolean;
  windowHint?: string;
}

const DEFAULT_ROUTINES: Array<{
  id: string;
  label: string;
  defaultDuration: number;
  defaultMaxDailyUses: number;
}> = [
  { id: 'fresh_up', label: 'Fresh Up', defaultDuration: 20, defaultMaxDailyUses: 1 },
  { id: 'breakfast', label: 'Breakfast', defaultDuration: 25, defaultMaxDailyUses: 1 },
  { id: 'lunch', label: 'Lunch', defaultDuration: 30, defaultMaxDailyUses: 1 },
  { id: 'dinner', label: 'Dinner', defaultDuration: 30, defaultMaxDailyUses: 1 },
  { id: 'others', label: 'Others', defaultDuration: 20, defaultMaxDailyUses: 999 },
];

export function normalizeContinueOption(val: number): SmartBreakContinueOption {
  if (val === 15 || val === 30 || val === 45 || val === 60) return val;
  return 30;
}

export function readSmartBreakConfig(): SmartBreakConfig {
  const enabledRaw = localStorage.getItem(SMART_BREAK_ENABLED_KEY);
  const thresholdRaw = localStorage.getItem(SMART_BREAK_THRESHOLD_KEY);
  const continueRaw = localStorage.getItem(SMART_BREAK_DEFAULT_CONTINUE_KEY);
  const alertRaw = localStorage.getItem(SMART_BREAK_ALERT_TYPE_KEY);

  const parsedThreshold = thresholdRaw ? parseInt(thresholdRaw, 10) : 120;
  const thresholdMinutes =
    Number.isFinite(parsedThreshold) && parsedThreshold >= 15 && parsedThreshold <= 360
      ? parsedThreshold
      : 120;

  const parsedContinue = continueRaw ? parseInt(continueRaw, 10) : 30;
  const defaultContinueMinutes = normalizeContinueOption(parsedContinue);

  const alertType: SmartBreakConfig['alertType'] =
    alertRaw === 'toast' || alertRaw === 'speech' || alertRaw === 'browser' || alertRaw === 'all'
      ? alertRaw
      : 'all';

  return {
    enabled: enabledRaw !== 'false',
    thresholdMinutes,
    defaultContinueMinutes,
    alertType,
  };
}

export function writeSmartBreakConfig(partial: Partial<SmartBreakConfig>): SmartBreakConfig {
  const current = readSmartBreakConfig();
  const next: SmartBreakConfig = {
    enabled: partial.enabled !== undefined ? partial.enabled : current.enabled,
    thresholdMinutes:
      partial.thresholdMinutes !== undefined
        ? Math.min(360, Math.max(15, Math.round(partial.thresholdMinutes)))
        : current.thresholdMinutes,
    defaultContinueMinutes:
      partial.defaultContinueMinutes !== undefined
        ? normalizeContinueOption(partial.defaultContinueMinutes)
        : current.defaultContinueMinutes,
    alertType: partial.alertType !== undefined ? partial.alertType : current.alertType,
  };

  localStorage.setItem(SMART_BREAK_ENABLED_KEY, next.enabled ? 'true' : 'false');
  localStorage.setItem(SMART_BREAK_THRESHOLD_KEY, String(next.thresholdMinutes));
  localStorage.setItem(SMART_BREAK_DEFAULT_CONTINUE_KEY, String(next.defaultContinueMinutes));
  localStorage.setItem(SMART_BREAK_ALERT_TYPE_KEY, next.alertType);

  window.dispatchEvent(new Event(SMART_BREAK_CONFIG_EVENT));
  window.dispatchEvent(new Event('storage'));
  return next;
}

function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * Computes continuous active study minutes today across the active study block
 * and immediately preceding study blocks (any gap > 1 minute breaks continuity).
 */
export function computeContinuousStudyMinutes(
  activeMode: string,
  activeStartIso: string | null,
  focusSessions: FocusSession[],
  nowMs: number = Date.now()
): number {
  if (activeMode !== 'study' || !activeStartIso) return 0;

  const startMs = new Date(activeStartIso).getTime();
  if (Number.isNaN(startMs)) return 0;

  const nowDate = new Date(nowMs);
  const todayKey = getLocalDateKey(nowDate);
  const intervals: Array<{ start: number; end: number }> = [
    { start: startMs, end: Math.max(startMs, nowMs) },
  ];

  for (const s of focusSessions) {
    if (!s || (s.sessionType && s.sessionType !== 'work')) continue;
    const endD = new Date(s.timestamp);
    if (Number.isNaN(endD.getTime())) continue;
    if (getLocalDateKey(endD) !== todayKey) continue;
    const durMs = Math.max(0, Number(s.duration || 0)) * 60 * 1000;
    if (durMs <= 0) continue;
    intervals.push({ start: endD.getTime() - durMs, end: endD.getTime() });
  }

  intervals.sort((a, b) => a.start - b.start);

  const merged: Array<{ start: number; end: number }> = [];
  for (const inv of intervals) {
    if (merged.length === 0) {
      merged.push({ ...inv });
    } else {
      const prev = merged[merged.length - 1];
      if (inv.start <= prev.end + 1000) {
        prev.end = Math.max(prev.end, inv.end);
      } else {
        merged.push({ ...inv });
      }
    }
  }

  if (merged.length === 0) return 0;

  let totalMs = merged[merged.length - 1].end - merged[merged.length - 1].start;
  for (let i = merged.length - 1; i >= 1; i--) {
    const gapMs = merged[i].start - merged[i - 1].end;
    if (gapMs <= 60 * 1000) {
      totalMs += merged[i - 1].end - merged[i - 1].start;
    } else {
      break;
    }
  }

  return Math.max(0, totalMs / (60 * 1000));
}

function checkMealWindow(labelOrId: string, now: Date): { isEligible: boolean; hint?: string } {
  const norm = labelOrId.trim().toLowerCase();
  const totalMins = now.getHours() * 60 + now.getMinutes();
  if (norm === 'breakfast') {
    const ok = totalMins >= 4 * 60 && totalMins < 12 * 60;
    return { isEligible: ok, hint: ok ? '4:00 AM – 12:00 PM' : 'Window: 4 AM – 12 PM' };
  }
  if (norm === 'lunch') {
    const ok = totalMins >= 12 * 60 && totalMins < 18 * 60;
    return { isEligible: ok, hint: ok ? '12:00 PM – 6:00 PM' : 'Window: 12 PM – 6 PM' };
  }
  if (norm === 'dinner') {
    const ok = totalMins >= 18 * 60 || totalMins < 4 * 60;
    return { isEligible: ok, hint: ok ? '6:00 PM – 4:00 AM' : 'Window: 6 PM – 4 AM' };
  }
  return { isEligible: true };
}

/**
 * Loads all Routine sub-modes (fixed presets + user custom routines) along with
 * configured durations, today's usage counts, and meal-window eligibility.
 */
export function getAvailableRoutineSubModes(focusSessions: FocusSession[]): SmartBreakRoutineOption[] {
  const now = new Date();
  const todayKey = getLocalDateKey(now);

  let customSubModes: Array<{ id: string; label: string; defaultDuration: number; defaultMaxDailyUses: number }> = [];
  try {
    const raw = localStorage.getItem('practca_routine_custom_submodes_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        customSubModes = parsed.filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.label === 'string' &&
            !DEFAULT_ROUTINES.some(
              (d) => d.id === item.id || d.label.toLowerCase() === item.label.toLowerCase()
            )
        );
      }
    }
  } catch {}

  let savedConfigs: Record<string, { durationMins?: number; maxDailyUses?: number }> = {};
  try {
    const raw =
      localStorage.getItem('practca_routine_configs_v2') ||
      localStorage.getItem('practca_routine_configs_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') savedConfigs = parsed;
    }
  } catch {}

  const todayRoutineSessions = focusSessions.filter((s) => {
    if (!s || s.sessionType !== 'routine') return false;
    const d = new Date(s.timestamp);
    return !Number.isNaN(d.getTime()) && getLocalDateKey(d) === todayKey;
  });

  const ordered = [
    ...DEFAULT_ROUTINES.filter((r) => r.id !== 'others'),
    ...customSubModes,
    ...DEFAULT_ROUTINES.filter((r) => r.id === 'others'),
  ];

  return ordered.map((preset) => {
    const cfg = savedConfigs[preset.id] || {};
    const durationMins = Number(cfg.durationMins) > 0 ? Number(cfg.durationMins) : preset.defaultDuration;
    const maxDailyUses =
      Number(cfg.maxDailyUses) > 0 ? Number(cfg.maxDailyUses) : preset.defaultMaxDailyUses;

    const usedToday = todayRoutineSessions.filter((s) => {
      const desc = (s.description || '').toLowerCase();
      return desc.includes(preset.label.toLowerCase());
    }).length;

    const mealWindow = checkMealWindow(preset.id, now);
    const quotaReached = maxDailyUses < 999 && usedToday >= maxDailyUses;

    return {
      id: preset.id,
      label: preset.label,
      durationMins,
      maxDailyUses,
      usedToday,
      isEligibleNow: mealWindow.isEligible && !quotaReached,
      windowHint: quotaReached ? `Used ${usedToday}/${maxDailyUses} today` : mealWindow.hint,
    };
  });
}

export function isActiveMockTestRunning(): boolean {
  try {
    const raw = localStorage.getItem('practca_active_mock_test');
    return Boolean(raw && raw !== 'null' && raw !== '""');
  } catch {
    return false;
  }
}
