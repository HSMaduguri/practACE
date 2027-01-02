/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { SubjectId, BookmarkedSection, getSubjectShortLabel } from '../types';
import { SUBJECTS_METADATA, FORM_ITEMS } from '../data/syllabus';
import BlueprintView from './BlueprintView';
import QuickReviewQuiz, { computeLeastRevisedChapters } from './QuickReviewQuiz';
import {
  BookOpen,
  Scale,
  Percent,
  ChevronRight,
  ChevronDown,
  Lock,
  ArrowLeft,
  Calculator,
  ShieldCheck,
  BrainCircuit,
  Zap,
  TrendingDown,
  Clock,
  FileText,
  X,
  Target,
  Youtube,
  ArrowRight
} from 'lucide-react';
import { isSubjectLockedAfterFinalExam } from '../utils/taskCompletionSync';
import { StudyVaultTabId } from './StudyVaultInterconnectBar';
import {
  getLevelConfig,
  getDefaultSubjectForLevel,
  setSelectedCALevel,
  useCALevel,
  useCMAFinalElective,
} from '../data/curriculumLevels';
import {
  getShortGroupLabelForLevel,
  isSubjectInActiveGroup,
  shouldShowGroup1ForPreference,
  shouldShowGroup2ForPreference,
  useCoursePreference,
} from '../utils/levelStorage';
import { INTERMEDIATE_PROSPECTUS_PDFS } from '../data/intermediateSyllabusData';
import { CMA_INTER_TAX_PROSPECTUS_PDFS } from '../data/cmaInterTaxData';

export type SubjectViewTab =
  | 'blueprint'
  | 'sections'
  | 'limits'
  | 'formulas'
  | 'standards'
  | 'quick_review'
  | 'references';

interface SubjectViewProps {
  selectedSubjectId: SubjectId | null;
  setSelectedSubjectId: (id: SubjectId | null) => void;
  bookmarkedSections: BookmarkedSection[];
  onToggleBookmark: (section: BookmarkedSection) => void;
  activeTab?: SubjectViewTab;
  setActiveTab?: (tab: SubjectViewTab) => void;
  onNavigateStudyVault?: (targetTab: StudyVaultTabId, subjectId: SubjectId) => void;
  hubQuickReviewActive?: boolean;
  setHubQuickReviewActive?: (active: boolean) => void;
}

export default function SubjectView({
  selectedSubjectId,
  setSelectedSubjectId,
  bookmarkedSections,
  onToggleBookmark,
  activeTab: propActiveTab,
  setActiveTab: propSetActiveTab,
  onNavigateStudyVault,
  hubQuickReviewActive: propQuickReviewActive,
  setHubQuickReviewActive: propSetQuickReviewActive,
}: SubjectViewProps) {
  const caLevel = useCALevel();
  const cmaFinalElective = useCMAFinalElective();
  const isKnowledgeHubLocked = caLevel !== 'final';
  const levelInfo = getLevelConfig(caLevel, true, cmaFinalElective);
  const coursePreference = useCoursePreference(caLevel);
  const [internalActiveTab, setInternalActiveTab] = useState<SubjectViewTab>('blueprint');
  const activeTab = propActiveTab !== undefined ? propActiveTab : internalActiveTab;
  const setActiveTab = propSetActiveTab !== undefined ? propSetActiveTab : setInternalActiveTab;

  const [internalQuickReviewActive, setInternalQuickReviewActive] = useState(false);
  const hubQuickReviewActive =
    propQuickReviewActive !== undefined ? propQuickReviewActive : internalQuickReviewActive;
  const setHubQuickReviewActive =
    propSetQuickReviewActive !== undefined ? propSetQuickReviewActive : setInternalQuickReviewActive;
  const [activeProspectusPdf, setActiveProspectusPdf] = useState<{ label: string; url: string } | null>(null);

  const subject =
    selectedSubjectId &&
    !isSubjectLockedAfterFinalExam(selectedSubjectId) &&
    isSubjectInActiveGroup(selectedSubjectId, caLevel, coursePreference)
      ? SUBJECTS_METADATA[selectedSubjectId]
      : null;
  const subjectProspectusPdfs =
    selectedSubjectId === 'CMAInterTax'
      ? CMA_INTER_TAX_PROSPECTUS_PDFS
      : selectedSubjectId && selectedSubjectId in INTERMEDIATE_PROSPECTUS_PDFS
      ? INTERMEDIATE_PROSPECTUS_PDFS[selectedSubjectId as keyof typeof INTERMEDIATE_PROSPECTUS_PDFS]
      : [];

  useEffect(() => {
    if (
      selectedSubjectId &&
      (isSubjectLockedAfterFinalExam(selectedSubjectId) ||
        !isSubjectInActiveGroup(selectedSubjectId, caLevel, coursePreference))
    ) {
      setSelectedSubjectId(null);
    }
  }, [selectedSubjectId, caLevel, coursePreference, setSelectedSubjectId]);

  // Compute least-revised chapters summary for badges in SubjectView
  const leastRevisedPreview = useMemo(() => {
    return computeLeastRevisedChapters(selectedSubjectId).filter(
      (m) =>
        !isSubjectLockedAfterFinalExam(m.subjectId) &&
        isSubjectInActiveGroup(m.subjectId, caLevel, coursePreference)
    );
  }, [selectedSubjectId, activeTab, hubQuickReviewActive, caLevel, coursePreference]);

  const unrevisedCount = useMemo(() => {
    return leastRevisedPreview.filter((m) => m.completedCycles === 0).length;
  }, [leastRevisedPreview]);

  // Clean full subject name helper
  const getCleanFullSubjectName = (fullName: string): string => {
    const clean = fullName.replace(/\s*\([^)]*\)\s*$/gi, '').trim();
    return clean
      .split(' ')
      .map((word) => {
        if (!word) return '';
        const cleanWord = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
        if (['idt', 'dt', 'gst', 'huf', 'sebi', 'ibs', 'afm', 'fr', 'fmsm'].includes(cleanWord)) {
          return word.toUpperCase();
        }
        if (cleanWord === 'and') {
          return 'and';
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  };

  // Auto-correct tab if switching subjects where tab doesn't apply
  useEffect(() => {
    if (!selectedSubjectId) return;
    const targetMetadata = SUBJECTS_METADATA[selectedSubjectId];
    if (!targetMetadata) return;
    if (activeTab === 'sections' && !targetMetadata.hasSections) {
      setActiveTab('blueprint');
    } else if (activeTab === 'limits' && !targetMetadata.hasLimits) {
      setActiveTab('blueprint');
    } else if (activeTab === 'formulas' && !(FORM_ITEMS[selectedSubjectId]?.length > 0)) {
      setActiveTab('blueprint');
    } else if (activeTab === 'standards' && selectedSubjectId !== 'Audit' && selectedSubjectId !== 'AuditInter') {
      setActiveTab('blueprint');
    }
  }, [selectedSubjectId, activeTab]);

  useEffect(() => {
    if (isKnowledgeHubLocked && hubQuickReviewActive) {
      setHubQuickReviewActive(false);
    }
  }, [isKnowledgeHubLocked, hubQuickReviewActive, setHubQuickReviewActive]);

  const handleSubjectChange = (id: SubjectId | null) => {
    if (id && isSubjectLockedAfterFinalExam(id)) return;
    setSelectedSubjectId(id);
  };

  if (isKnowledgeHubLocked) {
    const defaultLevelSub = getDefaultSubjectForLevel(caLevel);
    return (
      <div className="animate-fadeIn pb-16 text-left">
        <div className="bg-cav-card border border-cav-border rounded-2xl p-6 sm:p-9 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Lock className="h-6 w-6 text-amber-400" />
            </div>
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-amber-300">
                <span>Knowledge Hub</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{levelInfo.name}</span>
              </div>
              <h2 className="font-display font-black text-white text-xl sm:text-2xl tracking-tight [text-wrap:balance]">
                Under Progress — Will Be Released Soon
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                Statutory blueprints, chapter-wise summaries, section repositories, and active-recall sprints for{' '}
                <strong className="text-white">{levelInfo.name}</strong> are currently under progress and will be released soon.
                Right now, only the <strong className="text-amber-300">CA Final</strong> Knowledge Hub is unlocked.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-cav-border/80 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-cav-border/80 bg-cav-card2/50">
            {[
              { label: 'Chapter Blueprints', detail: 'High-yield weightage & flowcharts' },
              { label: 'Statutory Sections', detail: 'Key acts, standards & clauses' },
              { label: 'Limits & Amendments', detail: 'Exam-updated thresholds & rates' },
              { label: '5-Min Recall Sprints', detail: 'Rapid concept flashcards' },
            ].map((item) => (
              <div key={item.label} className="p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-cav-border/70 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedCALevel('final')}
              className="h-10 w-full sm:w-auto justify-center px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
            >
              <BrainCircuit className="h-4 w-4 shrink-0" />
              <span>Switch to CA Final Knowledge Hub</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>

            {onNavigateStudyVault && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateStudyVault('references', defaultLevelSub)}
                  className="h-10 px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Youtube className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                  <span>Revision Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateStudyVault('practice', defaultLevelSub)}
                  className="h-10 px-3.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 text-teal-200 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Target className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                  <span>Practice Arena</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateStudyVault('pastpapers', defaultLevelSub)}
                  className="h-10 px-3.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/40 text-pink-200 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                  <span>Question Bank</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (selectedSubjectId === null || !subject) {
    if (hubQuickReviewActive) {
      return (
        <div className="space-y-6 animate-fadeIn pb-16 text-left">
          <div className="flex items-center justify-between max-w-fit">
            <button
              onClick={() => setHubQuickReviewActive(false)}
              className="h-9 px-4 bg-cav-card hover:bg-cav-card2 hover:border-cav-accent/40 border border-cav-border text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="h-4 w-4 text-cav-accent" />
              <span>Back to Knowledge Hub</span>
            </button>
          </div>

          <QuickReviewQuiz
            subjectId={null}
            onSelectSubjectAndBlueprint={(subId) => {
              setHubQuickReviewActive(false);
              setSelectedSubjectId(subId);
              setActiveTab('blueprint');
            }}
            onClose={() => setHubQuickReviewActive(false)}
          />
        </div>
      );
    }

    const CARD_THEMES = [
      { darkColor: 'text-violet-400', border: 'hover:border-violet-500/40 hover:bg-violet-500/5', icon: '📋' },
      { darkColor: 'text-cyan-400', border: 'hover:border-cyan-500/40 hover:bg-cyan-500/5', icon: '📊' },
      { darkColor: 'text-emerald-400', border: 'hover:border-emerald-500/40 hover:bg-emerald-500/5', icon: '🔍' },
      { darkColor: 'text-orange-400', border: 'hover:border-orange-500/40 hover:bg-orange-500/5', icon: '⚖️' },
      { darkColor: 'text-pink-400', border: 'hover:border-pink-500/40 hover:bg-pink-500/5', icon: '🏛️' },
      { darkColor: 'text-yellow-400', border: 'hover:border-yellow-500/40 hover:bg-yellow-500/5', icon: '💡' },
    ];

    const renderSubjectCard = (sub: typeof levelInfo.subjects[number], idx: number) => {
      const theme = CARD_THEMES[idx % CARD_THEMES.length];
      const isLocked = isSubjectLockedAfterFinalExam(sub.code);
      return (
        <button
          key={sub.code}
          type="button"
          disabled={isLocked}
          onClick={() => {
            if (isLocked) return;
            setSelectedSubjectId(sub.code);
            setActiveTab('blueprint');
          }}
          className={`w-full text-left p-4 rounded-xl bg-cav-card border border-cav-border transition-all flex flex-col justify-between h-[120px] group ${
            isLocked
              ? 'opacity-60 cursor-not-allowed'
              : `cursor-pointer hover:scale-[1.01] hover:shadow-md ${theme.border}`
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 h-6 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg shrink-0">{theme.icon}</span>
                <span className={`text-base font-black font-display uppercase truncate ${theme.darkColor}`}>
                  {getSubjectShortLabel(sub.code)}
                </span>
              </div>
              {isLocked ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-mono font-bold text-[10px] shrink-0">
                  <Lock className="h-3 w-3" /> Locked
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                  {sub.paperNumber} · Blueprint
                </span>
              )}
            </div>
            <h4 className="text-sm font-black text-white leading-tight truncate">
              {sub.name}
            </h4>
          </div>

          <div className="flex items-center justify-end pt-2.5 border-t border-cav-border/50">
            {isLocked ? (
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                <Lock className="h-3 w-3 text-emerald-400" /> Exam Completed
              </span>
            ) : (
              <span className="text-[11px] font-extrabold text-violet-400 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                Explore Syllabus <ChevronRight className="h-3 w-3" />
              </span>
            )}
          </div>
        </button>
      );
    };

    if (levelInfo.id === 'foundation' || levelInfo.id === 'cma_foundation') {
      return (
        <div className="space-y-6 animate-fadeIn pb-16 text-left">
          <div className="space-y-4 bg-cav-card2 border border-cav-border p-5 rounded-2xl">
            <div className="flex items-center justify-between border-b border-cav-border/70 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎓</span>
                <h3 className="font-display font-bold text-white text-sm tracking-tight">
                  {levelInfo.name}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                4 Papers (Papers 1 – 4)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {levelInfo.subjects.map((sub, idx) => renderSubjectCard(sub, idx))}
            </div>
          </div>
        </div>
      );
    }

    const group1Subjects = levelInfo.subjects.filter((s) => s.group === 'Group I');
    const group2Subjects = levelInfo.subjects.filter((s) => s.group === 'Group II');
    const g1Label =
      group1Subjects.length > 0
        ? `${group1Subjects[0].paperNumber} – ${group1Subjects[group1Subjects.length - 1].paperNumber.replace('Paper ', '')}`
        : 'Group I';
    const g2Label =
      group2Subjects.length > 0
        ? `${group2Subjects[0].paperNumber} – ${group2Subjects[group2Subjects.length - 1].paperNumber.replace('Paper ', '')}`
        : 'Group II';

    const showG1 = shouldShowGroup1ForPreference(coursePreference, caLevel);
    const showG2 = shouldShowGroup2ForPreference(coursePreference, caLevel);
    const showBothGroups = showG1 && showG2;
    const activeGroupBadge = getShortGroupLabelForLevel(coursePreference, caLevel);

    return (
      <div className="space-y-6 animate-fadeIn pb-16 text-left">
        {/* Applicable Group-wise Layout */}
        <div className={`grid grid-cols-1 ${showBothGroups ? 'md:grid-cols-2' : ''} gap-6`}>
          {/* Group 1 / Group 3 Column */}
          {showG1 && (
            <div
              className={`space-y-4 bg-cav-card2 border p-5 rounded-2xl transition-all ${
                !showBothGroups
                  ? 'border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
                  : 'border-cav-border'
              }`}
            >
              <div className="flex items-center justify-between border-b border-cav-border/70 pb-3 mb-2 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl shrink-0">🏆</span>
                  <h3 className="font-display font-bold text-white text-sm tracking-tight truncate">
                    {levelInfo.id === 'cma_final' ? 'Group 3 (Group III)' : 'Group 1'} ({group1Subjects.length} Papers)
                  </h3>
                  {!showBothGroups && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-[9px] font-mono font-bold text-amber-300 uppercase shrink-0">
                      {activeGroupBadge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0">
                  {g1Label}
                </span>
              </div>
              <div className={showBothGroups ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
                {group1Subjects.map((sub, idx) => renderSubjectCard(sub, idx))}
              </div>
            </div>
          )}

          {/* Group 2 / Group 4 Column */}
          {showG2 && (
            <div
              className={`space-y-4 bg-cav-card2 border p-5 rounded-2xl transition-all ${
                !showBothGroups
                  ? 'border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
                  : 'border-cav-border'
              }`}
            >
              <div className="flex items-center justify-between border-b border-cav-border/70 pb-3 mb-2 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl shrink-0">🏛️</span>
                  <h3 className="font-display font-bold text-white text-sm tracking-tight truncate">
                    {levelInfo.id === 'cma_final' ? 'Group 4 (Group IV)' : 'Group 2'} ({group2Subjects.length} Papers)
                  </h3>
                  {!showBothGroups && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-[9px] font-mono font-bold text-amber-300 uppercase shrink-0">
                      {activeGroupBadge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0">
                  {g2Label}
                </span>
              </div>
              <div className={showBothGroups ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
                {group2Subjects.map((sub, idx) => renderSubjectCard(sub, idx + group1Subjects.length))}
              </div>
            </div>
          )}
        </div>

        {/* CA Final SPOM (Self-Paced Online Modules: Sets A, B, C & D) */}
        {levelInfo.spomModules && levelInfo.spomModules.length > 0 && (
          <div className="bg-cav-card2 border border-amber-400/35 p-5 rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cav-border/70 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">📜</span>
                <h3 className="font-display font-bold text-white text-sm tracking-tight">
                  SPOM — Self-Paced Online Modules (CA Final Mandatory Requirement)
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-400/30">
                Sets A, B, C &amp; D
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {levelInfo.spomModules.map((mod) => (
                <div
                  key={mod.setCode}
                  className="p-3.5 rounded-xl bg-cav-card border border-cav-border/80 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-mono font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">
                      SPOM {mod.setCode}
                    </span>
                    <div className="text-xs font-bold text-white leading-snug">{mod.title}</div>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 pt-1.5 border-t border-cav-border/50">
                    {mod.mandatoryStatus}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      id="subject-selector-single-column"
      className="concept-focus-container space-y-6 animate-fadeIn pb-16"
    >
      {/* Main Panel Content - fully wide list */}
      <div id="subject-main-content" className="space-y-6">
        {/* Subject Detail Header Card */}
        <div
          id="subject-header-card"
          className="p-4 sm:p-6 rounded-2xl bg-cav-card border border-cav-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-3 sm:gap-4 relative z-10 min-w-0">
            <div className="min-h-12 min-w-12 px-3 py-2 w-auto shrink-0 rounded-xl bg-cav-accent/15 text-cav-accent font-display font-black flex items-center justify-center text-base sm:text-lg border border-cav-accent/25 shadow-sm whitespace-nowrap">
              {getSubjectShortLabel(selectedSubjectId)}
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-black text-white text-lg sm:text-xl tracking-tight">
                {getCleanFullSubjectName(subject.fullName)}
              </h1>
              <p className="text-[10.5px] uppercase font-mono font-bold text-slate-400 mt-1">
                New Syllabus — {subject.chapters.length} Intensive Chapters Mapped
                {unrevisedCount > 0 ? ` · ${unrevisedCount} Unrevised` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 relative z-10 self-start sm:self-auto max-w-full">
            {subjectProspectusPdfs.map((pdfItem) => (
              <button
                key={pdfItem.url}
                type="button"
                onClick={() => setActiveProspectusPdf(pdfItem)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-xs font-mono font-bold rounded-xl max-w-full shadow-xs transition cursor-pointer"
                title={`View Official ${caLevel.startsWith('cma_') ? 'ICMAI Study Notes' : 'ICAI Prospectus Syllabus'} PDF — ${pdfItem.label}`}
              >
                <FileText className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  {subjectProspectusPdfs.length > 1
                    ? pdfItem.label.split('(')[0].split('—')[0].trim() + (caLevel.startsWith('cma_') ? ' Study Notes PDF' : ' Syllabus PDF')
                    : caLevel.startsWith('cma_')
                    ? 'Official ICMAI Study Notes PDF'
                    : 'Official ICAI Syllabus PDF'}
                </span>
              </button>
            ))}
            <div className="inline-flex items-center gap-2 px-3 py-2 bg-cav-card2 border border-amber-500/35 text-amber-300 text-xs font-mono font-bold rounded-xl whitespace-nowrap shadow-xs">
              <Lock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>PDF Mode</span>
            </div>
          </div>
        </div>

        {activeProspectusPdf && (
          <div className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
            <div className="w-full max-w-5xl h-[88vh] bg-slate-900 border border-amber-400/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="text-xs sm:text-sm font-mono font-extrabold text-white truncate">
                    Official {caLevel.startsWith('cma_') ? 'ICMAI Study Notes' : 'ICAI Syllabus Prospectus'} — {activeProspectusPdf.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProspectusPdf(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>
              <iframe
                src={activeProspectusPdf.url}
                title={activeProspectusPdf.label}
                className="w-full flex-1 bg-white"
              />
            </div>
          </div>
        )}

        {/* Tab selector bar */}
        <div
          id="subject-tab-bar"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-cav-card border border-cav-border w-full max-w-full overflow-hidden shadow-xs"
        >
          <button
            id="tab-btn-blueprint"
            onClick={() => setActiveTab('blueprint')}
            className={`flex-1 min-w-[140px] sm:flex-initial sm:min-w-0 flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-sans font-extrabold text-[11px] sm:text-xs rounded-xl uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              activeTab === 'blueprint'
                ? 'bg-cav-accent text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-cav-card2'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span className="truncate">Concept Blueprint</span>
          </button>

          {subject.hasSections && (
            <button
              id="tab-btn-sections"
              onClick={() => setActiveTab('sections')}
              className={`flex-1 min-w-[140px] sm:flex-initial sm:min-w-0 flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-sans font-extrabold text-[11px] sm:text-xs rounded-xl uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === 'sections'
                  ? 'bg-cav-accent text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-cav-card2'
              }`}
            >
              <Scale className="h-4 w-4 shrink-0" />
              <span className="truncate">Sections &amp; Rules</span>
            </button>
          )}

          {subject.hasLimits && (
            <button
              id="tab-btn-limits"
              onClick={() => setActiveTab('limits')}
              className={`flex-1 min-w-[140px] sm:flex-initial sm:min-w-0 flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-sans font-extrabold text-[11px] sm:text-xs rounded-xl uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === 'limits'
                  ? 'bg-cav-accent text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-cav-card2'
              }`}
            >
              <Percent className="h-4 w-4 shrink-0" />
              <span className="truncate">Limits &amp; Rates</span>
            </button>
          )}

          {FORM_ITEMS[selectedSubjectId]?.length > 0 &&
            selectedSubjectId !== 'FR' && (
              <button
                id="tab-btn-formulas"
                onClick={() => setActiveTab('formulas')}
                className={`flex-1 min-w-[140px] sm:flex-initial sm:min-w-0 flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-sans font-extrabold text-[11px] sm:text-xs rounded-xl uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  activeTab === 'formulas'
                    ? 'bg-cav-accent text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-cav-card2'
                }`}
              >
                <Calculator className="h-4 w-4 shrink-0" />
                <span className="truncate">Formula Chart</span>
              </button>
            )}

          {(selectedSubjectId === 'Audit' || selectedSubjectId === 'AuditInter') && (
            <button
              id="tab-btn-standards"
              onClick={() => setActiveTab('standards')}
              className={`flex-1 min-w-[140px] sm:flex-initial sm:min-w-0 flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-sans font-extrabold text-[11px] sm:text-xs rounded-xl uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === 'standards'
                  ? 'bg-cav-accent text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-cav-card2'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="truncate">Standards on Auditing</span>
            </button>
          )}
        </div>

        {/* Unified panels router */}
        <div id="subject-active-panels" className="space-y-6">
          {activeTab === 'quick_review' ? (
            <QuickReviewQuiz
              subjectId={selectedSubjectId}
              onSelectSubjectAndBlueprint={(subId) => {
                setSelectedSubjectId(subId);
                setActiveTab('blueprint');
              }}
              onClose={() => setActiveTab('blueprint')}
            />
          ) : (
            <BlueprintView
              subjectId={selectedSubjectId}
              activeTab={activeTab}
              bookmarkedSections={bookmarkedSections}
              onToggleBookmark={onToggleBookmark}
            />
          )}
        </div>
      </div>
    </div>
  );
}
