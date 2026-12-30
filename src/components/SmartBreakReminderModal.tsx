import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Clock,
  Coffee,
  PauseCircle,
  Play,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import {
  SMART_BREAK_CONTINUE_TABS,
  SMART_BREAK_COUNTDOWN_SECONDS,
  SMART_BREAK_DESK_BREAK_PRESETS,
  SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS,
  SmartBreakContinueOption,
  SmartBreakRoutineOption,
} from '../utils/smartBreakConfig';

interface SmartBreakReminderModalProps {
  isOpen: boolean;
  secondsRemaining: number;
  continuousStudyMinutes: number;
  thresholdMinutes: number;
  defaultContinueMinutes: SmartBreakContinueOption;
  activeSubjectLabel?: string;
  activeTaskTitle?: string;
  routineOptions: SmartBreakRoutineOption[];
  isAlertSoundActive: boolean;
  isTestPreview?: boolean;
  onSilenceAlerts: () => void;
  onContinueStudy: (extensionMinutes: SmartBreakContinueOption, saveAsDefault: boolean) => void;
  onSwitchToBreak: (durationMinutes: number) => void;
  onSwitchToRoutine: (routine: SmartBreakRoutineOption) => void;
  onMoveToIdleNow: () => void;
}

function formatCountdown(secs: number): string {
  const clamped = Math.max(0, Math.floor(secs));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SmartBreakReminderModal: React.FC<SmartBreakReminderModalProps> = ({
  isOpen,
  secondsRemaining,
  continuousStudyMinutes,
  thresholdMinutes,
  defaultContinueMinutes,
  activeSubjectLabel,
  activeTaskTitle,
  routineOptions,
  isAlertSoundActive,
  isTestPreview = false,
  onSilenceAlerts,
  onContinueStudy,
  onSwitchToBreak,
  onSwitchToRoutine,
  onMoveToIdleNow,
}) => {
  const [selectedContinueMins, setSelectedContinueMins] =
    useState<SmartBreakContinueOption>(defaultContinueMinutes);
  const [saveAsDefault, setSaveAsDefault] = useState<boolean>(false);
  const [switchModeTab, setSwitchModeTab] = useState<'break' | 'routine'>('break');
  const [selectedBreakMins, setSelectedBreakMins] = useState<number>(15);
  const [customBreakInput, setCustomBreakInput] = useState<string>('');
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>('');

  const wasOpenRef = React.useRef<boolean>(false);

  // Sync defaults only on false -> true open transition so background session syncs don't wipe user choices
  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    setSelectedContinueMins(defaultContinueMinutes);
    setSaveAsDefault(false);
    setSwitchModeTab('break');
    setCustomBreakInput('');
    const savedBreak = Number(localStorage.getItem('practca_break_target_mins')) || 15;
    setSelectedBreakMins(Math.min(120, Math.max(1, savedBreak)));
    const firstEligible =
      routineOptions.find((r) => r.isEligibleNow) || routineOptions[0];
    setSelectedRoutineId(firstEligible?.id || '');
  }, [isOpen, defaultContinueMinutes, routineOptions]);

  const isUrgent = secondsRemaining < SMART_BREAK_HARD_ALERT_THRESHOLD_SECONDS;
  const progressRatio = Math.max(
    0,
    Math.min(1, secondsRemaining / SMART_BREAK_COUNTDOWN_SECONDS)
  );

  const effectiveBreakMins = useMemo(() => {
    const trimmed = customBreakInput.trim();
    if (trimmed !== '') {
      const parsed = parseInt(trimmed, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        return Math.min(120, Math.max(1, parsed));
      }
    }
    return selectedBreakMins;
  }, [customBreakInput, selectedBreakMins]);

  const selectedRoutine = useMemo(
    () => routineOptions.find((r) => r.id === selectedRoutineId) || null,
    [routineOptions, selectedRoutineId]
  );

  if (!isOpen) return null;

  return (
    <ModalPortal>
      <AnimatePresence>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="smart-break-modal-title"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-sm overflow-y-auto"
        >
          <div className="relative w-full max-w-xl my-auto">
            {/* Compositor-only red urgency outer pulse when < 1:00 remains */}
            {isUrgent && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.25, scale: 0.99 }}
                animate={{ opacity: [0.25, 0.7, 0.25], scale: [0.99, 1.015, 0.99] }}
                transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-1.5 rounded-[22px] border-2 border-rose-500/80 shadow-[0_0_32px_rgba(225,29,72,0.45)] motion-reduce:animate-none"
              />
            )}

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`relative w-full rounded-2xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border transition-colors shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] ${
                isUrgent
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Countdown Linear Progress Bar (compositor scaleX) */}
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900 overflow-hidden shrink-0">
                <div
                  className={`h-full w-full origin-left transition-transform duration-500 ease-linear ${
                    isUrgent ? 'bg-rose-600 dark:bg-rose-500' : 'bg-amber-500 dark:bg-amber-400'
                  }`}
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>

              {/* Header */}
              <div className="px-5 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                    <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                      {Math.round(continuousStudyMinutes)}m continuous study
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Threshold {thresholdMinutes}m
                    </span>
                    {activeSubjectLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[160px]">{activeSubjectLabel}</span>
                      </>
                    )}
                    {isTestPreview && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          Preview
                        </span>
                      </>
                    )}
                  </div>
                  <h2
                    id="smart-break-modal-title"
                    className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white"
                  >
                    Smart Break Check-In
                  </h2>
                  {activeTaskTitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Active session: {activeTaskTitle}
                    </p>
                  )}
                </div>

                {/* Live 5:00 Decision Countdown */}
                <div className="shrink-0 text-right">
                  <div
                    className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold leading-none tracking-tight ${
                      isUrgent
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {formatCountdown(secondsRemaining)}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 whitespace-nowrap">
                    Auto-idle at 00:00
                  </p>
                </div>
              </div>

              {/* Explicit Final-Minute Urgent Warning Bar (not color-only) */}
              {isUrgent && (
                <div className="px-5 py-2.5 bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900/70 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>
                      Final minute — choose an action now or your study session will save and move to Idle.
                    </span>
                  </div>
                </div>
              )}

              {/* Scrollable Body: Two Action Tracks */}
              <div className="p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
                {/* Track 1: Continue Studying (Default 30m or 15m tabs up to 1 hr) */}
                <section className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Continue Studying
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      Default +{defaultContinueMinutes}m · 15m steps up to 1h
                    </span>
                  </div>

                  {/* 15m / 30m / 45m / 60m Segmented Tabs */}
                  <div
                    role="tablist"
                    aria-label="Study continuation duration"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    {SMART_BREAK_CONTINUE_TABS.map((mins) => {
                      const isSelected = selectedContinueMins === mins;
                      const isDefault = defaultContinueMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setSelectedContinueMins(mins)}
                          className={`min-h-[44px] sm:min-h-[40px] px-2 rounded-lg text-xs font-mono tabular-nums font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                            isSelected
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          <span>+{mins}m</span>
                          {isDefault && (
                            <span className="text-[10px] font-sans font-medium text-amber-600 dark:text-amber-400">
                              · Def
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    {selectedContinueMins !== defaultContinueMinutes ? (
                      <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={saveAsDefault}
                          onChange={(e) => setSaveAsDefault(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
                        />
                        <span>Set +{selectedContinueMins}m as my default extension</span>
                      </label>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Study timer stays uninterrupted; next check-in in {selectedContinueMins} mins.
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onContinueStudy(selectedContinueMins, saveAsDefault)}
                      className="min-h-[44px] sm:min-h-[40px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <Play className="h-3.5 w-3.5 fill-current shrink-0" />
                      <span>Continue +{selectedContinueMins}m</span>
                    </button>
                  </div>
                </section>

                <hr className="border-slate-200 dark:border-slate-800" />

                {/* Track 2: Stop Study & Switch to Break or Routine (with Sub-Modes) */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Stop Study &amp; Switch Mode
                    </h3>

                    {/* Mode Switcher Tabs */}
                    <div
                      role="tablist"
                      aria-label="Recovery mode selection"
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={switchModeTab === 'break'}
                        onClick={() => setSwitchModeTab('break')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                          switchModeTab === 'break'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Coffee className="h-3.5 w-3.5 shrink-0" />
                        <span>Desk Break</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={switchModeTab === 'routine'}
                        onClick={() => setSwitchModeTab('routine')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                          switchModeTab === 'routine'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5 shrink-0" />
                        <span>Daily Routine</span>
                      </button>
                    </div>
                  </div>

                  {/* Desk Break Sub-Mode Panel */}
                  {switchModeTab === 'break' && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                        {SMART_BREAK_DESK_BREAK_PRESETS.map((mins) => {
                          const isSelected =
                            customBreakInput.trim() === '' && selectedBreakMins === mins;
                          return (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => {
                                setSelectedBreakMins(mins);
                                setCustomBreakInput('');
                              }}
                              className={`min-h-[44px] sm:min-h-[40px] px-2 rounded-lg text-xs font-mono tabular-nums font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                isSelected
                                  ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-500'
                                  : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              {mins}m
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <div className="flex items-center gap-2 flex-1">
                          <label
                            htmlFor="smart-break-custom-mins"
                            className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap"
                          >
                            Custom
                          </label>
                          <input
                            id="smart-break-custom-mins"
                            type="number"
                            min={1}
                            max={120}
                            inputMode="numeric"
                            placeholder="1–120 mins"
                            value={customBreakInput}
                            onChange={(e) => setCustomBreakInput(e.target.value)}
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => onSwitchToBreak(effectiveBreakMins)}
                          className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2"
                        >
                          <Coffee className="h-3.5 w-3.5 shrink-0" />
                          <span>Start {effectiveBreakMins}m Break</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Daily Routine Sub-Mode Panel */}
                  {switchModeTab === 'routine' && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {routineOptions.map((opt) => {
                          const isSelected = selectedRoutineId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={!opt.isEligibleNow}
                              onClick={() => setSelectedRoutineId(opt.id)}
                              className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition-colors flex flex-col justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                !opt.isEligibleNow
                                  ? 'opacity-45 cursor-not-allowed bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-500'
                                  : isSelected
                                  ? 'cursor-pointer bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-400'
                                  : 'cursor-pointer bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 w-full">
                                <span className="text-xs font-semibold truncate">
                                  {opt.label}
                                </span>
                                <span
                                  className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                    isSelected
                                      ? 'text-indigo-100'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {opt.durationMins}m
                                </span>
                              </div>
                              {opt.windowHint && (
                                <span
                                  className={`text-[10px] truncate ${
                                    isSelected
                                      ? 'text-indigo-100/90'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {opt.windowHint}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {selectedRoutine
                            ? `Logs study block & starts ${selectedRoutine.label} (${selectedRoutine.durationMins}m)`
                            : 'Select an available routine sub-mode'}
                        </span>
                        <button
                          type="button"
                          disabled={!selectedRoutine || !selectedRoutine.isEligibleNow}
                          onClick={() => {
                            if (selectedRoutine && selectedRoutine.isEligibleNow) {
                              onSwitchToRoutine(selectedRoutine);
                            }
                          }}
                          className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2"
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {selectedRoutine
                              ? `Start ${selectedRoutine.label}`
                              : 'Start Routine'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onSilenceAlerts}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2"
                >
                  {isAlertSoundActive ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                      <span>Silence Alert</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>Alert Silenced</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onMoveToIdleNow}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2"
                >
                  <PauseCircle className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>Save &amp; Move to Idle</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </AnimatePresence>
    </ModalPortal>
  );
};
