import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Filter,
  RotateCcw,
  Bookmark,
  Lock,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { doc, setDoc, deleteDoc, collection, onSnapshot } from '../lib/supabaseStore';
import { auth, db } from '../lib/supabase';
import { BookmarkedQuestion, SubjectId, getSubjectShortLabel } from '../types';
import { isSubjectLockedAfterFinalExam } from '../utils/taskCompletionSync';
import { StudyVaultTabId } from './StudyVaultInterconnectBar';
import {
  ATTEMPT_LIST,
  SUBJECT_CHAPTERS_MAP,
  INITIAL_PAST_PAPER_QUESTION_BANK,
  AttemptCode,
  SubjectShortCode,
  ExtractedPastPaperQuestion,
} from '../data/pastPapersQuestionBank';
import { SUBJECTS_METADATA } from '../data/syllabus';
import { CA_CURRICULUM_LEVELS, useCALevel, useCMAFinalElective } from '../data/curriculumLevels';
import {
  getDefaultSubjectForLevelAndGroup,
  isSubjectInActiveGroup,
  useCoursePreference,
} from '../utils/levelStorage';

export interface QuestionBankViewProps {
  subjectCode?: SubjectShortCode | null;
  onSelectSubjectCode?: (code: SubjectShortCode | null) => void;
  bookmarkedQuestions?: BookmarkedQuestion[];
  onToggleQuestionBookmark?: (bookmark: BookmarkedQuestion) => void;
  onNavigateStudyVault?: (targetTab: StudyVaultTabId, subjectId: SubjectId) => void;
}

export const SUBJECT_BANK_META: Record<
  SubjectShortCode,
  {
    id: string;
    code: SubjectShortCode;
    paperNumber: string;
    fullName: string;
    group: 'Group I' | 'Group II' | 'Unified';
  }
> = {
  FR: {
    id: 'FR',
    code: 'FR',
    paperNumber: 'Paper 1',
    fullName: 'Financial Reporting',
    group: 'Group I',
  },
  AFM: {
    id: 'AFM',
    code: 'AFM',
    paperNumber: 'Paper 2',
    fullName: 'Advanced Financial Management',
    group: 'Group I',
  },
  Audit: {
    id: 'AUD',
    code: 'Audit',
    paperNumber: 'Paper 3',
    fullName: 'Advanced Auditing, Assurance & Professional Ethics',
    group: 'Group I',
  },
  DT: {
    id: 'DT',
    code: 'DT',
    paperNumber: 'Paper 4',
    fullName: 'Direct Tax Laws & International Taxation',
    group: 'Group II',
  },
  IDT: {
    id: 'IDT',
    code: 'IDT',
    paperNumber: 'Paper 5',
    fullName: 'Indirect Tax Laws',
    group: 'Group II',
  },
  IBS: {
    id: 'IBS',
    code: 'IBS',
    paperNumber: 'Paper 6',
    fullName: 'Integrated Business Solutions',
    group: 'Group II',
  },
  AdvAcc: {
    id: 'AdvAcc',
    code: 'AdvAcc',
    paperNumber: 'Paper 1',
    fullName: SUBJECTS_METADATA.AdvAcc.fullName,
    group: 'Group I',
  },
  CorpLaw: {
    id: 'CorpLaw',
    code: 'CorpLaw',
    paperNumber: 'Paper 2',
    fullName: SUBJECTS_METADATA.CorpLaw.fullName,
    group: 'Group I',
  },
  Tax: {
    id: 'Tax',
    code: 'Tax',
    paperNumber: 'Paper 3',
    fullName: SUBJECTS_METADATA.Tax.fullName,
    group: 'Group I',
  },
  Cost: {
    id: 'Cost',
    code: 'Cost',
    paperNumber: 'Paper 4',
    fullName: SUBJECTS_METADATA.Cost.fullName,
    group: 'Group II',
  },
  AuditInter: {
    id: 'AuditInter',
    code: 'AuditInter',
    paperNumber: 'Paper 5',
    fullName: SUBJECTS_METADATA.AuditInter.fullName,
    group: 'Group II',
  },
  FMSM: {
    id: 'FMSM',
    code: 'FMSM',
    paperNumber: 'Paper 6',
    fullName: SUBJECTS_METADATA.FMSM.fullName,
    group: 'Group II',
  },
  Accounts: {
    id: 'Accounts',
    code: 'Accounts',
    paperNumber: 'Paper 1',
    fullName: SUBJECTS_METADATA.Accounts.fullName,
    group: 'Unified',
  },
  Law: {
    id: 'Law',
    code: 'Law',
    paperNumber: 'Paper 2',
    fullName: SUBJECTS_METADATA.Law.fullName,
    group: 'Unified',
  },
  MathStats: {
    id: 'MathStats',
    code: 'MathStats',
    paperNumber: 'Paper 3',
    fullName: SUBJECTS_METADATA.MathStats.fullName,
    group: 'Unified',
  },
  Econ: {
    id: 'Econ',
    code: 'Econ',
    paperNumber: 'Paper 4',
    fullName: SUBJECTS_METADATA.Econ.fullName,
    group: 'Unified',
  },
  // CMA Foundation (4 Papers)
  CMAFoundLaw: {
    id: 'CMAFoundLaw',
    code: 'CMAFoundLaw',
    paperNumber: 'Paper 1',
    fullName: SUBJECTS_METADATA.CMAFoundLaw.fullName,
    group: 'Unified',
  },
  CMAFoundAcc: {
    id: 'CMAFoundAcc',
    code: 'CMAFoundAcc',
    paperNumber: 'Paper 2',
    fullName: SUBJECTS_METADATA.CMAFoundAcc.fullName,
    group: 'Unified',
  },
  CMAFoundMath: {
    id: 'CMAFoundMath',
    code: 'CMAFoundMath',
    paperNumber: 'Paper 3',
    fullName: SUBJECTS_METADATA.CMAFoundMath.fullName,
    group: 'Unified',
  },
  CMAFoundEcon: {
    id: 'CMAFoundEcon',
    code: 'CMAFoundEcon',
    paperNumber: 'Paper 4',
    fullName: SUBJECTS_METADATA.CMAFoundEcon.fullName,
    group: 'Unified',
  },
  // CMA Intermediate (4+4 = 8 Papers)
  CMAInterLaw: {
    id: 'CMAInterLaw',
    code: 'CMAInterLaw',
    paperNumber: 'Paper 5',
    fullName: SUBJECTS_METADATA.CMAInterLaw.fullName,
    group: 'Group I',
  },
  CMAInterFA: {
    id: 'CMAInterFA',
    code: 'CMAInterFA',
    paperNumber: 'Paper 6',
    fullName: SUBJECTS_METADATA.CMAInterFA.fullName,
    group: 'Group I',
  },
  CMAInterTax: {
    id: 'CMAInterTax',
    code: 'CMAInterTax',
    paperNumber: 'Paper 7',
    fullName: SUBJECTS_METADATA.CMAInterTax.fullName,
    group: 'Group I',
  },
  CMAInterCost: {
    id: 'CMAInterCost',
    code: 'CMAInterCost',
    paperNumber: 'Paper 8',
    fullName: SUBJECTS_METADATA.CMAInterCost.fullName,
    group: 'Group I',
  },
  CMAInterOMSM: {
    id: 'CMAInterOMSM',
    code: 'CMAInterOMSM',
    paperNumber: 'Paper 9',
    fullName: SUBJECTS_METADATA.CMAInterOMSM.fullName,
    group: 'Group II',
  },
  CMAInterCAA: {
    id: 'CMAInterCAA',
    code: 'CMAInterCAA',
    paperNumber: 'Paper 10',
    fullName: SUBJECTS_METADATA.CMAInterCAA.fullName,
    group: 'Group II',
  },
  CMAInterFMDA: {
    id: 'CMAInterFMDA',
    code: 'CMAInterFMDA',
    paperNumber: 'Paper 11',
    fullName: SUBJECTS_METADATA.CMAInterFMDA.fullName,
    group: 'Group II',
  },
  CMAInterMA: {
    id: 'CMAInterMA',
    code: 'CMAInterMA',
    paperNumber: 'Paper 12',
    fullName: SUBJECTS_METADATA.CMAInterMA.fullName,
    group: 'Group II',
  },
  // CMA Final (4+4 = 8 Papers)
  CMAFinalLaw: {
    id: 'CMAFinalLaw',
    code: 'CMAFinalLaw',
    paperNumber: 'Paper 13',
    fullName: SUBJECTS_METADATA.CMAFinalLaw.fullName,
    group: 'Group I',
  },
  CMAFinalSFM: {
    id: 'CMAFinalSFM',
    code: 'CMAFinalSFM',
    paperNumber: 'Paper 14',
    fullName: SUBJECTS_METADATA.CMAFinalSFM.fullName,
    group: 'Group I',
  },
  CMAFinalDT: {
    id: 'CMAFinalDT',
    code: 'CMAFinalDT',
    paperNumber: 'Paper 15',
    fullName: SUBJECTS_METADATA.CMAFinalDT.fullName,
    group: 'Group I',
  },
  CMAFinalSCM: {
    id: 'CMAFinalSCM',
    code: 'CMAFinalSCM',
    paperNumber: 'Paper 16',
    fullName: SUBJECTS_METADATA.CMAFinalSCM.fullName,
    group: 'Group I',
  },
  CMAFinalCMA: {
    id: 'CMAFinalCMA',
    code: 'CMAFinalCMA',
    paperNumber: 'Paper 17',
    fullName: SUBJECTS_METADATA.CMAFinalCMA.fullName,
    group: 'Group II',
  },
  CMAFinalCFR: {
    id: 'CMAFinalCFR',
    code: 'CMAFinalCFR',
    paperNumber: 'Paper 18',
    fullName: SUBJECTS_METADATA.CMAFinalCFR.fullName,
    group: 'Group II',
  },
  CMAFinalIDT: {
    id: 'CMAFinalIDT',
    code: 'CMAFinalIDT',
    paperNumber: 'Paper 19',
    fullName: SUBJECTS_METADATA.CMAFinalIDT.fullName,
    group: 'Group II',
  },
  CMAFinalSPBV: {
    id: 'CMAFinalSPBV',
    code: 'CMAFinalSPBV',
    paperNumber: 'Paper 20A',
    fullName: SUBJECTS_METADATA.CMAFinalSPBV.fullName,
    group: 'Group II',
  },
  CMAFinalRMBI: {
    id: 'CMAFinalRMBI',
    code: 'CMAFinalRMBI',
    paperNumber: 'Paper 20B',
    fullName: SUBJECTS_METADATA.CMAFinalRMBI.fullName,
    group: 'Group II',
  },
  CMAFinalES: {
    id: 'CMAFinalES',
    code: 'CMAFinalES',
    paperNumber: 'Paper 20C',
    fullName: SUBJECTS_METADATA.CMAFinalES.fullName,
    group: 'Group II',
  },
};

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  subjectCode,
  onSelectSubjectCode,
  bookmarkedQuestions: externalBookmarks,
  onToggleQuestionBookmark,
  onNavigateStudyVault,
}) => {
  const caLevel = useCALevel();
  const cmaFinalElective = useCMAFinalElective();
  const coursePreference = useCoursePreference(caLevel);
  const [internalSubject, setInternalSubject] = useState<SubjectShortCode>(() =>
    getDefaultSubjectForLevelAndGroup(caLevel, coursePreference)
  );
  useEffect(() => {
    if (!isSubjectInActiveGroup(internalSubject, caLevel, coursePreference)) {
      setInternalSubject(getDefaultSubjectForLevelAndGroup(caLevel, coursePreference));
    }
  }, [caLevel, coursePreference, cmaFinalElective, internalSubject]);
  const activeSubjectCode: SubjectShortCode = subjectCode || internalSubject;
  const isCMACourse = caLevel.startsWith('cma_') || activeSubjectCode.startsWith('CMA');

  const [questionBank, setQuestionBank] = useState<ExtractedPastPaperQuestion[]>(
    INITIAL_PAST_PAPER_QUESTION_BANK
  );
  const [selectedChapter, setSelectedChapter] = useState<string>('ALL');
  const [selectedAttempt, setSelectedAttempt] = useState<AttemptCode | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [localBookmarks, setLocalBookmarks] = useState<BookmarkedQuestion[]>(() => {
    try {
      const raw = localStorage.getItem('practca_bookmarked_questions');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const activeBookmarks = externalBookmarks ?? localBookmarks;

  // Real-time Firestore listener and cross-tab sync when standalone
  useEffect(() => {
    if (externalBookmarks !== undefined) return;

    const syncFromLocalStorage = () => {
      try {
        const raw = localStorage.getItem('practca_bookmarked_questions');
        if (raw) setLocalBookmarks(JSON.parse(raw));
      } catch {}
    };

    window.addEventListener('practca_bookmarked_questions_updated', syncFromLocalStorage);
    window.addEventListener('storage', syncFromLocalStorage);

    let unsubscribeFirestore: (() => void) | null = null;
    if (auth.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      const colRef = collection(db, 'users', uid, 'bookmarkedQuestions');
      unsubscribeFirestore = onSnapshot(
        colRef,
        (snapshot) => {
          const list: BookmarkedQuestion[] = [];
          snapshot.forEach((docSnap) => {
            list.push(docSnap.data() as BookmarkedQuestion);
          });
          list.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
          setLocalBookmarks(list);
          try {
            localStorage.setItem('practca_bookmarked_questions', JSON.stringify(list));
          } catch {}
        },
        (error) => {
          console.error('Firestore Error loading bookmarkedQuestions:', error);
        }
      );
    }

    return () => {
      window.removeEventListener('practca_bookmarked_questions_updated', syncFromLocalStorage);
      window.removeEventListener('storage', syncFromLocalStorage);
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, [externalBookmarks]);

  const handleBookmarkClick = async (item: ExtractedPastPaperQuestion) => {
    const bookmarkPayload: BookmarkedQuestion = {
      questionId: String(item.id).substring(0, 128),
      subjectId: item.subjectCode as SubjectId,
      attempt: String(item.attempt).substring(0, 32),
      attemptLabel: String(item.attemptLabel).substring(0, 64),
      questionNumber: String(item.questionNumber).substring(0, 32),
      marks: Math.max(1, Math.min(100, Number(item.marks) || 4)),
      chapterName: String(item.chapterName).substring(0, 300),
      topicTag: String(item.topicTag).substring(0, 300),
      questionPreview: String(item.questionText.join(' ')).substring(0, 2900),
      savedAt: new Date().toISOString(),
    };

    if (onToggleQuestionBookmark) {
      onToggleQuestionBookmark(bookmarkPayload);
      return;
    }

    const isAlreadySaved = activeBookmarks.some((b) => b.questionId === bookmarkPayload.questionId);
    const nextList = isAlreadySaved
      ? activeBookmarks.filter((b) => b.questionId !== bookmarkPayload.questionId)
      : [bookmarkPayload, ...activeBookmarks];

    setLocalBookmarks(nextList);
    try {
      localStorage.setItem('practca_bookmarked_questions', JSON.stringify(nextList));
      window.dispatchEvent(new Event('practca_bookmarked_questions_updated'));
    } catch {}

    if (auth.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      const cleanId = `qbook_${bookmarkPayload.questionId}`.replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 128);
      const docRef = doc(db, 'users', uid, 'bookmarkedQuestions', cleanId);
      try {
        if (isAlreadySaved) {
          await deleteDoc(docRef);
        } else {
          await setDoc(docRef, bookmarkPayload);
        }
      } catch (err) {
        console.error('Error syncing question bookmark to Firestore:', err);
      }
    }
  };

  // Sync with backend pre-extracted & auto-synced PDF question bank
  useEffect(() => {
    let active = true;
    fetch('/api/past-papers/bank')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.questions) && data.questions.length > 0) {
          setQuestionBank(data.questions);
        }
      })
      .catch(() => {
        // Fallback to pre-extracted local question bank silently
      });
    return () => {
      active = false;
    };
  }, []);

  // Reset chapter, source, search and pagination when active subject changes
  useEffect(() => {
    setSelectedChapter('ALL');
    setSelectedAttempt('ALL');
    setSearchQuery('');
    setCurrentPage(1);
  }, [activeSubjectCode]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedChapter, selectedAttempt, searchQuery]);

  const toggleRevealAnswer = (questionId: string) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const subjectQuestionsAll = useMemo(
    () => questionBank.filter((q) => q.subjectCode === activeSubjectCode),
    [questionBank, activeSubjectCode]
  );

  // Available chapters for the selected subject
  const subjectChapters = useMemo(() => {
    const baseChapters = SUBJECT_CHAPTERS_MAP[activeSubjectCode] || [];
    const countsByChapter: Record<string, number> = {};
    subjectQuestionsAll.forEach((q) => {
      countsByChapter[q.chapterName] = (countsByChapter[q.chapterName] || 0) + 1;
    });

    const allChapterNames = Array.from(
      new Set([...baseChapters, ...Object.keys(countsByChapter)])
    );

    return allChapterNames.map((name) => ({
      name,
      count: countsByChapter[name] || 0,
    }));
  }, [activeSubjectCode, subjectQuestionsAll]);

  // Available attempts/sources for the current subject
  const availableAttempts = useMemo(() => {
    const present = new Set(subjectQuestionsAll.map((q) => q.attempt));
    const filtered = ATTEMPT_LIST.filter((att) => present.has(att.code));
    return filtered.length > 0 ? filtered : ATTEMPT_LIST;
  }, [subjectQuestionsAll]);

  // Questions filtered by Chapter dropdown, Attempt/Source dropdown, and Keyword Search
  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return subjectQuestionsAll.filter((q) => {
      if (selectedChapter !== 'ALL' && q.chapterName !== selectedChapter) return false;
      if (selectedAttempt !== 'ALL' && q.attempt !== selectedAttempt) return false;
      if (qLower) {
        const hay = `${q.questionNumber} ${q.topicTag} ${q.chapterName} ${q.questionText.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [subjectQuestionsAll, selectedChapter, selectedAttempt, searchQuery]);

  const PAGE_SIZE = 20;
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const meta = SUBJECT_BANK_META[activeSubjectCode];
  const displayGroupLabel =
    caLevel === 'cma_final'
      ? meta.group === 'Group I'
        ? 'Group 3'
        : meta.group === 'Group II'
        ? 'Group 4'
        : meta.group
      : meta.group;
  const downloadAttempt: AttemptCode = selectedAttempt === 'ALL' ? 'May-26' : selectedAttempt;

  return (
    <div className="space-y-6 pb-20">
      {/* Subject Header, Subject Switcher & Source Info / Backend QP/SA Download Bar */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f19] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="font-mono font-bold text-amber-400">{displayGroupLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-slate-300">{meta.paperNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-400">
                {filteredQuestions.length} of {subjectQuestionsAll.length} Questions Shown
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
              <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                {getSubjectShortLabel(meta.code)} — {meta.fullName} Question Bank
              </h2>
            </div>
          </div>

          {/* Source Badge for CMA Workbooks or Backend PDF Download Buttons for CA Past Papers */}
          {isCMACourse ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-semibold shrink-0">
              <span>ICMAI Syllabus 2022 · Official Workbook Bank</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
              <a
                href={`/api/past-papers/download?subject=${encodeURIComponent(
                  meta.code
                )}&attempt=${encodeURIComponent(downloadAttempt)}&type=qp`}
                download={`${CA_CURRICULUM_LEVELS[caLevel].shortName.replace(/\s+/g, '_')}_${meta.code}_${downloadAttempt}_Question_Paper.pdf`}
                className="flex-1 sm:flex-initial min-h-[40px] justify-center inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden"
                title={`Download Official ${meta.code} ${downloadAttempt} Question Paper PDF from Backend`}
              >
                <Download className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">Download QP ({downloadAttempt})</span>
              </a>

              <a
                href={`/api/past-papers/download?subject=${encodeURIComponent(
                  meta.code
                )}&attempt=${encodeURIComponent(downloadAttempt)}&type=sa`}
                download={`${CA_CURRICULUM_LEVELS[caLevel].shortName.replace(/\s+/g, '_')}_${meta.code}_${downloadAttempt}_Suggested_Answer.pdf`}
                className="flex-1 sm:flex-initial min-h-[40px] justify-center inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden"
                title={`Download Official ${meta.code} ${downloadAttempt} Suggested Answer PDF from Backend`}
              >
                <Download className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Download SA ({downloadAttempt})</span>
              </a>
            </div>
          )}
        </div>

        {/* Mobile Collapsible Filter Toggle Bar */}
        <div className="md:hidden pt-3 border-t border-slate-800/80 flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions or topics..."
              className="w-full min-h-[44px] rounded-xl bg-[#070a12] border border-slate-800 focus:border-amber-500/60 pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              mobileFiltersOpen || selectedChapter !== 'ALL' || selectedAttempt !== 'ALL'
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                : 'bg-[#070a12] border-slate-800 text-slate-200'
            }`}
          >
            <Filter className="w-4 h-4 shrink-0" />
            <span>Filters</span>
            {(selectedChapter !== 'ALL' || selectedAttempt !== 'ALL') && (
              <span className="h-2 w-2 rounded-full bg-amber-400" />
            )}
          </button>
        </div>

        {/* Filter Controls: Chapter Dropdown + Source/Attempt Dropdown + Keyword Search */}
        <div
          className={`${
            mobileFiltersOpen ? 'grid' : 'hidden'
          } md:grid pt-3 md:pt-4 md:border-t border-slate-800/80 grid-cols-1 md:grid-cols-12 gap-3 items-end`}
        >
          <div className="md:col-span-5">
            <label
              htmlFor="question-bank-chapter-select"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5"
            >
              <Filter className="w-3.5 h-3.5 text-amber-400" />
              Select Chapter
            </label>
            <select
              id="question-bank-chapter-select"
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full min-h-[44px] rounded-lg bg-[#070a12] border border-slate-800 focus:border-amber-500/60 px-3.5 py-2.5 text-sm text-slate-100 font-medium focus:outline-none cursor-pointer"
            >
              <option value="ALL">
                All Chapters ({subjectQuestionsAll.length} Questions)
              </option>
              {subjectChapters.map((ch) => (
                <option key={ch.name} value={ch.name}>
                  {ch.name} {ch.count > 0 ? `(${ch.count} Question${ch.count > 1 ? 's' : ''})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="question-bank-attempt-select"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              {isCMACourse ? 'Filter by Source / Attempt' : 'Filter by Attempt Year'}
            </label>
            <select
              id="question-bank-attempt-select"
              value={selectedAttempt}
              onChange={(e) => setSelectedAttempt(e.target.value as AttemptCode | 'ALL')}
              className="w-full min-h-[44px] rounded-lg bg-[#070a12] border border-slate-800 focus:border-amber-500/60 px-3.5 py-2.5 text-sm text-slate-100 font-medium focus:outline-none cursor-pointer"
            >
              <option value="ALL">
                {isCMACourse ? 'All Sources & Workbooks' : 'All Attempts (May 2024 – May 2026)'}
              </option>
              {availableAttempts.map((att) => (
                <option key={att.code} value={att.code}>
                  {att.label} ({att.code})
                </option>
              ))}
            </select>
          </div>

          <div className="hidden md:block md:col-span-4">
            <label
              htmlFor="question-bank-search"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Search Questions or Topics
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="question-bank-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search module, section, keyword..."
                className="w-full min-h-[44px] rounded-lg bg-[#070a12] border border-slate-800 focus:border-amber-500/60 pl-9 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Questions & Toggleable Suggested Answers List */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0b0f19] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-200">
            {subjectQuestionsAll.length === 0
              ? 'No workbook or past-paper questions have been uploaded for this subject yet.'
              : 'No extracted questions found for the selected Chapter, Source, or Search filter.'}
          </p>
          {subjectQuestionsAll.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedChapter('ALL');
                  setSelectedAttempt('ALL');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs font-mono text-slate-400">
              <span>
                Showing <strong className="text-slate-200">{(safePage - 1) * PAGE_SIZE + 1}</strong>–
                <strong className="text-slate-200">{Math.min(safePage * PAGE_SIZE, filteredQuestions.length)}</strong> of{' '}
                <strong className="text-amber-400">{filteredQuestions.length}</strong> Questions
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 px-3.5 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <span className="text-slate-300 font-semibold tabular-nums">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 px-3.5 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {paginatedQuestions.map((item) => {
            const isAnswerRevealed = !!revealedAnswers[item.id];
            const isBookmarked = activeBookmarks.some((b) => b.questionId === item.id);

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-800 bg-[#0b0f19] p-4 sm:p-6 space-y-4"
              >
                {/* Question Metadata Header + Bookmark Icon Button */}
                <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-slate-800/80 pb-3.5">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 tabular-nums">
                      <span className="font-semibold text-amber-400">{item.attemptLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-200">{item.questionNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-300">{item.marks} Marks</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-400 font-medium">Chapter: {item.chapterName}</span>
                    </div>

                    <h2 className="text-[15px] sm:text-base font-semibold text-slate-100 leading-snug">
                      {item.topicTag}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookmarkClick(item)}
                    aria-pressed={isBookmarked}
                    title={
                      isBookmarked
                        ? 'Remove question from My Bookmarks in Profile'
                        : 'Save high-priority question to My Bookmarks in Profile'
                    }
                    className={`min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      isBookmarked
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 hover:bg-amber-500/25'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        isBookmarked ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>

                {/* Question Body */}
                <div className="space-y-2.5 text-[14.5px] sm:text-sm text-slate-200 leading-[1.68]">
                  <ul className="space-y-2 list-disc pl-4 sm:pl-5">
                    {item.questionText.map((line, idx) => (
                      <li key={idx} className="text-slate-200">
                        {line}
                      </li>
                    ))}
                  </ul>

                  {item.questionTable && (
                    <div className="pt-2 space-y-1.5">
                      <p className="sm:hidden text-[11px] font-mono text-slate-400">
                        Swipe horizontally to view full table
                      </p>
                      <div className="overflow-x-auto rounded-lg border border-slate-800">
                        <table className="w-full min-w-[460px] text-left border-collapse text-xs sm:text-sm tabular-nums">
                          <thead>
                            <tr className="bg-slate-900/90 text-slate-300">
                              {item.questionTable.headers.map((h, i) => (
                                <th
                                  key={i}
                                  className="py-2.5 px-3 border-b border-r last:border-r-0 border-slate-800 font-semibold whitespace-nowrap"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {item.questionTable.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="bg-[#070a12]/60">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="py-2 px-3 border-r last:border-r-0 border-slate-800 text-slate-200"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Single Reveal Answer Toggle Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleRevealAnswer(item.id)}
                    aria-expanded={isAnswerRevealed}
                    className={`w-full sm:w-auto min-h-[46px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl sm:rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isAnswerRevealed
                        ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    {isAnswerRevealed ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        Hide Answer
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        Reveal Answer
                      </>
                    )}
                  </button>
                </div>

                {/* Revealed Official Suggested Answer */}
                {isAnswerRevealed && (
                  <div className="mt-4 pt-4 border-t border-slate-800 space-y-4 bg-[#070b13] rounded-xl p-3.5 sm:p-5">
                    <div className="text-xs font-semibold text-emerald-400">
                      {isCMACourse ? 'Official ICMAI Workbook Solution' : 'Official ICAI Suggested Answer'} ({item.attemptLabel} · {item.questionNumber})
                    </div>

                    {/* 1. Applicable Statutory Provisions / Standards */}
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-300">
                        {isCMACourse
                          ? '1. ICMAI Workbook Module & Statutory / Standard Reference:'
                          : '1. Applicable Statutory Provisions / Ind AS / Auditing Standards:'}
                      </h3>
                      <ul className="space-y-1.5 list-disc pl-4 sm:pl-5 text-[14px] sm:text-sm text-slate-300 leading-[1.65]">
                        {item.suggestedAnswer.provisionOrStandard.map((p, idx) => (
                          <li key={idx}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    {/* 2. Step-by-Step Computation & Working Notes */}
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-300">
                        2. Step-by-Step Computation & Working Notes:
                      </h3>
                      <ul className="space-y-1.5 list-disc pl-4 sm:pl-5 text-[14px] sm:text-sm text-slate-200 leading-[1.65] tabular-nums">
                        {item.suggestedAnswer.analysisAndWorkings.map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>

                    {/* 3. Computation Table */}
                    {item.suggestedAnswer.computationTable && (
                      <div className="pt-1 space-y-1.5">
                        <p className="sm:hidden text-[11px] font-mono text-slate-400">
                          Swipe horizontally to view full computation
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-slate-800">
                          <table className="w-full min-w-[460px] text-left border-collapse text-xs sm:text-sm tabular-nums">
                            <thead>
                              <tr className="bg-slate-900 text-slate-300">
                                {item.suggestedAnswer.computationTable.headers.map((h, i) => (
                                  <th
                                    key={i}
                                    className="py-2 px-3 border-b border-r last:border-r-0 border-slate-800 font-semibold whitespace-nowrap"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {item.suggestedAnswer.computationTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="bg-[#0b0f19] border-b last:border-b-0 border-slate-800/80">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="py-2 px-3 border-r last:border-r-0 border-slate-800 text-slate-200"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* 4. Final Conclusion */}
                    <div className="pt-2 border-t border-slate-800/80 text-[14px] sm:text-sm text-slate-100 leading-relaxed">
                      <span className="font-semibold text-emerald-400">Conclusion: </span>
                      <span>{item.suggestedAnswer.conclusion}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs font-mono text-slate-400">
              <span>
                Page <strong className="text-slate-200">{safePage}</strong> of <strong className="text-slate-200">{totalPages}</strong> ({filteredQuestions.length} Total Questions)
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 px-4 sm:px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 px-4 sm:px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionBankView;
