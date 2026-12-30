/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Closed-Loop Weak-Area & Spaced-Retention Hub
 *
 * Surfaces missed MCQs, low-confidence flashcards, and aging Revision Planner
 * chapters in one actionable recall queue. Supports inline Leitner/SM-2 recall
 * check-ins, manual chapter pinning, direct scheduling into Today's Daily
 * Planner, and one-click launch into Study Room focus or Practice Arena drills.
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  Plus,
  RotateCcw,
  Target,
} from 'lucide-react';
import { SubjectId, getSubjectShortLabel } from '../types';
import { CALevel } from '../data/curriculumLevels';
import { SUBJECT_CHAPTERS } from '../utils/revisionPlannerHelpers';
import {
  ComputedRetentionItem,
  RecallRating,
  SPACED_RETENTION_UPDATED_EVENT,
  computeSpacedRetentionQueue,
  recordRetentionSignal,
  recordSpacedRecallRating,
  scheduleSpacedRecallTarget,
} from '../utils/spacedRetentionEngine';
import { STUDY_PIPELINE_EVENT } from '../utils/studyPipelineStore';

interface SpacedRetentionHubProps {
  caLevel: CALevel;
  subjectIds: SubjectId[];
  variant?: 'full' | 'compact';
  onStartStudyFocus?: (subjectId: SubjectId, chapterName: string, durationMinutes?: number) => void;
  onOpenPracticeSubject?: (subjectId: SubjectId) => void;
  onOpenDailyPlanner?: () => void;
}

type QueueFilter = 'due' | 'weak' | 'decay' | 'all';

const BOX_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'Box 0 · 1d',
  1: 'Box 1 · 3d',
  2: 'Box 2 · 7d',
  3: 'Box 3 · 14d',
  4: 'Box 4 · 30d',
};

const SpacedRetentionHub: React.FC<SpacedRetentionHubProps> = ({
  caLevel,
  subjectIds,
  variant = 'full',
  onStartStudyFocus,
  onOpenPracticeSubject,
  onOpenDailyPlanner,
}) => {
  const [syncTick, setSyncTick] = useState(0);
  const [filter, setFilter] = useState<QueueFilter>('due');
  const [compactExpanded, setCompactExpanded] = useState(true);
  const [scheduledMap, setScheduledMap] = useState<Record<string, boolean>>({});
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Manual pin chapter controls (full variant)
  const [showPinForm, setShowPinForm] = useState(false);
  const [pinSubject, setPinSubject] = useState<SubjectId>(subjectIds[0] || 'FR');
  const [pinChapter, setPinChapter] = useState<string>('');

  useEffect(() => {
    if (subjectIds.length > 0 && !subjectIds.includes(pinSubject)) {
      setPinSubject(subjectIds[0]);
    }
  }, [subjectIds, pinSubject]);

  useEffect(() => {
    const refresh = () => setSyncTick((t) => t + 1);
    const events = [
      SPACED_RETENTION_UPDATED_EVENT,
      'practca_weak_areas_updated',
      STUDY_PIPELINE_EVENT,
      'practca_ca_level_changed',
      'storage',
    ];
    events.forEach((ev) => window.addEventListener(ev, refresh));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, refresh));
    };
  }, []);

  const queue = useMemo(() => {
    void syncTick;
    return computeSpacedRetentionQueue(subjectIds, caLevel);
  }, [subjectIds, caLevel, syncTick]);

  const filteredItems = useMemo(() => {
    if (filter === 'due') return queue.items.filter((i) => i.isDue);
    if (filter === 'weak') {
      return queue.items.filter(
        (i) => i.unresolvedMistakes > 0 || i.lowConfidenceCards > 0 || i.severity === 'critical'
      );
    }
    if (filter === 'decay') {
      return queue.items.filter(
        (i) => i.isVirtualDecay || i.sources.includes('revision_decay')
      );
    }
    return queue.items;
  }, [queue.items, filter]);

  const chaptersForPinSubject = useMemo(() => {
    const list = SUBJECT_CHAPTERS[pinSubject] || [];
    return list.filter((c) => !c.toLowerCase().includes('general / entire'));
  }, [pinSubject]);

  const flashNotice = (msg: string) => {
    setFeedbackNotice(msg);
    window.setTimeout(() => {
      setFeedbackNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleRecall = (item: ComputedRetentionItem, rating: RecallRating) => {
    const updated = recordSpacedRecallRating({
      subjectId: item.subjectId,
      chapterName: item.chapterName,
      rating,
      level: caLevel,
    });
    const labelMap: Record<RecallRating, string> = {
      forgot: 'Reset to 1d interval',
      hard: 'Scheduled again in 2d',
      good: `Advanced to Box ${updated.box} (${updated.intervalDays}d)`,
      mastered: 'Marked Exam-Ready (30d interval)',
    };
    flashNotice(`${getSubjectShortLabel(item.subjectId)} · ${item.chapterName}: ${labelMap[rating]}.`);
  };

  const handlePushToToday = (item: ComputedRetentionItem) => {
    const res = scheduleSpacedRecallTarget({
      subjectId: item.subjectId,
      chapterName: item.chapterName,
      reason: item.reason,
      durationMinutes: 30,
      level: caLevel,
    });
    setScheduledMap((prev) => ({ ...prev, [item.id]: true }));
    flashNotice(
      res.alreadyScheduled
        ? `${item.chapterName} is already scheduled in Today's Daily Planner.`
        : `Added "${item.chapterName}" (30m Spaced Recall) to Today's Daily Planner & Study Room.`
    );
  };

  const handleManualPin = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = (pinChapter || chaptersForPinSubject[0] || '').trim();
    if (!chosen) return;
    recordRetentionSignal({
      subjectId: pinSubject,
      chapterName: chosen,
      source: 'manual',
      outcome: 'weak',
      level: caLevel,
    });
    setPinChapter('');
    setShowPinForm(false);
    setFilter('due');
    flashNotice(`Pinned "${chosen}" (${getSubjectShortLabel(pinSubject)}) to Today's Spaced Review Queue.`);
  };

  // Compact Variant (Embedded inside Study Planner)
  if (variant === 'compact') {
    const displayItems = queue.items.filter((i) => i.isDue).slice(0, 6);
    if (queue.totalTrackedCount === 0 && displayItems.length === 0) return null;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 px-4 py-3 space-y-3 text-slate-900 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Brain className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-xs font-display font-bold text-slate-900 dark:text-white">
              Spaced Retention &amp; Weak Areas
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
              {queue.dueTodayCount} due today · {queue.criticalCount} critical · {queue.unresolvedMistakesTotal} missed MCQs
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCompactExpanded((prev) => !prev)}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{compactExpanded ? 'Hide Queue' : 'Show Queue'}</span>
            {compactExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {feedbackNotice && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {feedbackNotice}
          </p>
        )}

        {compactExpanded && displayItems.length > 0 && (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80 border-t border-slate-200 dark:border-slate-800">
            {displayItems.map((item) => {
              const isAdded = Boolean(scheduledMap[item.id]);
              return (
                <div
                  key={item.id}
                  className="py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-baseline gap-2 text-xs">
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400 shrink-0">
                        {getSubjectShortLabel(item.subjectId)}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.chapterName}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        · {item.retentionStrength}% recall
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'forgot')}
                      className="min-h-[30px] px-2 py-1 rounded-md border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-[11px] font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer whitespace-nowrap"
                      title="Could not recall — reset to 1-day interval"
                    >
                      Forgot
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'good')}
                      className="min-h-[30px] px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer whitespace-nowrap"
                      title="Recalled cleanly — advance to next spaced interval"
                    >
                      Recalled
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePushToToday(item)}
                      className={`min-h-[30px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isAdded
                          ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-amber-300'
                      }`}
                    >
                      {isAdded ? 'Added to Today' : '+ Today (30m)'}
                    </button>
                    {onStartStudyFocus && (
                      <button
                        type="button"
                        onClick={() => onStartStudyFocus(item.subjectId, item.chapterName, 30)}
                        className="min-h-[30px] px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="h-3 w-3 shrink-0" />
                        <span>Focus</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Full Hub Variant (Mounted on Dashboard)
  return (
    <section
      aria-label="Closed-Loop Weak-Area and Spaced-Retention Engine"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 p-5 sm:p-6 space-y-5 text-left text-slate-900 dark:text-slate-100"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Closed-Loop Memory Engine</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">1d · 3d · 7d · 14d · 30d</span>
          </div>
          <h2 className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Weak-Area &amp; Spaced-Retention Queue</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Captures missed MCQs, low-confidence flashcards, and fading chapters — rate your recall or push directly to Today's Study Room.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setShowPinForm((p) => !p)}
            className="min-h-[38px] px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Pin Chapter</span>
          </button>
          {onOpenDailyPlanner && (
            <button
              type="button"
              onClick={onOpenDailyPlanner}
              className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Daily Planner
            </button>
          )}
        </div>
      </div>

      {/* Optional Manual Chapter Pin Form */}
      {showPinForm && (
        <form
          onSubmit={handleManualPin}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col md:flex-row items-stretch md:items-end gap-3"
        >
          <div className="space-y-1 md:w-44">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Subject
            </label>
            <select
              value={pinSubject}
              onChange={(e) => {
                setPinSubject(e.target.value as SubjectId);
                setPinChapter('');
              }}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {subjectIds.map((sub) => (
                <option key={sub} value={sub}>
                  {getSubjectShortLabel(sub)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 flex-1 min-w-0">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Tough Chapter or Topic
            </label>
            {chaptersForPinSubject.length > 0 ? (
              <select
                value={pinChapter || chaptersForPinSubject[0]}
                onChange={(e) => setPinChapter(e.target.value)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              >
                {chaptersForPinSubject.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={pinChapter}
                onChange={(e) => setPinChapter(e.target.value)}
                placeholder="Enter chapter or provision name..."
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              />
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="min-h-[38px] px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Add to Queue
            </button>
            <button
              type="button"
              onClick={() => setShowPinForm(false)}
              className="min-h-[38px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* 4-Column Tabular Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
            Due for Recall Today
          </span>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
            {queue.dueTodayCount}
          </p>
          <span className="text-[11px] font-mono tabular-nums text-amber-700 dark:text-amber-400">
            {queue.overdueCount > 0 ? `${queue.overdueCount} overdue` : 'No overdue backlog'}
          </span>
        </div>

        <div className="space-y-0.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
            Critical Weak Chapters
          </span>
          <p className="text-2xl font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
            {queue.criticalCount}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Priority remediation
          </span>
        </div>

        <div className="space-y-0.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
            Unresolved Mistake Vault
          </span>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
            {queue.unresolvedMistakesTotal}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Missed MCQs queued
          </span>
        </div>

        <div className="space-y-0.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
            Exam-Ready (Box 3–4)
          </span>
          <p className="text-2xl font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
            {queue.examReadyCount}
          </p>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            of {queue.totalTrackedCount} tracked chapters
          </span>
        </div>
      </div>

      {/* Filter Bar + Feedback Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-full self-start">
          {(
            [
              { id: 'due', label: `Due Today (${queue.dueTodayCount})` },
              { id: 'weak', label: `Weak Areas (${queue.criticalCount})` },
              {
                id: 'decay',
                label: `Memory Decay (${
                  queue.items.filter((i) => i.isVirtualDecay || i.sources.includes('revision_decay'))
                    .length
                })`,
              },
              { id: 'all', label: `All (${queue.totalTrackedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {feedbackNotice && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {feedbackNotice}
          </p>
        )}
      </div>

      {/* Queue Rows */}
      {filteredItems.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4 space-y-2">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {filter === 'due'
              ? 'All spaced recalls are up to date'
              : 'No chapters flagged in this filter yet'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Practice MCQs, rate flashcards, or pin a challenging chapter above. Missed concepts and chapters aging past 7 days will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
          {filteredItems.slice(0, 10).map((item) => {
            const isAdded = Boolean(scheduledMap[item.id]);
            const dueText =
              item.daysUntilDue < 0
                ? `Overdue ${Math.abs(item.daysUntilDue)}d`
                : item.daysUntilDue === 0
                ? 'Due Today'
                : `In ${item.daysUntilDue}d (${item.nextReviewDate.slice(5)})`;

            const dueClass =
              item.severity === 'critical'
                ? 'text-rose-600 dark:text-rose-400'
                : item.isDue
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400';

            return (
              <div
                key={item.id}
                className="py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5"
              >
                {/* Left: Subject, Chapter, Diagnostics & Retention Strength Bar */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs">
                    {item.severity === 'critical' && (
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                    )}
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {getSubjectShortLabel(item.subjectId)}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      /
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {item.chapterName}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {BOX_LABELS[item.box]}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className={`font-mono tabular-nums text-[11px] font-semibold ${dueClass}`}>
                      {dueText}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.reason}
                  </p>

                  <div className="flex items-center gap-2.5 max-w-xs">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.retentionStrength >= 75
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : item.retentionStrength >= 45
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${item.retentionStrength}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                      {item.retentionStrength}% strength
                    </span>
                  </div>
                </div>

                {/* Right: Active Recall Check-In + Closed-Loop Execution Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 max-w-full"
                    role="group"
                    aria-label={`Rate recall for ${item.chapterName}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'forgot')}
                      className="min-h-[36px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-md text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
                      title="Forgot — repeat tomorrow (1d)"
                    >
                      <RotateCcw className="h-3 w-3 shrink-0" />
                      <span>Forgot</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'hard')}
                      className="min-h-[36px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-md text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors cursor-pointer whitespace-nowrap"
                      title="Hard recall — repeat in 2 days"
                    >
                      Hard
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'good')}
                      className="min-h-[36px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-md text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer whitespace-nowrap"
                      title="Good recall — advance to next spaced box"
                    >
                      Good
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecall(item, 'mastered')}
                      className="min-h-[36px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-md text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/60 transition-colors cursor-pointer whitespace-nowrap"
                      title="Mastered — push out 30 days"
                    >
                      Mastered
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePushToToday(item)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isAdded
                        ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950'
                    }`}
                  >
                    {isAdded ? 'Scheduled Today' : '+ Today (30m)'}
                  </button>

                  {onStartStudyFocus && (
                    <button
                      type="button"
                      onClick={() => onStartStudyFocus(item.subjectId, item.chapterName, 30)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      title="Launch Study Room Timer directly for this chapter"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>Study Now</span>
                    </button>
                  )}

                  {onOpenPracticeSubject && item.unresolvedMistakes > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenPracticeSubject(item.subjectId)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      title="Open Practice Arena to resolve missed MCQs"
                    >
                      <Target className="h-3.5 w-3.5 shrink-0" />
                      <span>Drill MCQs</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default SpacedRetentionHub;
