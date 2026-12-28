import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FocusSession, RevisionCycleKey, SUBJECT_NAMES, SubjectId } from '../types';
import {
  playSmartBreakInitialChime,
  startSmartBreakUrgentAlarm,
  startTimedVibration,
  stopAllSmartBreakAlerts,
  triggerSmartBreakBrowserNotification,
} from '../utils/audioAlarm';
import {
  SMART_BREAK_CONFIG_EVENT,
  SMART_BREAK_COUNTDOWN_SECONDS,
  SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS,
  SMART_BREAK_TEST_EVENT,
  SMART_BREAK_VIBRATE_DURATION_MS,
  SmartBreakConfig,
  SmartBreakContinueOption,
  SmartBreakRoutineOption,
  computeContinuousStudyMinutes,
  getAvailableRoutineSubModes,
  isActiveMockTestRunning,
  readSmartBreakConfig,
  writeSmartBreakConfig,
} from '../utils/smartBreakConfig';
import { SmartBreakReminderModal } from './SmartBreakReminderModal';

const NEXT_TRIGGER_SESSION_KEY = 'practca_smart_break_next_trigger_v2';

interface ActiveFocusTaskRef {
  id?: string;
  title?: string;
  subjectCode?: string;
  chapterName?: string;
  relevance?: 'General' | 'Revision' | 'Final Revision';
  revKey?: RevisionCycleKey;
}

interface GlobalSmartBreakControllerProps {
  activePomoMode: string;
  focusSessions: FocusSession[];
  activeFocusTask: ActiveFocusTaskRef | null;
  onCommitStudySession: (sessionData: {
    duration: number;
    subjectId: SubjectId;
    description: string;
    sessionType: 'work';
    chapterName?: string;
    relevance?: 'General' | 'Revision' | 'Final Revision';
    revKey?: RevisionCycleKey;
  }) => Promise<void>;
  onTimerModeTransitioned: (
    nextMode: 'idle' | 'break' | 'routine',
    meta?: { breakTargetMins?: number; routineName?: string }
  ) => void;
}

export const GlobalSmartBreakController: React.FC<GlobalSmartBreakControllerProps> = ({
  activePomoMode,
  focusSessions,
  activeFocusTask,
  onCommitStudySession,
  onTimerModeTransitioned,
}) => {
  const [config, setConfig] = useState<SmartBreakConfig>(() => readSmartBreakConfig());
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);
  const [isTestPreview, setIsTestPreview] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(SMART_BREAK_COUNTDOWN_SECONDS);
  const [liveContinuousMinutes, setLiveContinuousMinutes] = useState<number>(0);
  const [isAlertSoundActive, setIsAlertSoundActive] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const deadlineMsRef = useRef<number | null>(null);
  const hasFiredHardAlertRef = useRef<boolean>(false);
  const isTransitioningRef = useRef<boolean>(false);
  const nextTriggerMinsRef = useRef<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showStatusToast = useCallback((msg: string) => {
    setStatusToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setStatusToast(null);
    }, 5000);
  }, []);

  // Keep config synced when settings change from Focus Timer or another tab
  useEffect(() => {
    const syncConfig = () => {
      const latest = readSmartBreakConfig();
      setConfig(latest);
    };
    window.addEventListener(SMART_BREAK_CONFIG_EVENT, syncConfig);
    window.addEventListener('storage', syncConfig);
    return () => {
      window.removeEventListener(SMART_BREAK_CONFIG_EVENT, syncConfig);
      window.removeEventListener('storage', syncConfig);
    };
  }, []);

  // Cleanup timers and audio/haptics on unmount
  useEffect(() => {
    return () => {
      stopAllSmartBreakAlerts();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const persistNextTrigger = useCallback((mins: number | null) => {
    nextTriggerMinsRef.current = mins;
    try {
      if (mins === null) {
        sessionStorage.removeItem(NEXT_TRIGGER_SESSION_KEY);
      } else {
        const startIso = localStorage.getItem('practca_pomo_start') || '';
        sessionStorage.setItem(
          NEXT_TRIGGER_SESSION_KEY,
          JSON.stringify({ mins, startIso })
        );
      }
    } catch {}
  }, []);

  const loadPersistedNextTrigger = useCallback((): number | null => {
    try {
      const raw = sessionStorage.getItem(NEXT_TRIGGER_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const currentStartIso = localStorage.getItem('practca_pomo_start') || '';
      if (
        typeof parsed?.mins === 'number' &&
        Number.isFinite(parsed.mins) &&
        (!parsed.startIso || parsed.startIso === currentStartIso)
      ) {
        return parsed.mins;
      }
    } catch {}
    return null;
  }, []);

  const openReminderPopup = useCallback(
    (
      continuousMins: number,
      opts?: { preview?: boolean; initialSeconds?: number }
    ) => {
      const initSecs = opts?.initialSeconds ?? SMART_BREAK_COUNTDOWN_SECONDS;
      const isPreview = Boolean(opts?.preview);

      hasFiredHardAlertRef.current = false;
      isTransitioningRef.current = false;
      deadlineMsRef.current = Date.now() + initSecs * 1000;

      setIsTestPreview(isPreview);
      setLiveContinuousMinutes(continuousMins);
      setSecondsRemaining(initSecs);
      setIsPopupOpen(true);
      setIsAlertSoundActive(true);

      // Stage 1 Alert: Harmonic Chime + 30s Vibration + Native Push Notification
      // (If opening directly into < 1:00 urgent preview, Stage 2 fires immediately on first tick)
      if (initSecs >= SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS) {
        playSmartBreakInitialChime();
        startTimedVibration(SMART_BREAK_VIBRATE_DURATION_MS, 'normal');
        triggerSmartBreakBrowserNotification(
          'Smart Break Check-In (5:00)',
          `You have studied continuously for ${Math.round(continuousMins)} mins. Take a Break or Routine, or continue studying before auto-idle in 5 minutes.`,
          { urgent: false, tag: 'practace-smart-break-open' }
        );
      }
    },
    []
  );

  // Listen for manual preview/test trigger from Focus Timer settings
  useEffect(() => {
    const handleTestTrigger = (ev: Event) => {
      const customEv = ev as CustomEvent<{ mode?: 'normal' | 'urgent' }>;
      const testMode = customEv.detail?.mode || 'normal';
      const startIso = localStorage.getItem('practca_pomo_start');
      const liveMins = computeContinuousStudyMinutes(
        activePomoMode,
        startIso,
        focusSessions
      );
      const displayMins = liveMins >= 1 ? liveMins : config.thresholdMinutes;
      openReminderPopup(displayMins, {
        preview: true,
        // For urgent preview, start at 58s so the final-minute hard alert fires immediately
        initialSeconds: testMode === 'urgent' ? 58 : SMART_BREAK_COUNTDOWN_SECONDS,
      });
    };

    window.addEventListener(SMART_BREAK_TEST_EVENT, handleTestTrigger);
    return () => {
      window.removeEventListener(SMART_BREAK_TEST_EVENT, handleTestTrigger);
    };
  }, [activePomoMode, focusSessions, config.thresholdMinutes, openReminderPopup]);

  // Global continuous study monitor (runs across every route/page)
  useEffect(() => {
    if (activePomoMode !== 'study') {
      persistNextTrigger(null);
      if (isPopupOpen && !isTestPreview) {
        stopAllSmartBreakAlerts();
        setIsPopupOpen(false);
        setIsAlertSoundActive(false);
        deadlineMsRef.current = null;
      }
      return;
    }

    if (!config.enabled || isActiveMockTestRunning()) {
      if (isPopupOpen && !isTestPreview) {
        stopAllSmartBreakAlerts();
        setIsPopupOpen(false);
        setIsAlertSoundActive(false);
        deadlineMsRef.current = null;
      }
      return;
    }

    const evaluateThreshold = () => {
      if (isActiveMockTestRunning()) return;
      const startIso = localStorage.getItem('practca_pomo_start');
      const contMins = computeContinuousStudyMinutes('study', startIso, focusSessions);
      setLiveContinuousMinutes(contMins);

      if (nextTriggerMinsRef.current === null) {
        const persisted = loadPersistedNextTrigger();
        nextTriggerMinsRef.current =
          persisted !== null && persisted >= config.thresholdMinutes
            ? persisted
            : config.thresholdMinutes;
      }

      // If user lowered or changed threshold while below it, recalibrate cleanly
      if (contMins < config.thresholdMinutes && nextTriggerMinsRef.current > config.thresholdMinutes) {
        persistNextTrigger(config.thresholdMinutes);
      }

      const targetMins = nextTriggerMinsRef.current ?? config.thresholdMinutes;
      if (!isPopupOpen && contMins >= targetMins) {
        openReminderPopup(contMins, { preview: false });
      }
    };

    evaluateThreshold();
    const timer = setInterval(evaluateThreshold, 1000);
    window.addEventListener('focus', evaluateThreshold);
    window.addEventListener('visibilitychange', evaluateThreshold);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', evaluateThreshold);
      window.removeEventListener('visibilitychange', evaluateThreshold);
    };
  }, [
    activePomoMode,
    config.enabled,
    config.thresholdMinutes,
    focusSessions,
    isPopupOpen,
    isTestPreview,
    loadPersistedNextTrigger,
    openReminderPopup,
    persistNextTrigger,
  ]);

  // Shared helper: commits the active running study session (including countdown time)
  const commitCurrentStudyBlockIfActive = useCallback(async () => {
    const currentMode = localStorage.getItem('practca_pomo_mode') || 'idle';
    if (currentMode !== 'study') return;

    const startStr = localStorage.getItem('practca_pomo_start');
    if (!startStr) return;
    const startMs = new Date(startStr).getTime();
    if (Number.isNaN(startMs)) return;

    const elapsedSecs = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const durationMins = Number((elapsedSecs / 60).toFixed(2));
    if (durationMins < 1) return;

    const storedSubject = (localStorage.getItem('practca_pomo_subject') ||
      activeFocusTask?.subjectCode ||
      'AFM') as SubjectId;
    const storedNotes =
      localStorage.getItem('practca_pomo_notes') ||
      activeFocusTask?.title ||
      'Digital Study Block';

    await onCommitStudySession({
      duration: durationMins,
      subjectId: storedSubject,
      description: storedNotes,
      sessionType: 'work',
      chapterName: activeFocusTask?.chapterName,
      relevance: activeFocusTask?.relevance,
      revKey: activeFocusTask?.revKey,
    });
  }, [activeFocusTask, onCommitStudySession]);

  const performMoveToIdle = useCallback(
    async (reason: 'auto_timeout' | 'manual') => {
      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;
      stopAllSmartBreakAlerts();
      setIsAlertSoundActive(false);
      setIsPopupOpen(false);
      deadlineMsRef.current = null;
      persistNextTrigger(null);

      try {
        const wasStudying =
          (localStorage.getItem('practca_pomo_mode') || 'idle') === 'study';

        if (wasStudying) {
          await commitCurrentStudyBlockIfActive();
          localStorage.setItem('practca_pomo_mode', 'idle');
          localStorage.removeItem('practca_pomo_start');
          localStorage.removeItem('practca_pomo_paused_state');
          localStorage.removeItem('practca_active_routine_name');
          onTimerModeTransitioned('idle');
          window.dispatchEvent(new Event('practca_pomo_mode_change'));
          window.dispatchEvent(new Event('practca_pomo_logs_update'));
          window.dispatchEvent(new Event('storage'));

          if (reason === 'auto_timeout') {
            showStatusToast(
              'Smart Break timer hit 00:00 — study session saved and moved to Idle.'
            );
            triggerSmartBreakBrowserNotification(
              'Moved to Idle — Study Saved',
              'Your study session was automatically logged and the timer moved to Idle.',
              { urgent: false, tag: 'practace-smart-break-idle' }
            );
          } else {
            showStatusToast('Study session saved and moved to Idle.');
          }
        } else if (isTestPreview) {
          showStatusToast(
            reason === 'auto_timeout'
              ? 'Preview countdown reached 00:00 — auto-idle verified.'
              : 'Preview dismissed.'
          );
        }
      } finally {
        isTransitioningRef.current = false;
        setIsTestPreview(false);
      }
    },
    [
      commitCurrentStudyBlockIfActive,
      isTestPreview,
      onTimerModeTransitioned,
      persistNextTrigger,
      showStatusToast,
    ]
  );

  // 5-Minute Decision Countdown & Stage 2 Hard Escalation (< 1:00) & Stage 3 Auto-Idle (0:00)
  useEffect(() => {
    if (!isPopupOpen || !deadlineMsRef.current) return;

    const tick = () => {
      if (!deadlineMsRef.current) return;
      const rem = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setSecondsRemaining(rem);

      // Keep live continuous study minutes fresh while user decides
      if (activePomoMode === 'study') {
        const startIso = localStorage.getItem('practca_pomo_start');
        const contMins = computeContinuousStudyMinutes('study', startIso, focusSessions);
        if (contMins > 0) setLiveContinuousMinutes(contMins);
      }

      // Stage 2: Less than 1 minute remaining -> Hard notification + urgent alarm + 30s vibration
      if (
        rem < SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS &&
        rem > 0 &&
        !hasFiredHardAlertRef.current
      ) {
        hasFiredHardAlertRef.current = true;
        setIsAlertSoundActive(true);
        startSmartBreakUrgentAlarm();
        startTimedVibration(SMART_BREAK_VIBRATE_DURATION_MS, 'urgent');
        triggerSmartBreakBrowserNotification(
          'Final Minute — Auto-Idle Imminent',
          'Less than 1 minute left on Smart Break check-in. Choose Break, Routine, or Continue before your study session saves and moves to Idle.',
          { urgent: true, tag: 'practace-smart-break-hard' }
        );
      }

      // Stage 3: Countdown hit 0 -> Save study & move to Idle by default
      if (rem === 0) {
        performMoveToIdle('auto_timeout');
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    window.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);

    return () => {
      clearInterval(interval);
      window.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [activePomoMode, focusSessions, isPopupOpen, performMoveToIdle]);

  const handleSilenceAlerts = useCallback(() => {
    stopAllSmartBreakAlerts();
    setIsAlertSoundActive(false);
  }, []);

  const handleContinueStudy = useCallback(
    (extensionMinutes: SmartBreakContinueOption, saveAsDefault: boolean) => {
      stopAllSmartBreakAlerts();
      setIsAlertSoundActive(false);
      setIsPopupOpen(false);
      deadlineMsRef.current = null;

      if (saveAsDefault) {
        const updated = writeSmartBreakConfig({ defaultContinueMinutes: extensionMinutes });
        setConfig(updated);
      }

      if (activePomoMode === 'study') {
        const startIso = localStorage.getItem('practca_pomo_start');
        const currentContMins = computeContinuousStudyMinutes(
          'study',
          startIso,
          focusSessions
        );
        const nextMilestone = Math.floor(currentContMins) + extensionMinutes;
        persistNextTrigger(nextMilestone);
        showStatusToast(
          `Continuing study · Next Smart Break check-in in ${extensionMinutes} mins.`
        );
      } else {
        showStatusToast(`Preview closed · Continue +${extensionMinutes}m selected.`);
      }
      setIsTestPreview(false);
    },
    [activePomoMode, focusSessions, persistNextTrigger, showStatusToast]
  );

  const handleSwitchToBreak = useCallback(
    async (durationMinutes: number) => {
      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;
      stopAllSmartBreakAlerts();
      setIsAlertSoundActive(false);
      setIsPopupOpen(false);
      deadlineMsRef.current = null;
      persistNextTrigger(null);

      try {
        const clampedMins = Math.min(120, Math.max(1, Math.round(durationMinutes)));
        await commitCurrentStudyBlockIfActive();

        const nowIso = new Date().toISOString();
        localStorage.removeItem('practca_pomo_paused_state');
        localStorage.removeItem('practca_active_routine_name');
        localStorage.setItem('practca_break_target_mins', String(clampedMins));
        localStorage.setItem('practca_pomo_mode', 'break');
        localStorage.setItem('practca_pomo_start', nowIso);

        onTimerModeTransitioned('break', { breakTargetMins: clampedMins });
        window.dispatchEvent(new Event('practca_pomo_mode_change'));
        window.dispatchEvent(new Event('practca_pomo_logs_update'));
        window.dispatchEvent(new Event('storage'));

        showStatusToast(`Study saved · Desk Break (${clampedMins}m) started.`);
      } finally {
        isTransitioningRef.current = false;
        setIsTestPreview(false);
      }
    },
    [commitCurrentStudyBlockIfActive, onTimerModeTransitioned, persistNextTrigger, showStatusToast]
  );

  const handleSwitchToRoutine = useCallback(
    async (routine: SmartBreakRoutineOption) => {
      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;
      stopAllSmartBreakAlerts();
      setIsAlertSoundActive(false);
      setIsPopupOpen(false);
      deadlineMsRef.current = null;
      persistNextTrigger(null);

      try {
        await commitCurrentStudyBlockIfActive();

        const nowIso = new Date().toISOString();
        localStorage.removeItem('practca_pomo_paused_state');
        localStorage.setItem('practca_active_routine_name', routine.label);
        localStorage.setItem('practca_routine_is_extended', 'false');
        localStorage.setItem('practca_pomo_mode', 'routine');
        localStorage.setItem('practca_pomo_start', nowIso);

        onTimerModeTransitioned('routine', { routineName: routine.label });
        window.dispatchEvent(new Event('practca_pomo_mode_change'));
        window.dispatchEvent(new Event('practca_pomo_logs_update'));
        window.dispatchEvent(new Event('storage'));

        showStatusToast(
          `Study saved · ${routine.label} routine (${routine.durationMins}m) started.`
        );
      } finally {
        isTransitioningRef.current = false;
        setIsTestPreview(false);
      }
    },
    [commitCurrentStudyBlockIfActive, onTimerModeTransitioned, persistNextTrigger, showStatusToast]
  );

  const routineOptions = useMemo(
    () => (isPopupOpen ? getAvailableRoutineSubModes(focusSessions) : []),
    [isPopupOpen, focusSessions]
  );

  const activeSubjectLabel = useMemo(() => {
    const subId = (localStorage.getItem('practca_pomo_subject') ||
      activeFocusTask?.subjectCode ||
      '') as SubjectId;
    if (!subId) return undefined;
    return SUBJECT_NAMES[subId] ? `${subId}` : subId;
  }, [activeFocusTask, isPopupOpen]);

  return (
    <>
      <SmartBreakReminderModal
        isOpen={isPopupOpen}
        secondsRemaining={secondsRemaining}
        continuousStudyMinutes={liveContinuousMinutes}
        thresholdMinutes={config.thresholdMinutes}
        defaultContinueMinutes={config.defaultContinueMinutes}
        activeSubjectLabel={activeSubjectLabel}
        activeTaskTitle={activeFocusTask?.title || undefined}
        routineOptions={routineOptions}
        isAlertSoundActive={isAlertSoundActive}
        isTestPreview={isTestPreview}
        onSilenceAlerts={handleSilenceAlerts}
        onContinueStudy={handleContinueStudy}
        onSwitchToBreak={handleSwitchToBreak}
        onSwitchToRoutine={handleSwitchToRoutine}
        onMoveToIdleNow={() => performMoveToIdle('manual')}
      />

      {statusToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[9990] max-w-[92vw] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 border border-slate-700 dark:border-slate-200 shadow-xl text-xs font-medium whitespace-nowrap truncate"
        >
          {statusToast}
        </div>
      )}
    </>
  );
};
