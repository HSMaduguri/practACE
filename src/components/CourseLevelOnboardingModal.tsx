/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Layers, X } from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import BrandMark from './BrandMark';
import {
  CALevel,
  CourseStream,
  BaseLevelStage,
  CMAFinalElective,
  CMA_FINAL_ELECTIVES,
  CA_CURRICULUM_LEVELS,
  getCourseFromCALevel,
  getBaseStageFromCALevel,
  resolveCALevel,
  isFoundationLevel,
  getSelectedCMAFinalElective,
  normalizeCMAFinalElective,
} from '../data/curriculumLevels';
import {
  getGroupOptionsForLevel,
  normalizeCoursePreferenceForLevel,
} from '../utils/levelStorage';

interface CourseLevelOnboardingModalProps {
  isOpen: boolean;
  initialLevel: CALevel;
  initialCoursePreference: string;
  initialCMAFinalElective?: CMAFinalElective;
  hasInitialSelection?: boolean;
  isFirstTimeSignIn?: boolean;
  userName?: string | null;
  darkMode?: boolean;
  isSaving?: boolean;
  onConfirm: (selection: {
    course: CourseStream;
    level: CALevel;
    coursePreference: string;
    cmaFinalElective?: CMAFinalElective;
  }) => Promise<void> | void;
  onDismiss?: () => void;
}

const getLevelStages = (course: CourseStream | ''): { id: BaseLevelStage; title: string; subtitle: string }[] => [
  { id: 'foundation', title: 'Foundation', subtitle: 'Entry Level (P1–P4)' },
  {
    id: 'intermediate',
    title: 'Intermediate',
    subtitle: course === 'CMA' ? 'Group 1 & 2 (P5–P12)' : 'Group I & II',
  },
  {
    id: 'final',
    title: 'Final',
    subtitle: course === 'CMA' ? 'Group 3 & 4 (P13–P20)' : 'Group I & II',
  },
];

export const CourseLevelOnboardingModal: React.FC<CourseLevelOnboardingModalProps> = ({
  isOpen,
  initialLevel,
  initialCoursePreference,
  initialCMAFinalElective,
  hasInitialSelection = false,
  isFirstTimeSignIn = false,
  userName,
  darkMode = true,
  isSaving = false,
  onConfirm,
  onDismiss,
}) => {
  const [course, setCourse] = useState<CourseStream | ''>(() =>
    hasInitialSelection ? getCourseFromCALevel(initialLevel) : ''
  );
  const [stage, setStage] = useState<BaseLevelStage | ''>(() =>
    hasInitialSelection ? getBaseStageFromCALevel(initialLevel) : ''
  );
  const resolvedLevel: CALevel | null =
    course && stage ? resolveCALevel(course, stage) : null;
  const [coursePreference, setCoursePreference] = useState<string>(() =>
    hasInitialSelection
      ? normalizeCoursePreferenceForLevel(initialCoursePreference, initialLevel)
      : ''
  );
  const [cmaFinalElective, setCmaFinalElective] = useState<CMAFinalElective>(() =>
    normalizeCMAFinalElective(initialCMAFinalElective ?? getSelectedCMAFinalElective())
  );

  useEffect(() => {
    if (!isOpen) return;
    if (hasInitialSelection) {
      const initCourse = getCourseFromCALevel(initialLevel);
      const initStage = getBaseStageFromCALevel(initialLevel);
      setCourse(initCourse);
      setStage(initStage);
      setCoursePreference(
        normalizeCoursePreferenceForLevel(initialCoursePreference, initialLevel)
      );
      setCmaFinalElective(
        normalizeCMAFinalElective(initialCMAFinalElective ?? getSelectedCMAFinalElective())
      );
    } else {
      setCourse('');
      setStage('');
      setCoursePreference('');
      setCmaFinalElective(getSelectedCMAFinalElective());
    }
  }, [isOpen, initialLevel, initialCoursePreference, initialCMAFinalElective, hasInitialSelection]);

  const handleCourseChange = (nextCourse: CourseStream) => {
    setCourse(nextCourse);
    if (stage) {
      const nextLvl = resolveCALevel(nextCourse, stage);
      if (isFoundationLevel(nextLvl)) {
        setCoursePreference('All 4 Papers');
      } else {
        setCoursePreference((prev) =>
          prev && prev !== 'All 4 Papers'
            ? normalizeCoursePreferenceForLevel(prev, nextLvl)
            : ''
        );
      }
    }
  };

  const handleStageChange = (nextStage: BaseLevelStage) => {
    setStage(nextStage);
    if (course) {
      const nextLvl = resolveCALevel(course, nextStage);
      if (isFoundationLevel(nextLvl)) {
        setCoursePreference('All 4 Papers');
      } else {
        setCoursePreference((prev) =>
          prev && prev !== 'All 4 Papers'
            ? normalizeCoursePreferenceForLevel(prev, nextLvl)
            : ''
        );
      }
    }
  };

  if (!isOpen) return null;

  const levelSpec = resolvedLevel ? CA_CURRICULUM_LEVELS[resolvedLevel] : null;
  const foundationSelected = resolvedLevel ? isFoundationLevel(resolvedLevel) : false;
  const isCmaFinalSelected = resolvedLevel === 'cma_final';
  const groupOptions = resolvedLevel
    ? getGroupOptionsForLevel(resolvedLevel, isCmaFinalSelected ? cmaFinalElective : undefined)
    : [];
  const normalizedGroupPref =
    resolvedLevel && coursePreference
      ? normalizeCoursePreferenceForLevel(coursePreference, resolvedLevel)
      : '';
  const isSelectionComplete = Boolean(
    course &&
      stage &&
      resolvedLevel &&
      (foundationSelected || normalizedGroupPref) &&
      (!isCmaFinalSelected || Boolean(cmaFinalElective))
  );
  const levelStages = getLevelStages(course);

  const surfaceCls = darkMode
    ? 'bg-[#0c1324] border-slate-800 text-slate-100'
    : 'bg-white/95 backdrop-blur-2xl border-slate-200/90 text-slate-900 shadow-2xl';
  const sectionLabelCls = darkMode ? 'text-slate-400' : 'text-slate-600';
  const inactiveCardCls = darkMode
    ? 'bg-[#091221] border-slate-800 hover:border-slate-700 text-slate-200'
    : 'bg-slate-50/90 border-slate-200 hover:border-amber-400/60 text-slate-800';
  const activeCardCls = darkMode
    ? 'bg-amber-500/12 border-amber-400/80 text-white shadow-[0_0_20px_-6px_rgba(245,158,11,0.35)]'
    : 'bg-amber-50 border-amber-500 text-slate-950 shadow-sm';
  const mutedTextCls = darkMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <ModalPortal priorityOffset={180} triggerKey="course-level-onboarding">
      <div className="fixed inset-0 z-[190] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
          onClick={() => {
            if (!isSaving && onDismiss) onDismiss();
          }}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-level-onboarding-title"
          className={`relative w-full max-w-xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto border rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-5 sm:space-y-6 animate-slideUp z-10 my-auto ${surfaceCls}`}
        >
          {/* Header */}
          <div className={`flex items-start justify-between gap-4 border-b pb-4 ${darkMode ? 'border-slate-800/80' : 'border-slate-200'}`}>
            <div className="space-y-1.5 text-left">
              <div className="flex items-center gap-2.5">
                <BrandMark size="xs" showIcon />
                <span className="text-[10.5px] font-bold uppercase tracking-wider font-mono text-amber-400">
                  {isFirstTimeSignIn ? 'First-Time Setup' : 'Workspace Setup'}
                </span>
              </div>
              <h2
                id="course-level-onboarding-title"
                className="text-lg sm:text-xl font-extrabold tracking-tight"
              >
                {userName
                  ? `Welcome, ${userName.split(' ')[0]} — Select Your Course & Level`
                  : 'Select Your Course & Level'}
              </h2>
              <p className={`text-xs leading-relaxed ${mutedTextCls}`}>
                Personalize your subjects, exam schedule, tasks, and revision milestones. You can update this anytime from Profile.
              </p>
            </div>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                disabled={isSaving}
                aria-label="Close setup modal"
                className={`p-1.5 rounded-lg border transition cursor-pointer shrink-0 ${
                  darkMode
                    ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-900'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Step 1: Course */}
          <div className="space-y-2.5 text-left">
            <label className={`text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabelCls}`}>
              <BookOpen className="h-3.5 w-3.5 text-amber-400" />
              <span>1. Professional Course</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'CA' as CourseStream,
                  name: 'CA (ICAI)',
                  desc: 'Chartered Accountancy',
                },
                {
                  id: 'CMA' as CourseStream,
                  name: 'CMA (ICMAI)',
                  desc: 'Cost & Management Accountancy',
                },
              ].map((item) => {
                const isSelected = course === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleCourseChange(item.id)}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected ? activeCardCls : inactiveCardCls
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold">{item.name}</div>
                      <div className={`text-[11px] mt-0.5 ${mutedTextCls}`}>{item.desc}</div>
                    </div>
                    <span
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                        isSelected
                          ? 'bg-amber-400 border-amber-300 text-slate-950'
                          : darkMode
                            ? 'border-slate-700 bg-slate-900/60'
                            : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Level */}
          <div className="space-y-2.5 text-left">
            <label className={`text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabelCls}`}>
              <Layers className="h-3.5 w-3.5 text-amber-400" />
              <span>2. Examination Level</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {levelStages.map((lvl) => {
                const isSelected = stage === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleStageChange(lvl.id)}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected ? activeCardCls : inactiveCardCls
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">{lvl.title}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-amber-400 shrink-0 stroke-[3]" />
                      )}
                    </div>
                    <div className={`text-[11px] font-mono tabular-nums ${mutedTextCls}`}>
                      {lvl.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Target Group */}
          <div className="space-y-2.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${sectionLabelCls}`}>
                3. Target Group Scope
              </span>
              <span className="text-[11px] font-mono font-bold text-amber-400 tabular-nums">
                {levelSpec ? levelSpec.shortName : 'Not Selected'}
              </span>
            </div>

            {!course || !stage || !levelSpec ? (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  darkMode
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                Not Selected — choose a Professional Course and Examination Level above.
              </div>
            ) : foundationSelected ? (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  darkMode
                    ? 'bg-slate-900/60 border-slate-800 text-slate-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {levelSpec.shortName} consists of all 4 unified papers with no separate group split.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {groupOptions.map((opt) => {
                  const isSelected = normalizedGroupPref === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCoursePreference(opt.value)}
                      className={`px-3 py-2.5 rounded-xl border text-left text-xs font-bold transition cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected ? activeCardCls : inactiveCardCls
                      }`}
                    >
                      <span className="truncate">{opt.shortLabel}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-amber-400 shrink-0 stroke-[3]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 4: CMA Final Paper 20 Elective Selection (20A / 20B / 20C) */}
          {isCmaFinalSelected && (
            <div className="space-y-2.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${sectionLabelCls}`}>
                  4. Paper 20 Elective (Group 4 · Pick 1 of 3)
                </span>
                <span className="text-[11px] font-mono font-bold text-amber-400 tabular-nums">
                  Paper {cmaFinalElective}
                </span>
              </div>
              <div className="space-y-2">
                {CMA_FINAL_ELECTIVES.map((opt) => {
                  const isSelected = cmaFinalElective === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setCmaFinalElective(opt.code)}
                      className={`w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected ? activeCardCls : inactiveCardCls
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-[10px] font-mono font-extrabold text-amber-300 shrink-0">
                            {opt.code}
                          </span>
                          <span className="text-xs sm:text-[13px] font-extrabold truncate">
                            {opt.fullName}
                          </span>
                        </div>
                        <p className={`text-[11px] mt-1 line-clamp-1 ${mutedTextCls}`}>
                          {opt.focusSummary}
                        </p>
                      </div>
                      <span
                        className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                          isSelected
                            ? 'bg-amber-400 border-amber-300 text-slate-950'
                            : darkMode
                              ? 'border-slate-700 bg-slate-900/60'
                              : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer CTA */}
          <div className={`pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t ${darkMode ? 'border-slate-800/80' : 'border-slate-200'}`}>
            <div className={`text-xs font-medium ${mutedTextCls}`}>
              Active selection:{' '}
              {isSelectionComplete && levelSpec ? (
                <>
                  <strong className={darkMode ? 'text-white' : 'text-slate-950'}>
                    {levelSpec.shortName}
                  </strong>{' '}
                  (
                  {foundationSelected
                    ? 'All 4 Papers'
                    : isCmaFinalSelected
                      ? `${normalizedGroupPref === 'Both Groups' ? 'Group 3 & 4' : normalizedGroupPref} · Paper ${cmaFinalElective}`
                      : normalizedGroupPref}
                  )
                </>
              ) : (
                <strong className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                  Not Selected
                </strong>
              )}
            </div>

            <button
              type="button"
              disabled={isSaving || !isSelectionComplete}
              onClick={() => {
                if (!course || !resolvedLevel) return;
                onConfirm({
                  course,
                  level: resolvedLevel,
                  coursePreference: foundationSelected ? 'All 4 Papers' : normalizedGroupPref,
                  cmaFinalElective: isCmaFinalSelected ? cmaFinalElective : undefined,
                });
              }}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 text-xs sm:text-[13px] font-extrabold tracking-tight flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 shadow-[0_0_24px_-4px_rgba(245,158,11,0.45)]"
            >
              <span>
                {isSaving
                  ? 'Applying Setup...'
                  : isSelectionComplete && levelSpec
                    ? `Continue with ${levelSpec.shortName}`
                    : 'Select Course & Level'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};

export default CourseLevelOnboardingModal;
