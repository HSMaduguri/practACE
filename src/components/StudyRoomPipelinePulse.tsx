/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Study Room Pipeline Pulse Panel
 *
 * Sits beside the live embedded 24-Hour Execution Clock inside the Study Room
 * workbench, reconciling Checkpoints -> Daily Targets -> 24-Hour Clock ->
 * Actual Focus Logs through the single canonical studyPipelineStore.
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Brain,
  Calendar,
  CheckCircle2,
  Flag,
  GitCompare,
  ListTodo,
  Play,
  Plus,
} from 'lucide-react';
import { FocusSession, SubjectId } from '../types';
import { CALevel } from '../data/curriculumLevels';
import { getActiveGroupSubjectIds, useCoursePreference } from '../utils/levelStorage';
import {
  SPACED_RETENTION_UPDATED_EVENT,
  computeSpacedRetentionQueue,
  scheduleSpacedRecallTarget,
} from '../utils/spacedRetentionEngine';
import { STUDY_PIPELINE_EVENT, useStudyPipelineSnapshot } from '../utils/studyPipelineStore';
import { formatMinutes } from '../utils/timeFormat';

interface StudyRoomPipelinePulseProps {
  caLevel: CALevel;
  selectedDate: string;
  focusSessions: FocusSession[];
  dailyGoalMinutes: number;
  onOpenDailyPlanner?: (dateStr: string) => void;
  onOpenWeeklyReport?: () => void;
  onOpenRevisionReport?: () => void;
  onOpenCompare24hModal?: () => void;
  onStartRecallFocus?: (subjectId: SubjectId, chapterName: string, durationMinutes?: number) => void;
}

const computeDaysRemaining = (targetDateStr: string, fromDateStr: string): number => {
  const [ty, tm, td] = targetDateStr.split('-').map(Number);
  const [fy, fm, fd] = fromDateStr.split('-').map(Number);
  const target = new Date(ty, (tm || 1) - 1, td || 1, 12, 0, 0).getTime();
  const from = new Date(fy, (fm || 1) - 1, fd || 1, 12, 0, 0).getTime();
  return Math.round((target - from) / (1000 * 60 * 60 * 24));
};

const StudyRoomPipelinePulse: React.FC<StudyRoomPipelinePulseProps> = ({
  caLevel,
  selectedDate,
  focusSessions,
  dailyGoalMinutes,
  onOpenDailyPlanner,
  onOpenWeeklyReport,
  onOpenRevisionReport,
  onOpenCompare24hModal,
  onStartRecallFocus,
}) => {
  const coursePreference = useCoursePreference(caLevel);
  const activeSubjectIds = useMemo(
    () => getActiveGroupSubjectIds(caLevel, coursePreference),
    [caLevel, coursePreference]
  );
  const [retentionTick, setRetentionTick] = useState<number>(0);
  const [scheduledTopKey, setScheduledTopKey] = useState<string | null>(null);

  useEffect(() => {
    const bump = () => setRetentionTick((t) => t + 1);
    window.addEventListener(SPACED_RETENTION_UPDATED_EVENT, bump);
    window.addEventListener(STUDY_PIPELINE_EVENT, bump);
    window.addEventListener('practca_weak_areas_updated', bump);
    window.addEventListener('practca_revision_updated', bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(SPACED_RETENTION_UPDATED_EVENT, bump);
      window.removeEventListener(STUDY_PIPELINE_EVENT, bump);
      window.removeEventListener('practca_weak_areas_updated', bump);
      window.removeEventListener('practca_revision_updated', bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  const retentionSummary = useMemo(
    () => computeSpacedRetentionQueue(activeSubjectIds, caLevel, selectedDate),
    [activeSubjectIds, caLevel, selectedDate, retentionTick]
  );
  const topDueRecall = retentionSummary.items.find((item) => item.isDue) || retentionSummary.items[0] || null;

  const snapshot = useStudyPipelineSnapshot(
    caLevel,
    focusSessions,
    dailyGoalMinutes,
    selectedDate
  );

  const { today, weeklyReport, checkpointsSummary } = snapshot;

  const totalTargets = today.tasksToday.length;
  const targetPct =
    totalTargets > 0 ? Math.round((today.completedTasksToday / totalTargets) * 100) : 0;
  const clockCoveragePct =
    today.plannedClockMinutes > 0
      ? Math.min(100, Math.round((today.actualStudyMinutes / today.plannedClockMinutes) * 100))
      : 0;

  const upcoming = checkpointsSummary.upcomingCheckpoint;
  const daysToUpcoming = upcoming
    ? computeDaysRemaining(upcoming.targetDate, selectedDate)
    : null;

  const paceLabel =
    weeklyReport.paceStatus === 'ahead'
      ? 'Ahead of Goal'
      : weeklyReport.paceStatus === 'on_track'
      ? 'On Track'
      : 'Needs Push';

  const paceColor =
    weeklyReport.paceStatus === 'ahead'
      ? 'text-emerald-700 dark:text-emerald-400'
      : weeklyReport.paceStatus === 'on_track'
      ? 'text-sky-700 dark:text-sky-400'
      : 'text-amber-700 dark:text-amber-400';

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c0f1c] p-5 sm:p-6 flex flex-col justify-between gap-5 h-full text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white tracking-tight">
              Unified Execution Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              {selectedDate} · Single pipeline view
            </p>
          </div>
          {onOpenCompare24hModal && (
            <button
              type="button"
              onClick={onOpenCompare24hModal}
              className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              title="Compare Planned 24-Hour Clock vs Actual Balance Clock side by side"
            >
              <GitCompare className="h-3.5 w-3.5 shrink-0" />
              <span>Compare 24h</span>
            </button>
          )}
        </div>

        {/* 1. Today's Plan vs Actual Reconciliation */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Actual Study vs Daily Goal
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {formatMinutes(today.actualStudyMinutes)} / {formatMinutes(today.dailyGoalMinutes)} ({today.goalCompletionPct}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${today.goalCompletionPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                24-Hour Clock Planned Blocks
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {today.plannedClockMinutes > 0
                  ? `${formatMinutes(today.plannedClockMinutes)} · ${clockCoveragePct}% logged`
                  : 'No blocks slotted yet'}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 dark:bg-cyan-400 rounded-full transition-all duration-300"
                style={{ width: `${today.plannedClockMinutes > 0 ? clockCoveragePct : 0}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Daily Targets Completed
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {today.completedTasksToday}/{totalTargets} ({targetPct}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 dark:bg-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${targetPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Key Execution Figures (Clean Divider Grid, No Nested Cards) */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              7-Day Rolling Study
            </span>
            <p className="text-base font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {(weeklyReport.totalStudyMinutes / 60).toFixed(1)}h
            </p>
            <p className={`text-[11px] font-medium ${paceColor}`}>
              {paceLabel} · {weeklyReport.daysMetGoal}/7 days met
            </p>
          </div>

          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              Today Queue &amp; Backlog
            </span>
            <p className="text-base font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {today.pendingTasksToday} pending
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {today.overdueTasksCount > 0
                ? `${today.overdueTasksCount} overdue carry-over`
                : 'Zero overdue carry-overs'}
            </p>
          </div>
        </div>

        {/* 3. Next Milestone Checkpoint Anchor */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <Flag className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Next Checkpoint</span>
            </span>
            <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
              {checkpointsSummary.completedCheckpoints}/{checkpointsSummary.totalCheckpoints} done
            </span>
          </div>
          {upcoming ? (
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                {upcoming.customTitle || upcoming.subjectId}
                {upcoming.revisionCycle ? ` · ${upcoming.revisionCycle}` : ''}
              </span>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400 font-semibold shrink-0">
                {daysToUpcoming === 0
                  ? 'Due today'
                  : daysToUpcoming && daysToUpcoming > 0
                  ? `In ${daysToUpcoming}d (${upcoming.targetDate.slice(5)})`
                  : upcoming.targetDate}
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set milestone checkpoints in Study Planner to anchor your daily execution pace.
            </p>
          )}
        </div>

        {/* 3b. Spaced Recall Queue Pulse */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <Brain className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Spaced Recalls Due</span>
            </span>
            <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
              {retentionSummary.dueTodayCount} due · {retentionSummary.criticalCount} critical
            </span>
          </div>
          {topDueRecall ? (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400 mr-1.5">
                    {topDueRecall.subjectId}
                  </span>
                  {topDueRecall.chapterName}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                  {topDueRecall.reason}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    scheduleSpacedRecallTarget({
                      subjectId: topDueRecall.subjectId,
                      chapterName: topDueRecall.chapterName,
                      reason: topDueRecall.reason,
                      durationMinutes: 30,
                      dateStr: selectedDate,
                      level: caLevel,
                    });
                    setScheduledTopKey(topDueRecall.id);
                  }}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                  title="Schedule 30m Spaced Recall into Today's Daily Planner"
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span>{scheduledTopKey === topDueRecall.id ? 'Queued' : '30m'}</span>
                </button>
                {onStartRecallFocus && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartRecallFocus(topDueRecall.subjectId, topDueRecall.chapterName, 30)
                    }
                    className="min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                    title="Start 30m Spaced Recall session immediately"
                  >
                    <Play className="h-3 w-3 shrink-0" />
                    <span>Recall</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All spaced-retention recalls are up to date for today.
            </p>
          )}
        </div>
      </div>

      {/* 4. Direct Workflow Links (Plan <-> Study Room <-> Review) */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
        {onOpenDailyPlanner && (
          <button
            type="button"
            onClick={() => onOpenDailyPlanner(selectedDate)}
            className="min-h-[36px] flex-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
          >
            <ListTodo className="h-3.5 w-3.5 shrink-0" />
            <span>Daily Planner</span>
          </button>
        )}
        {onOpenWeeklyReport && (
          <button
            type="button"
            onClick={onOpenWeeklyReport}
            className="min-h-[36px] flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>Weekly Report</span>
          </button>
        )}
        {onOpenRevisionReport && (
          <button
            type="button"
            onClick={onOpenRevisionReport}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1"
            title="Open Revision Report"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Revision</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
};

export default StudyRoomPipelinePulse;
