/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Strictly Read-Only Weekly Report
 *
 * Designed as a clean, printable weekly execution audit fed by the canonical
 * studyPipelineStore (Checkpoints -> Daily Targets -> 24-Hour Clock -> Actuals).
 * Intentionally contains zero inline editors, delete buttons, or task mutation
 * controls so students can review weekly consistency without clutter.
 */

import React, { useMemo } from 'react';
import { Printer, ArrowUpRight, CheckCircle2, Clock, Flag } from 'lucide-react';
import { FocusSession, getSubjectShortLabel } from '../types';
import { CALevel } from '../data/curriculumLevels';
import {
  computeCheckpointSummarySnapshot,
  computeWeeklyReportSnapshot,
  readCanonicalClockSlots,
  WeeklyReportSnapshot,
} from '../utils/studyPipelineStore';
import { formatMinutes } from '../utils/timeFormat';

export interface WeeklyDayTaskItem {
  id: string;
  title: string;
  cleanTitle?: string;
  subjectCode: string;
  status?: string;
  completed?: boolean;
  relevance?: 'General' | 'Revision' | 'Final Revision';
  priority?: string;
  chapterName?: string;
  targetDurationMinutes?: number;
}

export interface WeeklyReportDayInput {
  dateStr: string;
  dayName: string;
  monthLabel: string;
  dayNum: number;
  isToday: boolean;
  isSelected: boolean;
  tasks: WeeklyDayTaskItem[];
  totalCount: number;
  completedCount: number;
  activeCount: number;
  unachievedCount: number;
  completionPercent: number;
}

interface WeeklyReadOnlyReportProps {
  caLevel: CALevel;
  weekDays: WeeklyReportDayInput[];
  weekRangeLabel: string;
  focusSessions: FocusSession[];
  dailyGoalMinutes: number;
  getTaskVisualStatus?: (task: any) => 'completed' | 'partially_done' | 'skipped' | 'pending';
  onInspectDayInDailyPlanner?: (dateStr: string) => void;
  onOpenStudyRoom?: () => void;
  onOpenRevisionReport?: () => void;
}

const formatHoursCompact = (minutes: number): string => {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0.0h';
  return `${(minutes / 60).toFixed(1)}h`;
};

const WeeklyReadOnlyReport: React.FC<WeeklyReadOnlyReportProps> = ({
  caLevel,
  weekDays,
  weekRangeLabel,
  focusSessions,
  dailyGoalMinutes,
  getTaskVisualStatus,
  onInspectDayInDailyPlanner,
  onOpenStudyRoom,
  onOpenRevisionReport,
}) => {
  const anchorDateStr =
    weekDays.length > 0 ? weekDays[weekDays.length - 1].dateStr : undefined;

  const pipelineWeekly: WeeklyReportSnapshot = useMemo(
    () =>
      computeWeeklyReportSnapshot(
        caLevel,
        focusSessions || [],
        dailyGoalMinutes || 360,
        anchorDateStr
      ),
    [caLevel, focusSessions, dailyGoalMinutes, anchorDateStr]
  );

  const checkpointSummary = useMemo(
    () => computeCheckpointSummarySnapshot(caLevel),
    [caLevel]
  );

  const pipelineByDate = useMemo(() => {
    const map = new Map<string, WeeklyReportSnapshot['days'][number]>();
    pipelineWeekly.days.forEach((d) => map.set(d.dateStr, d));
    return map;
  }, [pipelineWeekly.days]);

  const enrichedDays = useMemo(() => {
    return weekDays.map((day) => {
      const pRow = pipelineByDate.get(day.dateStr);
      const clockSlots = readCanonicalClockSlots(day.dateStr, caLevel);
      const plannedClockMins =
        pRow?.plannedClockMinutes ??
        clockSlots
          .filter((s) => s.type !== 'break' && s.type !== 'routine' && s.type !== 'sleep')
          .reduce((acc, s) => acc + s.durationMins, 0);
      const actualStudyMins = pRow?.actualStudyMinutes ?? 0;
      const goalMins = pRow?.goalMinutes ?? dailyGoalMinutes ?? 360;
      const goalMet = goalMins > 0 && actualStudyMins >= goalMins;

      return {
        ...day,
        plannedClockMins,
        actualStudyMins,
        goalMins,
        goalMet,
        slotCount: clockSlots.filter(
          (s) => s.type !== 'break' && s.type !== 'routine' && s.type !== 'sleep'
        ).length,
      };
    });
  }, [weekDays, pipelineByDate, caLevel, dailyGoalMinutes]);

  const weekTotals = useMemo(() => {
    const totalTasks = enrichedDays.reduce((s, d) => s + d.totalCount, 0);
    const completedTasks = enrichedDays.reduce((s, d) => s + d.completedCount, 0);
    const missedTasks = enrichedDays.reduce((s, d) => s + d.unachievedCount, 0);
    const totalPlannedMins = enrichedDays.reduce((s, d) => s + d.plannedClockMins, 0);
    const totalActualMins = enrichedDays.reduce((s, d) => s + d.actualStudyMins, 0);
    const totalGoalMins = enrichedDays.reduce((s, d) => s + d.goalMins, 0);
    const daysMetGoal = enrichedDays.filter((d) => d.goalMet).length;

    const goalPct =
      totalGoalMins > 0 ? Math.min(100, Math.round((totalActualMins / totalGoalMins) * 100)) : 0;
    const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const planAdherencePct =
      totalPlannedMins > 0
        ? Math.min(100, Math.round((totalActualMins / totalPlannedMins) * 100))
        : 0;

    const paceLabel =
      goalPct >= 95 ? 'Ahead of Pace' : goalPct >= 70 ? 'On Track' : 'Needs Push';
    const paceTone =
      goalPct >= 95
        ? 'text-emerald-700 dark:text-emerald-400'
        : goalPct >= 70
        ? 'text-sky-700 dark:text-sky-400'
        : 'text-amber-700 dark:text-amber-400';

    return {
      totalTasks,
      completedTasks,
      missedTasks,
      totalPlannedMins,
      totalActualMins,
      totalGoalMins,
      daysMetGoal,
      goalPct,
      taskPct,
      planAdherencePct,
      paceLabel,
      paceTone,
    };
  }, [enrichedDays]);

  return (
    <section
      aria-label="Read-Only Weekly Study Report"
      className="space-y-6 text-slate-900 dark:text-slate-100"
    >
      {/* 1. Static Report Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Read-Only Audit</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{weekRangeLabel || 'Monday – Sunday'}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${weekTotals.paceTone}`}>
                {weekTotals.paceLabel}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Weekly Execution Report
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Static summary reconciling your Daily Planner targets, 24-Hour Clock allocations, and actual Study Room logs.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap print:hidden">
            {onOpenStudyRoom && (
              <button
                type="button"
                onClick={onOpenStudyRoom}
                className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Study Room</span>
              </button>
            )}
            {onOpenRevisionReport && (
              <button
                type="button"
                onClick={onOpenRevisionReport}
                className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <span>Revision Report</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Printer className="h-3.5 w-3.5 shrink-0" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* 2. 4-Column Tabular KPI Summary Strip */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Logged Study vs Goal
            </span>
            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {formatHoursCompact(weekTotals.totalActualMins)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                / {formatHoursCompact(weekTotals.totalGoalMins)} ({weekTotals.goalPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
                style={{ width: `${weekTotals.goalPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              24h Clock Planned vs Actual
            </span>
            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {formatHoursCompact(weekTotals.totalPlannedMins)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {weekTotals.totalPlannedMins > 0
                  ? `${weekTotals.planAdherencePct}% executed`
                  : 'No slots plotted'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Avg {formatMinutes(Math.round(weekTotals.totalActualMins / 7))}/day actual
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Weekly Targets Achieved
            </span>
            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {weekTotals.completedTasks}/{weekTotals.totalTasks}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({weekTotals.taskPct}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {weekTotals.missedTasks > 0
                ? `${weekTotals.missedTasks} missed · ${Math.max(0, weekTotals.totalTasks - weekTotals.completedTasks - weekTotals.missedTasks)} pending`
                : 'Zero missed targets this week'}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Goal Consistency &amp; Checkpoints
            </span>
            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {weekTotals.daysMetGoal}/7
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">days met goal</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {checkpointSummary.upcomingCheckpoint
                ? `Next checkpoint: ${checkpointSummary.upcomingCheckpoint.customTitle || checkpointSummary.upcomingCheckpoint.subjectId} (${checkpointSummary.upcomingCheckpoint.targetDate})`
                : `${checkpointSummary.completedCheckpoints}/${checkpointSummary.totalCheckpoints} checkpoints completed`}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Monday–Sunday Reconciliation Matrix (Strict Tabular Table) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Day-by-Day Plan vs Actual Ledger
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Mon – Sun · View Only
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/50">
                <th className="py-2.5 px-4">Day &amp; Date</th>
                <th className="py-2.5 px-4 text-right">24h Clock Plan</th>
                <th className="py-2.5 px-4 text-right">Actual Logged</th>
                <th className="py-2.5 px-4 text-right">Daily Goal</th>
                <th className="py-2.5 px-4 text-right">Targets Done</th>
                <th className="py-2.5 px-4">Status</th>
                {onInspectDayInDailyPlanner && (
                  <th className="py-2.5 px-4 text-right print:hidden">Daily Planner</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-xs">
              {enrichedDays.map((day) => {
                const statusLabel = day.goalMet
                  ? 'Goal Met'
                  : day.actualStudyMins > 0
                  ? 'In Progress'
                  : day.totalCount > 0
                  ? 'Planned'
                  : 'Rest / Unplanned';
                const statusClass = day.goalMet
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : day.actualStudyMins > 0
                  ? 'text-sky-700 dark:text-sky-400 font-medium'
                  : 'text-slate-500 dark:text-slate-400';

                return (
                  <tr
                    key={`ledger_${day.dateStr}`}
                    className={
                      day.isToday
                        ? 'bg-sky-50/60 dark:bg-sky-950/20'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors'
                    }
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {day.dayName}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {day.monthLabel} {day.dayNum}
                        </span>
                        {day.isToday && (
                          <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                            · Today
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {day.plannedClockMins > 0 ? formatMinutes(day.plannedClockMins) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {day.actualStudyMins > 0 ? formatMinutes(day.actualStudyMins) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {formatMinutes(day.goalMins)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {day.totalCount > 0
                        ? `${day.completedCount}/${day.totalCount} (${day.completionPercent}%)`
                        : '—'}
                    </td>
                    <td className={`py-3 px-4 whitespace-nowrap ${statusClass}`}>
                      {statusLabel}
                    </td>
                    {onInspectDayInDailyPlanner && (
                      <td className="py-3 px-4 text-right whitespace-nowrap print:hidden">
                        <button
                          type="button"
                          onClick={() => onInspectDayInDailyPlanner(day.dateStr)}
                          className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>Edit in Daily</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Two-Column Split: Subject Time Allocation + Day-Wise Read-Only Target Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Subject Distribution for the Week */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Subject Hours Logged
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {formatHoursCompact(pipelineWeekly.totalStudyMinutes)} total
            </span>
          </div>

          {pipelineWeekly.subjectMinutes.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No study sessions logged in this 7-day window yet. Start a session in the Study Room to populate subject hours automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {pipelineWeekly.subjectMinutes.map((sub) => (
                <div key={`wk_sub_${sub.subjectId}`} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {getSubjectShortLabel(sub.subjectId)}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                      {formatMinutes(sub.minutes)} · {sub.sharePct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-900 dark:bg-amber-400 rounded-full"
                      style={{ width: `${Math.max(4, sub.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Checkpoint Context Footer */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <Flag className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Active Checkpoints</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              {checkpointSummary.completedCheckpoints} completed · {checkpointSummary.activeCheckpoints} upcoming
              {checkpointSummary.overdueCheckpoints > 0
                ? ` · ${checkpointSummary.overdueCheckpoints} overdue`
                : ''}
            </p>
          </div>
        </div>

        {/* Right: Read-Only Daily Targets Log (Mon – Sun) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Weekly Target Checklist Snapshot
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Edit individual targets in Daily Planner
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {enrichedDays.map((day) => (
              <div key={`ro_day_${day.dateStr}`} className="px-5 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {day.dayName}, {day.monthLabel} {day.dayNum}
                    </span>
                    {day.isToday && (
                      <span className="text-sky-700 dark:text-sky-400 font-semibold">· Today</span>
                    )}
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {day.totalCount > 0
                      ? `${day.completedCount}/${day.totalCount} achieved`
                      : 'No targets'}
                  </span>
                </div>

                {day.tasks.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    No targets scheduled for this day.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {day.tasks.map((task, idx) => {
                      const vis = getTaskVisualStatus
                        ? getTaskVisualStatus(task)
                        : task.status === 'completed' || task.completed
                        ? 'completed'
                        : task.status === 'unachieved'
                        ? 'skipped'
                        : 'pending';
                      const isDone = vis === 'completed';
                      const isPartial = vis === 'partially_done';
                      const isMissed = vis === 'skipped';

                      const stateText = isDone
                        ? 'Achieved'
                        : isPartial
                        ? 'Partly Done'
                        : isMissed
                        ? 'Missed'
                        : 'Pending';
                      const stateColor = isDone
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : isPartial
                        ? 'text-amber-700 dark:text-amber-400'
                        : isMissed
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-500 dark:text-slate-400';

                      return (
                        <li
                          key={`ro_task_${task.id || idx}_${day.dateStr}`}
                          className="flex items-baseline justify-between gap-3 text-xs py-1"
                        >
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="font-mono font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                              {getSubjectShortLabel(task.subjectCode)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              /
                            </span>
                            <span
                              className={`truncate ${
                                isDone
                                  ? 'text-slate-500 dark:text-slate-400 line-through'
                                  : 'text-slate-800 dark:text-slate-200 font-medium'
                              }`}
                            >
                              {task.cleanTitle || task.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                            {task.targetDurationMinutes && task.targetDurationMinutes > 0 && (
                              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                {formatMinutes(task.targetDurationMinutes)}
                              </span>
                            )}
                            <span className={`text-[11px] font-semibold ${stateColor}`}>
                              {isDone ? (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                                  {stateText}
                                </span>
                              ) : (
                                stateText
                              )}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WeeklyReadOnlyReport;
