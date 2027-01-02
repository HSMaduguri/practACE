/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  SubjectId,
  FINAL_SUBJECT_IDS,
  INTERMEDIATE_SUBJECT_IDS,
  FOUNDATION_SUBJECT_IDS,
  CMA_FOUNDATION_SUBJECT_IDS,
  CMA_INTERMEDIATE_SUBJECT_IDS,
  CMA_FINAL_CORE_SUBJECT_IDS,
  CMA_FINAL_SUBJECT_IDS,
} from '../types';
import {
  CALevel,
  CALevelSubjectSpec,
  CMAFinalElective,
  CMAFinalElectiveSpec,
  CMA_FINAL_ELECTIVES,
  CMA_FINAL_ELECTIVE_STORAGE_KEY,
  CA_CURRICULUM_LEVELS,
  getSelectedCALevel,
  getActiveCALevel,
  setSelectedCALevel,
  getLevelForSubject,
  getSubjectLevel,
  getLevelConfig,
  getLevelSubjects,
  useCALevel,
  LEVEL_STORAGE_KEY,
  isValidCALevelValue,
  isFoundationLevel,
  isIntermediateLevel,
  isFinalLevel,
  getCourseFromCALevel,
  getBaseStageFromCALevel,
  resolveCALevel,
  ALL_CA_LEVELS,
  COURSE_LEVEL_CONFIRMED_KEY,
  hasExplicitCourseLevelSelection,
  setCourseLevelConfirmed,
  clearCourseLevelSelection,
  useHasCourseLevelSelected,
  isValidCMAFinalElective,
  normalizeCMAFinalElective,
  getSelectedCMAFinalElective,
  setSelectedCMAFinalElective,
  getCMAFinalElectiveSpec,
  getSelectedCMAFinalPaper20SubjectId,
  getElectiveForCMAFinalSubjectId,
  isSubjectAllowedForCMAFinalElective,
  getGroupDisplayName,
  useCMAFinalElective,
} from '../data/curriculumLevels';

export type { CALevel, CALevelSubjectSpec, CMAFinalElective, CMAFinalElectiveSpec };
export {
  CA_CURRICULUM_LEVELS,
  CMA_FINAL_ELECTIVES,
  CMA_FINAL_ELECTIVE_STORAGE_KEY,
  getSelectedCALevel,
  getActiveCALevel,
  setSelectedCALevel,
  getLevelForSubject,
  getSubjectLevel,
  getLevelConfig,
  getLevelSubjects,
  useCALevel,
  LEVEL_STORAGE_KEY,
  isValidCALevelValue,
  isFoundationLevel,
  isIntermediateLevel,
  isFinalLevel,
  getCourseFromCALevel,
  getBaseStageFromCALevel,
  resolveCALevel,
  ALL_CA_LEVELS,
  COURSE_LEVEL_CONFIRMED_KEY,
  hasExplicitCourseLevelSelection,
  setCourseLevelConfirmed,
  clearCourseLevelSelection,
  useHasCourseLevelSelected,
  isValidCMAFinalElective,
  normalizeCMAFinalElective,
  getSelectedCMAFinalElective,
  setSelectedCMAFinalElective,
  getCMAFinalElectiveSpec,
  getSelectedCMAFinalPaper20SubjectId,
  getElectiveForCMAFinalSubjectId,
  isSubjectAllowedForCMAFinalElective,
  getGroupDisplayName,
  useCMAFinalElective,
};

export function getAllLevelSubjectIds(
  level: CALevel = getSelectedCALevel(),
  includeAllElectives: boolean = false,
  electiveOverride?: CMAFinalElective
): SubjectId[] {
  if (level === 'foundation') return [...FOUNDATION_SUBJECT_IDS];
  if (level === 'intermediate') return [...INTERMEDIATE_SUBJECT_IDS];
  if (level === 'cma_foundation') return [...CMA_FOUNDATION_SUBJECT_IDS];
  if (level === 'cma_intermediate') return [...CMA_INTERMEDIATE_SUBJECT_IDS];
  if (level === 'cma_final') {
    if (includeAllElectives) return [...CMA_FINAL_SUBJECT_IDS];
    return [...CMA_FINAL_CORE_SUBJECT_IDS, getSelectedCMAFinalPaper20SubjectId(electiveOverride)];
  }
  return [...FINAL_SUBJECT_IDS];
}

/**
 * Returns SubjectIds belonging to the specified CA/CMA level, scoped to the active group preference
 * unless includeAllGroups is explicitly passed as true.
 */
export function getLevelSubjectIds(
  level: CALevel = getSelectedCALevel(),
  includeAllGroups: boolean = false,
  electiveOverride?: CMAFinalElective
): SubjectId[] {
  if (includeAllGroups) {
    return getAllLevelSubjectIds(level, false, electiveOverride);
  }
  return getActiveGroupSubjectIds(level, undefined, electiveOverride);
}

export function isSubjectInLevel(
  subjectId: string | undefined | null,
  level: CALevel = getSelectedCALevel(),
  includeAllGroups: boolean = false
): boolean {
  if (!subjectId) return false;
  return getLevelSubjectIds(level, includeAllGroups).includes(subjectId as SubjectId);
}

export function itemMatchesCALevel(item: any, level: CALevel = getSelectedCALevel()): boolean {
  if (!item) return false;
  if (isValidCALevelValue(item.caLevel)) {
    return item.caLevel === level;
  }
  const sub = item.subjectCode || item.subjectId;
  if (sub) {
    return getLevelForSubject(String(sub)) === level;
  }
  return level === 'final';
}

export function getDefaultSubjectForLevel(
  level: CALevel = getSelectedCALevel(),
  includeAllGroups: boolean = false
): SubjectId {
  const ids = getLevelSubjectIds(level, includeAllGroups);
  if (ids.length > 0) return ids[0];
  if (level === 'foundation') return 'Accounts';
  if (level === 'intermediate') return 'AdvAcc';
  if (level === 'cma_foundation') return 'CMAFoundLaw';
  if (level === 'cma_intermediate') return 'CMAInterLaw';
  if (level === 'cma_final') return 'CMAFinalLaw';
  return 'FR';
}

export interface GroupOptionItem {
  value: string;
  label: string;
  shortLabel: string;
}

export function getGroupOptionsForLevel(
  level: CALevel = getSelectedCALevel(),
  electiveOverride?: CMAFinalElective
): GroupOptionItem[] {
  if (level === 'foundation' || level === 'cma_foundation') {
    return [
      {
        value: 'All 4 Papers',
        label: 'Blocked — Unified (All 4 Papers)',
        shortLabel: 'All 4 Papers',
      },
    ];
  }
  if (level === 'cma_final') {
    const activeElective = electiveOverride ?? getSelectedCMAFinalElective();
    return [
      {
        value: 'Both Groups',
        label: `Both Groups (Group 3 & 4 · P13–P${activeElective})`,
        shortLabel: 'Group 3 & 4',
      },
      { value: 'Group 3 Only', label: 'Group 3 Only (P13–P16)', shortLabel: 'Group 3' },
      {
        value: 'Group 4 Only',
        label: `Group 4 Only (P17–P${activeElective})`,
        shortLabel: 'Group 4',
      },
    ];
  }
  if (level === 'cma_intermediate') {
    return [
      { value: 'Both Groups', label: 'Both Groups (Group 1 & 2)', shortLabel: 'Group 1 & 2' },
      { value: 'Group 1 Only', label: 'Group 1 Only (P5–P8)', shortLabel: 'Group 1' },
      { value: 'Group 2 Only', label: 'Group 2 Only (P9–P12)', shortLabel: 'Group 2' },
    ];
  }
  return [
    { value: 'Both Groups', label: 'Both Groups (Group 1 & 2)', shortLabel: 'Group 1 & 2' },
    { value: 'Group 1 Only', label: 'Group 1 Only (P1–P3)', shortLabel: 'Group 1' },
    { value: 'Group 2 Only', label: 'Group 2 Only (P4–P6)', shortLabel: 'Group 2' },
  ];
}

export function normalizeCoursePreferenceForLevel(
  pref: string | undefined | null,
  level: CALevel = getSelectedCALevel()
): string {
  if (level === 'foundation' || level === 'cma_foundation') {
    return 'All 4 Papers';
  }
  if (level === 'cma_final') {
    if (pref === 'Group 3 Only' || pref === 'Group 1 Only') return 'Group 3 Only';
    if (pref === 'Group 4 Only' || pref === 'Group 2 Only') return 'Group 4 Only';
    return 'Both Groups';
  }
  if (pref === 'Group 1 Only' || pref === 'Group 3 Only') return 'Group 1 Only';
  if (pref === 'Group 2 Only' || pref === 'Group 4 Only') return 'Group 2 Only';
  return 'Both Groups';
}

export function getShortGroupLabelForLevel(
  pref: string | undefined | null,
  level: CALevel = getSelectedCALevel()
): string {
  const normalized = normalizeCoursePreferenceForLevel(pref, level);
  const options = getGroupOptionsForLevel(level);
  const found = options.find((opt) => opt.value === normalized);
  return found ? found.shortLabel : normalized;
}

export function getSelectedCoursePreference(
  level: CALevel = getSelectedCALevel(),
  fallback?: string | null
): string {
  if (level === 'foundation' || level === 'cma_foundation') {
    return 'All 4 Papers';
  }
  try {
    const scoped = localStorage.getItem(getLevelScopedKey('practca_course_preference', level));
    if (scoped) {
      return normalizeCoursePreferenceForLevel(scoped, level);
    }
  } catch {}
  return normalizeCoursePreferenceForLevel(fallback, level);
}

export function setSelectedCoursePreference(
  pref: string | undefined | null,
  level: CALevel = getSelectedCALevel()
): string {
  const normalized = normalizeCoursePreferenceForLevel(pref, level);
  try {
    localStorage.setItem(getLevelScopedKey('practca_course_preference', level), normalized);
    window.dispatchEvent(
      new CustomEvent('practca_course_preference_updated', {
        detail: { level, coursePreference: normalized },
      })
    );
  } catch {}
  return normalized;
}

export function shouldShowGroup1ForPreference(
  pref?: string | null,
  level: CALevel = getSelectedCALevel()
): boolean {
  if (level === 'foundation' || level === 'cma_foundation') return true;
  const normalized = normalizeCoursePreferenceForLevel(
    pref ?? getSelectedCoursePreference(level),
    level
  );
  return normalized !== 'Group 2 Only' && normalized !== 'Group 4 Only';
}

export function shouldShowGroup2ForPreference(
  pref?: string | null,
  level: CALevel = getSelectedCALevel()
): boolean {
  if (level === 'foundation' || level === 'cma_foundation') return true;
  const normalized = normalizeCoursePreferenceForLevel(
    pref ?? getSelectedCoursePreference(level),
    level
  );
  return normalized !== 'Group 1 Only' && normalized !== 'Group 3 Only';
}

export const readCoursePreference = getSelectedCoursePreference;

export function isGroupSelectedInPreference(
  subjectGroup: 'Group I' | 'Group II' | 'Unified' | 'All 4 Papers' | string,
  pref?: string | null,
  level: CALevel = getSelectedCALevel()
): boolean {
  if (
    subjectGroup === 'Unified' ||
    subjectGroup === 'All 4 Papers' ||
    level === 'foundation' ||
    level === 'cma_foundation'
  ) {
    return true;
  }
  if (subjectGroup === 'Group I') {
    return shouldShowGroup1ForPreference(pref, level);
  }
  if (subjectGroup === 'Group II') {
    return shouldShowGroup2ForPreference(pref, level);
  }
  return true;
}

export function getActiveGroupSubjectSpecs(
  level: CALevel = getSelectedCALevel(),
  pref?: string | null,
  electiveOverride?: CMAFinalElective
): CALevelSubjectSpec[] {
  const resolvedPref = pref ?? getSelectedCoursePreference(level);
  const resolvedElective = electiveOverride ?? getSelectedCMAFinalElective();
  const allSpecs = CA_CURRICULUM_LEVELS[level]?.subjects || CA_CURRICULUM_LEVELS.final.subjects;
  return allSpecs.filter(
    (sub) =>
      isSubjectAllowedForCMAFinalElective(sub, level, resolvedElective) &&
      isGroupSelectedInPreference(sub.group, resolvedPref, level)
  );
}

export function getActiveGroupSubjectIds(
  level: CALevel = getSelectedCALevel(),
  pref?: string | null,
  electiveOverride?: CMAFinalElective
): SubjectId[] {
  const specs = getActiveGroupSubjectSpecs(level, pref, electiveOverride);
  return specs.map((s) => s.code);
}

export function getDefaultSubjectForLevelAndGroup(
  level: CALevel = getSelectedCALevel(),
  pref?: string | null
): SubjectId {
  const activeIds = getActiveGroupSubjectIds(level, pref);
  return activeIds[0] || getDefaultSubjectForLevel(level, true);
}

export function isSubjectInActiveGroup(
  subjectId: string | undefined | null,
  level: CALevel = getSelectedCALevel(),
  pref?: string | null
): boolean {
  if (!subjectId) return false;
  return getActiveGroupSubjectIds(level, pref).includes(subjectId as SubjectId);
}

export function useCoursePreference(level?: CALevel): string {
  const activeLevel = useCALevel();
  const targetLevel = level ?? activeLevel;
  const [coursePreference, setCoursePreference] = useState<string>(() =>
    getSelectedCoursePreference(targetLevel)
  );

  useEffect(() => {
    const syncPref = () => {
      setCoursePreference(getSelectedCoursePreference(targetLevel));
    };
    syncPref();
    window.addEventListener('practca_course_preference_updated', syncPref);
    window.addEventListener('practca_level_changed', syncPref);
    window.addEventListener('practca_ca_level_changed', syncPref);
    window.addEventListener('storage', syncPref);
    return () => {
      window.removeEventListener('practca_course_preference_updated', syncPref);
      window.removeEventListener('practca_level_changed', syncPref);
      window.removeEventListener('practca_ca_level_changed', syncPref);
      window.removeEventListener('storage', syncPref);
    };
  }, [targetLevel]);

  return coursePreference;
}

export function getLevelStorageSuffix(level: CALevel = getSelectedCALevel()): string {
  return level === 'final' ? '' : `__${level}`;
}

export function getLevelScopedKey(baseKey: string, level: CALevel = getSelectedCALevel()): string {
  if (level === 'final') return baseKey;
  return `${baseKey}__${level}`;
}

export function getSubjectScopedLocalStorageKey(
  prefix: string,
  subjectId: SubjectId
): string {
  return `${prefix}${subjectId}`;
}

export function getRevisionSubjectStorageKey(
  subjectId: SubjectId,
  _level: CALevel = getSelectedCALevel()
): string {
  return `cavault_revision_planner_${subjectId}`;
}

export function getClockSlotsStorageKey(
  dateStr: string,
  level: CALevel = getSelectedCALevel()
): string {
  if (level === 'final') return `practca_clock_slots_${dateStr}`;
  return `practca_clock_slots_${dateStr}__${level}`;
}

export function isClockSlotsStorageKeyForLevel(
  key: string,
  level: CALevel = getSelectedCALevel()
): boolean {
  if (!key.startsWith('practca_clock_slots_')) return false;
  if (level === 'final') {
    return !key.includes('__');
  }
  return key.endsWith(`__${level}`);
}

export function extractDateFromClockSlotsKey(
  key: string,
  level: CALevel = getSelectedCALevel()
): string | null {
  if (!isClockSlotsStorageKeyForLevel(key, level)) return null;
  let datePart = key.replace('practca_clock_slots_', '');
  if (level !== 'final') {
    datePart = datePart.replace(new RegExp(`__${level}$`), '');
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : null;
}

export const parseClockSlotsDateFromKey = extractDateFromClockSlotsKey;

export function getLevelFirestoreDocId(
  baseDocId: string,
  level: CALevel = getSelectedCALevel()
): string {
  if (level === 'final') return baseDocId;
  return `${baseDocId}_${level}`;
}

export function getFirestoreRevisionDocId(
  subjectId: SubjectId,
  level: CALevel = getSelectedCALevel()
): string {
  return level === 'final' ? subjectId : `${subjectId}__${level}`;
}

export function getFirestoreRevisionLogsDocId(
  level: CALevel = getSelectedCALevel()
): string {
  return level === 'final' ? 'logs' : `logs__${level}`;
}

export function getFirestoreRoadmapDocId(
  level: CALevel = getSelectedCALevel()
): string {
  return getLevelFirestoreDocId('roadmap', level);
}

export function getFirestoreAutoStudyPlanDocId(
  level: CALevel = getSelectedCALevel()
): string {
  return getLevelFirestoreDocId('auto_study_plan_v1', level);
}

export function getFirestoreTasksCollectionName(
  level: CALevel = getSelectedCALevel()
): string {
  return level === 'final' ? 'tasks' : `tasks_${level}`;
}

export function getRevisionPlannerFirestoreDocId(
  subjectIdOrLevel: SubjectId | 'logs' | string,
  level: CALevel = getSelectedCALevel()
): string {
  if (subjectIdOrLevel === 'logs') {
    return level === 'final' ? 'logs' : `logs_${level}`;
  }
  if (isValidCALevelValue(subjectIdOrLevel)) {
    return subjectIdOrLevel === 'final' ? 'logs' : `logs_${subjectIdOrLevel}`;
  }
  return String(subjectIdOrLevel);
}

export function getFirestoreSubcollectionName(
  baseName:
    | 'focusSessions'
    | 'practiceAttempts'
    | 'bookmarkedSections'
    | 'bookmarkedQuestions'
    | 'flashcardRatings',
  level: CALevel = getSelectedCALevel()
): string {
  if (level === 'final') return baseName;
  return `${baseName}_${level}`;
}

export function getUserDocExamDateField(level: CALevel = getSelectedCALevel()): string {
  if (level === 'final') return 'examDate';
  return `examDate_${level}`;
}

export function getUserDocDailyGoalField(level: CALevel = getSelectedCALevel()): string {
  if (level === 'final') return 'dailyGoalMinutes';
  return `dailyGoalMinutes_${level}`;
}

export interface AttemptOptionItem {
  date: string;
  label: string;
  shortLabel: string;
  month: number;
  year: number;
}

export function getAllowedAttemptMonthsForLevel(level: CALevel = getSelectedCALevel()): number[] {
  if (level.startsWith('cma_')) {
    return [6, 12]; // ICMAI conducts CMA Foundation, Intermediate & Final exams in June and December
  }
  if (level === 'foundation' || level === 'intermediate') {
    return [1, 5, 9]; // ICAI conducts CA Foundation & Intermediate exams in Jan, May, and Sep
  }
  return [5, 11]; // CA Final attempts in May and Nov
}

const CA_CANDIDATE_ATTEMPTS: AttemptOptionItem[] = [
  { date: '2026-05-02', label: 'May 2026 Attempt', shortLabel: 'May 2026', month: 5, year: 2026 },
  { date: '2026-09-10', label: 'Sep 2026 Attempt', shortLabel: 'Sep 2026', month: 9, year: 2026 },
  { date: '2026-11-02', label: 'Nov 2026 Attempt', shortLabel: 'Nov 2026', month: 11, year: 2026 },
  { date: '2027-01-10', label: 'Jan 2027 Attempt', shortLabel: 'Jan 2027', month: 1, year: 2027 },
  { date: '2027-05-02', label: 'May 2027 Attempt', shortLabel: 'May 2027', month: 5, year: 2027 },
  { date: '2027-09-10', label: 'Sep 2027 Attempt', shortLabel: 'Sep 2027', month: 9, year: 2027 },
  { date: '2027-11-02', label: 'Nov 2027 Attempt', shortLabel: 'Nov 2027', month: 11, year: 2027 },
  { date: '2028-01-10', label: 'Jan 2028 Attempt', shortLabel: 'Jan 2028', month: 1, year: 2028 },
  { date: '2028-05-02', label: 'May 2028 Attempt', shortLabel: 'May 2028', month: 5, year: 2028 },
  { date: '2028-09-10', label: 'Sep 2028 Attempt', shortLabel: 'Sep 2028', month: 9, year: 2028 },
  { date: '2028-11-02', label: 'Nov 2028 Attempt', shortLabel: 'Nov 2028', month: 11, year: 2028 },
];

const CMA_CANDIDATE_ATTEMPTS: AttemptOptionItem[] = [
  { date: '2026-06-11', label: 'June 2026 Attempt', shortLabel: 'June 2026', month: 6, year: 2026 },
  { date: '2026-12-10', label: 'Dec 2026 Attempt', shortLabel: 'Dec 2026', month: 12, year: 2026 },
  { date: '2027-06-11', label: 'June 2027 Attempt', shortLabel: 'June 2027', month: 6, year: 2027 },
  { date: '2027-12-10', label: 'Dec 2027 Attempt', shortLabel: 'Dec 2027', month: 12, year: 2027 },
  { date: '2028-06-11', label: 'June 2028 Attempt', shortLabel: 'June 2028', month: 6, year: 2028 },
  { date: '2028-12-10', label: 'Dec 2028 Attempt', shortLabel: 'Dec 2028', month: 12, year: 2028 },
];

export function getAttemptsForLevel(
  level: CALevel = getSelectedCALevel(),
  customCurrentExamDate?: string
): AttemptOptionItem[] {
  const allowedMonths = new Set(getAllowedAttemptMonthsForLevel(level));
  const pool = level.startsWith('cma_') ? CMA_CANDIDATE_ATTEMPTS : CA_CANDIDATE_ATTEMPTS;
  const filtered = pool.filter((a) => allowedMonths.has(a.month));

  if (
    customCurrentExamDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(customCurrentExamDate) &&
    !filtered.some((a) => a.date === customCurrentExamDate)
  ) {
    const [yStr, mStr] = customCurrentExamDate.split('-');
    const yr = Number(yStr);
    const mn = Number(mStr);
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'June',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const mName = monthNames[(mn || 1) - 1] || 'Exam';
    return [
      {
        date: customCurrentExamDate,
        label: `${mName} ${yr} (${customCurrentExamDate})`,
        shortLabel: `${mName} ${yr}`,
        month: mn,
        year: yr,
      },
      ...filtered,
    ];
  }

  return filtered;
}

export function isAttemptDateValidForLevel(
  dateStr: string | undefined | null,
  level: CALevel = getSelectedCALevel()
): boolean {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parts = dateStr.split('-');
  const month = Number(parts[1]);
  const allowedMonths = getAllowedAttemptMonthsForLevel(level);
  return allowedMonths.includes(month);
}

export function getDefaultAttemptDateForLevel(level: CALevel = getSelectedCALevel()): string {
  const attempts = getAttemptsForLevel(level);
  const todayStr = new Date().toISOString().split('T')[0];
  const upcoming = attempts.find((a) => a.date >= todayStr);
  if (upcoming) return upcoming.date;
  return attempts[0]?.date || (level.startsWith('cma_') ? '2026-06-11' : '2026-05-02');
}

export function getDefaultExamDateForLevel(level: CALevel = getSelectedCALevel()): string {
  return getDefaultAttemptDateForLevel(level);
}

export function switchWorkspaceCALevel(nextLevel: CALevel): void {
  setSelectedCALevel(nextLevel);
  try {
    window.dispatchEvent(new CustomEvent('practca_ca_level_changed', { detail: { level: nextLevel } }));
  } catch {}
}

