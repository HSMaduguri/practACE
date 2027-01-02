import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { SubjectId, getSubjectShortLabel } from '../types';
import { StudyVaultTabId } from './StudyVaultInterconnectBar';
import {
  CA_CURRICULUM_LEVELS,
  CMA_FINAL_ELECTIVES,
  isFoundationLevel,
  useCALevel,
  useCMAFinalElective,
  setSelectedCMAFinalElective,
  getElectiveForCMAFinalSubjectId,
  getSelectedCMAFinalPaper20SubjectId,
} from '../data/curriculumLevels';
import {
  getActiveGroupSubjectSpecs,
  getShortGroupLabelForLevel,
  shouldShowGroup2ForPreference,
  useCoursePreference,
} from '../utils/levelStorage';
import {
  MotionIconProps,
  MotionKnowledgeHubIcon,
  MotionLayersIcon,
  MotionLibraryIcon,
  MotionLockIcon,
  MotionPracticeArenaIcon,
  MotionQuestionBankIcon,
  MotionRevisionStudioIcon,
  MotionZapIcon,
} from './MotionSystemIcons';

interface PractAceLibraryHeaderProps {
  activePillar: StudyVaultTabId;
  selectedSubjectId: SubjectId | null;
  onSelectPillar: (pillar: StudyVaultTabId) => void;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  hubQuickReviewActive?: boolean;
  onToggleQuickReview?: () => void;
  practiceAttemptsCount?: number;
  onClearPracticeHistory?: () => void;
}

const PILLARS: {
  id: StudyVaultTabId;
  label: string;
  shortDesc: string;
  icon: React.FC<MotionIconProps>;
  activeClass: string;
  inactiveIconClass: string;
  badgeClass: string;
}[] = [
  {
    id: 'subjects',
    label: 'Knowledge Hub',
    shortDesc: 'Statutory Blueprint, ICAI Summaries & Amendments',
    icon: MotionKnowledgeHubIcon,
    activeClass: 'bg-gradient-to-r from-violet-400 to-purple-400 text-slate-950 border-violet-300 shadow-[0_0_14px_rgba(139,92,246,0.3)] font-black',
    inactiveIconClass: 'text-violet-400',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
  },
  {
    id: 'references',
    label: 'Revision Studio',
    shortDesc: 'Curated Faculty Marathon Lectures & Fast-Track Capsules',
    icon: MotionRevisionStudioIcon,
    activeClass: 'bg-gradient-to-r from-rose-400 to-red-400 text-slate-950 border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.3)] font-black',
    inactiveIconClass: 'text-red-400',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/35',
  },
  {
    id: 'practice',
    label: 'Practice Arena',
    shortDesc: 'ICAI Case Scenarios, MCQs, Theory Auditor & Flashcards',
    icon: MotionPracticeArenaIcon,
    activeClass: 'bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 border-teal-300 shadow-[0_0_14px_rgba(20,184,166,0.3)] font-black',
    inactiveIconClass: 'text-teal-400',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/35',
  },
  {
    id: 'pastpapers',
    label: 'Question Bank',
    shortDesc: 'Chapter-Tagged Past Papers, RTPs, MTPs & Official PDFs',
    icon: MotionQuestionBankIcon,
    activeClass: 'bg-gradient-to-r from-pink-400 to-rose-400 text-slate-950 border-pink-300 shadow-[0_0_14px_rgba(236,72,153,0.3)] font-black',
    inactiveIconClass: 'text-pink-400',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-500/35',
  },
];

const PAPER_ACCENTS = [
  {
    activeAccent: 'bg-gradient-to-r from-violet-400 to-purple-400 text-slate-950 border-violet-300 shadow-[0_0_14px_rgba(139,92,246,0.35)]',
    idleAccent: 'bg-violet-500/12 hover:bg-violet-500/24 text-violet-100 border-violet-400/40 hover:border-violet-300/75',
    paperBadgeIdle: 'text-violet-300',
  },
  {
    activeAccent: 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 border-cyan-200 shadow-[0_0_14px_rgba(6,182,212,0.35)]',
    idleAccent: 'bg-cyan-500/12 hover:bg-cyan-500/24 text-cyan-100 border-cyan-400/40 hover:border-cyan-300/75',
    paperBadgeIdle: 'text-cyan-300',
  },
  {
    activeAccent: 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 border-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.35)]',
    idleAccent: 'bg-emerald-500/12 hover:bg-emerald-500/24 text-emerald-100 border-emerald-400/40 hover:border-emerald-300/75',
    paperBadgeIdle: 'text-emerald-300',
  },
  {
    activeAccent: 'bg-gradient-to-r from-orange-400 to-amber-400 text-slate-950 border-orange-200 shadow-[0_0_14px_rgba(249,115,22,0.35)]',
    idleAccent: 'bg-orange-500/12 hover:bg-orange-500/24 text-orange-100 border-orange-400/40 hover:border-orange-300/75',
    paperBadgeIdle: 'text-orange-300',
  },
  {
    activeAccent: 'bg-gradient-to-r from-pink-400 to-rose-400 text-slate-950 border-pink-200 shadow-[0_0_14px_rgba(236,72,153,0.35)]',
    idleAccent: 'bg-pink-500/12 hover:bg-pink-500/24 text-pink-100 border-pink-400/40 hover:border-pink-300/75',
    paperBadgeIdle: 'text-pink-300',
  },
  {
    activeAccent: 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 border-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.38)]',
    idleAccent: 'bg-amber-500/12 hover:bg-amber-500/24 text-amber-100 border-amber-400/40 hover:border-amber-300/75',
    paperBadgeIdle: 'text-amber-300',
  },
];

export const PractAceLibraryHeader: React.FC<PractAceLibraryHeaderProps> = ({
  activePillar,
  selectedSubjectId,
  onSelectPillar,
  onSelectSubject,
  hubQuickReviewActive = false,
  onToggleQuickReview,
  practiceAttemptsCount = 0,
  onClearPracticeHistory,
}) => {
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const caLevel = useCALevel();
  const cmaFinalElective = useCMAFinalElective();
  const isKnowledgeHubLocked = caLevel !== 'final';
  const levelInfo = CA_CURRICULUM_LEVELS[caLevel];
  const coursePreference = useCoursePreference(caLevel);
  const showCmaFinalElectiveBar =
    caLevel === 'cma_final' && shouldShowGroup2ForPreference(coursePreference, caLevel);
  const activeSpecs = React.useMemo(
    () => getActiveGroupSubjectSpecs(caLevel, coursePreference, cmaFinalElective),
    [caLevel, coursePreference, cmaFinalElective]
  );
  const paperCount = activeSpecs.length;
  const gridColsClass =
    paperCount <= 3
      ? 'grid-cols-2 sm:grid-cols-4'
      : paperCount === 4
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : paperCount >= 8
      ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-9'
      : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7';
  const allPapersColSpan =
    paperCount <= 3
      ? 'col-span-2 sm:col-span-1'
      : paperCount === 4
      ? 'col-span-2 sm:col-span-3 lg:col-span-1'
      : 'col-span-2 sm:col-span-4 lg:col-span-1';
  const firstPaper = activeSpecs[0]?.paper || 'P1';
  const lastPaper = activeSpecs[activeSpecs.length - 1]?.paper || 'P6';
  const paperRangeLabel = `${firstPaper}–${lastPaper}`;
  const groupTag = isFoundationLevel(caLevel)
    ? 'All 4 Papers'
    : getShortGroupLabelForLevel(coursePreference, caLevel);

  const subjectPapers = activeSpecs.map((sub, idx) => {
    const accent = PAPER_ACCENTS[idx % PAPER_ACCENTS.length];
    return {
      id: sub.code,
      shortLabel: getSubjectShortLabel(sub.code),
      paper: sub.paper,
      fullName: sub.fullName,
      ...accent,
    };
  });

  return (
    <div className="locked-internal-header">
      <div className="locked-internal-header-card rounded-2xl bg-gradient-to-r from-[#0d2238] via-[#132b47] to-[#182942] border border-amber-400/55 ring-1 ring-white/[0.06] px-3.5 py-3.5 sm:px-7 sm:py-6 space-y-3 sm:space-y-4 text-left overflow-hidden relative">
        {/* Row 1: Title Heading + Contextual Quick Action */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <div
              onMouseEnter={() => setHoveredItem('library')}
              onMouseLeave={() => setHoveredItem(null)}
              className="flex flex-wrap items-center gap-3 min-w-0"
            >
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400/30 to-amber-600/15 border border-amber-300/60 flex items-center justify-center shrink-0">
                <MotionLibraryIcon hovered={hoveredItem === 'library'} className="h-5 w-5 text-amber-300" />
              </div>
              <h1 className="font-display font-black text-white text-xl sm:text-2xl tracking-tight truncate">
                practACE Library
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            {activePillar === 'subjects' && isKnowledgeHubLocked && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 shrink-0">
                <MotionLockIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Under Progress · Releasing Soon</span>
              </span>
            )}

            {activePillar === 'subjects' && !isKnowledgeHubLocked && onToggleQuickReview && (
              <button
                type="button"
                onMouseEnter={() => setHoveredItem('zap')}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={onToggleQuickReview}
                className={`header-diminish-btn w-full sm:w-auto min-h-[40px] sm:min-h-0 sm:h-10 px-4 rounded-lg text-xs font-mono font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                  hubQuickReviewActive
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 border-amber-200 font-black shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                    : 'bg-gradient-to-r from-amber-500/20 to-orange-500/15 hover:from-amber-400 hover:to-yellow-400 text-amber-200 hover:text-slate-950 border-amber-400/50 shadow-xs'
                }`}
                title="Launch 5-Minute Active Recall Sprint across least-revised chapters"
              >
                <MotionZapIcon
                  active={hubQuickReviewActive}
                  hovered={hoveredItem === 'zap'}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span className="truncate">5-Min Active Recall Sprint</span>
              </button>
            )}

            {activePillar === 'practice' && onClearPracticeHistory && practiceAttemptsCount > 0 && (
              confirmClearHistory ? (
                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 bg-[#051424] border border-rose-500/40 min-h-[40px] sm:min-h-0 sm:h-10 px-3.5 rounded-lg text-xs font-mono">
                  <span className="text-rose-300 font-bold truncate">Clear {practiceAttemptsCount}?</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClearPracticeHistory();
                        setConfirmClearHistory(false);
                      }}
                      className="px-2 py-0.5 rounded bg-rose-500 hover:bg-rose-600 text-white font-bold cursor-pointer transition"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer transition"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="header-diminish-btn w-full sm:w-auto flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-10 px-3.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-rose-200 text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
                  title="Reset MCQ Practice History"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span className="truncate">Reset Practice ({practiceAttemptsCount})</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Row 2: 4-Pillar Mode Switcher — Strictly 2x2 on Compact Screens, 1x4 Equal Columns on Desktop */}
        <div
          className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-xl bg-[#061322]/90 border border-slate-700/80 shadow-inner w-full min-w-0"
          role="tablist"
          aria-label="practACE Library Pillars"
        >
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isActive = pillar.id === activePillar;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onMouseEnter={() => setHoveredItem(`pillar-${pillar.id}`)}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={() => onSelectPillar(pillar.id)}
                className={`header-diminish-btn w-full min-h-[44px] lg:min-h-0 lg:h-10 px-2.5 sm:px-3.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer min-w-0 border ${
                  isActive
                    ? pillar.activeClass
                    : 'bg-[#0c1f35]/90 border-slate-700/70 text-slate-100 hover:text-white hover:bg-[#152d49] hover:border-slate-500'
                }`}
              >
                <Icon
                  active={isActive}
                  hovered={hoveredItem === `pillar-${pillar.id}`}
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-current' : pillar.inactiveIconClass}`}
                />
                <span className="truncate">{pillar.label}</span>
                {pillar.id === 'subjects' && isKnowledgeHubLocked && (
                  <MotionLockIcon
                    hovered={hoveredItem === `pillar-${pillar.id}`}
                    className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-current opacity-85' : 'text-amber-300'}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Row 3: Structured Unified Subject Selector Bar — Horizontal Snap Scroller on Phones, Full Grid on sm+ */}
        <div className="relative z-10 header-diminish-row pt-2.5 sm:pt-3 border-t border-slate-700/70 min-w-0">
          {activePillar === 'subjects' && isKnowledgeHubLocked ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <MotionLockIcon className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>
                <strong className="text-white">{levelInfo.shortName} Knowledge Hub</strong> is under progress and will be released soon. Only CA Final Knowledge Hub is unlocked.
              </span>
            </div>
          ) : (
            <div
              className={`mobile-h-scroller flex items-center overflow-x-auto snap-x snap-mandatory gap-2 pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid w-full min-w-0 ${gridColsClass}`}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredItem('all-papers')}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={() => onSelectSubject(null)}
                className={`header-diminish-btn shrink-0 snap-start sm:shrink sm:w-full ${allPapersColSpan} min-h-[44px] md:min-h-0 md:h-9.5 px-3.5 sm:px-3 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                  selectedSubjectId === null
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 border-amber-200 font-black shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                    : 'bg-[#08182b] hover:bg-[#122842] text-amber-200 hover:text-white border-amber-400/35'
                }`}
                title={`View All ${paperCount} ${levelInfo.shortName} (${groupTag}) Papers Overview`}
              >
                <MotionLayersIcon
                  active={selectedSubjectId === null}
                  hovered={hoveredItem === 'all-papers'}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span className="truncate">All Papers</span>
              </button>

              {subjectPapers.map((sub) => {
                const isActive = selectedSubjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSubject(sub.id)}
                    title={`Switch to ${sub.paper}: ${sub.shortLabel} — ${sub.fullName}`}
                    className={`header-diminish-btn shrink-0 snap-start sm:shrink sm:w-full min-h-[44px] md:min-h-0 md:h-9.5 px-3 sm:px-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap min-w-0 border cursor-pointer ${
                      isActive
                        ? `${sub.activeAccent} font-black`
                        : sub.idleAccent
                    }`}
                  >
                    <span className={`text-[10px] font-extrabold shrink-0 ${isActive ? 'opacity-90' : sub.paperBadgeIdle}`}>
                      {sub.paper}
                    </span>
                    <span className="truncate">{sub.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* CMA Final Paper 20 Elective Inline Selector (Group 4: 20A / 20B / 20C) */}
          {showCmaFinalElectiveBar && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-amber-300/90">
                Group 4 · Paper 20 Elective:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {CMA_FINAL_ELECTIVES.map((opt) => {
                  const isActiveElective = cmaFinalElective === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setSelectedCMAFinalElective(opt.code);
                        if (selectedSubjectId && getElectiveForCMAFinalSubjectId(selectedSubjectId)) {
                          onSelectSubject(getSelectedCMAFinalPaper20SubjectId(opt.code));
                        }
                      }}
                      title={`${opt.paperNumber}: ${opt.fullName}`}
                      className={`min-h-[40px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                        isActiveElective
                          ? 'bg-amber-400 text-slate-950 border-amber-200 font-black shadow-xs'
                          : 'bg-[#08182b] text-slate-300 border-slate-700/80 hover:border-amber-400/50 hover:text-white'
                      }`}
                    >
                      <span>{opt.code}</span>
                      <span className="hidden sm:inline text-[10px] opacity-90">{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PractAceLibraryHeader;
