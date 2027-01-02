/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import { FocusSession, PracticeAttempt } from '../types';
import { CALevel } from '../data/curriculumLevels';

import BrandMark from './BrandMark';
import CoverflowCarousel, { type CoverflowItem } from './CoverflowCarousel';
import { useStudyBoard } from './studyBoard/StudyBoardProvider';

export type AppViewId =
  | 'home'
  | 'dashboard'
  | 'subjects'
  | 'tasks'
  | 'revision'
  | 'pastpapers'
  | 'practice'
  | 'wellbeing'
  | 'profile'
  | 'peers'
  | 'pomodora'
  | 'references';

interface HomeViewProps {
  onNavigate: (view: AppViewId) => void;
  examDate?: string;
  attemptLabel?: string;
  daysLeft?: number | null;
  caLevel?: CALevel;
  focusSessions?: FocusSession[];
  practiceAttempts?: PracticeAttempt[];
  userName?: string | null;
  onOpenSearch?: () => void;
  onTriggerSignIn?: () => void;
  onTriggerSignOut?: () => void;
  isSigningOut?: boolean;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  hasCourseLevelSelected?: boolean;
  onOpenCourseLevelModal?: () => void;
}

const SESSION_KEY_WELCOME_PLAYED = 'practca_welcome_intro_played_v3';
let hasPlayedWelcomeIntroInMemory = false;

function hasWelcomeIntroAlreadyPlayed(): boolean {
  if (hasPlayedWelcomeIntroInMemory) return true;
  try {
    if (sessionStorage.getItem(SESSION_KEY_WELCOME_PLAYED) === '1') {
      hasPlayedWelcomeIntroInMemory = true;
      return true;
    }
  } catch {}
  return false;
}

function markWelcomeIntroPlayed(): void {
  hasPlayedWelcomeIntroInMemory = true;
  try {
    sessionStorage.setItem(SESSION_KEY_WELCOME_PLAYED, '1');
  } catch {}
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_ONCE = { once: true, amount: 0.14 as const };

type LandingTrackKey = 'final' | 'inter' | 'foundation';

const TRACK_PAPERS: Record<
  LandingTrackKey,
  {
    subtitle: string;
    accentClass: string;
    papers: Array<{ code: string; title: string; highlights: string }>;
  }
> = {
  final: {
    subtitle: 'CA & CMA Final · Group I & Group II Papers',
    accentClass: 'text-[#ffc174]',
    papers: [
      {
        code: 'Paper 1',
        title: 'Financial Reporting (FR)',
        highlights:
          'Ind AS 115 Revenue, Ind AS 116 Leases, Financial Instruments (109/32), Business Combinations (103) & Consolidation (110).',
      },
      {
        code: 'Paper 2',
        title: 'Advanced Financial Management (AFM)',
        highlights:
          'Portfolio Management, Derivatives & Hedging, Forex Exposure, Business Valuation, Mergers & International Finance.',
      },
      {
        code: 'Paper 3',
        title: 'Advanced Auditing & Ethics',
        highlights:
          'Standards on Auditing (SA 200–720), CARO 2020, NBFC & Bank Audits, Group Audit, ESG Assurance & Professional Ethics.',
      },
      {
        code: 'Paper 4',
        title: 'Direct Tax Laws & International Tax',
        highlights:
          'PGBP, Capital Gains, MAT/AMT, Assessment Procedures, Transfer Pricing, DTAA, Non-Resident Taxation & GAAR.',
      },
      {
        code: 'Paper 5',
        title: 'Indirect Tax Laws (GST & Customs)',
        highlights:
          'Supply & RCM, Input Tax Credit Rules, Place & Value of Supply, Demand & Recovery, Appeals, Customs Valuation & FTP.',
      },
      {
        code: 'Paper 6',
        title: 'Integrated Business Solutions (IBS)',
        highlights:
          'Multi-disciplinary open-book case studies combining FR, AFM, Audit, DT, IDT, Corporate Laws & Strategic Costing.',
      },
    ],
  },
  inter: {
    subtitle: 'CA & CMA Intermediate · Group I & Group II Papers',
    accentClass: 'text-[#7bd0ff]',
    papers: [
      {
        code: 'Paper 1',
        title: 'Advanced Accounting',
        highlights:
          'Accounting Standards Framework, Branch & Consolidation, Internal Reconstruction, Buy-Back & Financial Statements.',
      },
      {
        code: 'Paper 2',
        title: 'Corporate & Other Laws',
        highlights:
          'Companies Act 2013 (Incorporation, Share Capital, Charges, Management, Audit), LLP Act, FEMA & General Clauses Act.',
      },
      {
        code: 'Paper 3',
        title: 'Taxation (Income Tax & GST)',
        highlights:
          'Five Heads of Income, Clubbing, Set-Off, Deductions, TDS/TCS, Return Filing, plus GST Supply, ITC & Return Compliance.',
      },
      {
        code: 'Paper 4',
        title: 'Cost & Management Accounting',
        highlights:
          'Material, Labour & Overheads, ABC Costing, Process & Joint Products, Marginal Costing, Standard Costing & Budgets.',
      },
      {
        code: 'Paper 5',
        title: 'Auditing & Ethics',
        highlights:
          'Audit Strategy & Planning, Risk Assessment, Audit Evidence, Sampling, Audit of Financial Items, Bank Audit & Ethics.',
      },
      {
        code: 'Paper 6',
        title: 'Financial Management & Strategic Mgmt.',
        highlights:
          'Cost of Capital, Capital Structure, Leverages, Capital Budgeting, Working Capital, Competitive Analysis & Strategy.',
      },
    ],
  },
  foundation: {
    subtitle: 'CA & CMA Foundation · Core Entry-Level Papers',
    accentClass: 'text-[#56e5a9]',
    papers: [
      {
        code: 'Paper 1',
        title: 'Accounting',
        highlights:
          'Accounting Process, BRS, Inventories, Depreciation, Bills of Exchange, Final Accounts, Partnership & Company Accounts.',
      },
      {
        code: 'Paper 2',
        title: 'Business Laws',
        highlights:
          'Indian Contract Act 1872, Sale of Goods Act 1930, Indian Partnership Act 1932, LLP Act 2008, Companies Act & Negotiable Instruments.',
      },
      {
        code: 'Paper 3',
        title: 'Quantitative Aptitude',
        highlights:
          'Ratio & Proportion, Time Value of Money, Permutations & Combinations, Logical Reasoning, Correlation, Regression & Probability.',
      },
      {
        code: 'Paper 4',
        title: 'Business Economics',
        highlights:
          'Demand & Supply Theory, Production & Cost Curves, Market Price Determination, National Income, Public Finance & Money Markets.',
      },
    ],
  },
};

const LANDING_FAQS = [
  {
    q: 'What is included inside the practACE study space?',
    a: 'practACE brings together a full-cycle study planner with automated 1.5-day pre-exam schedules, an always-on focus timer, R1 to R3 chapter revision logs, a handwritten sticky-note Study Board with Picture-in-Picture mode, curated statutory notes, past papers/RTPs/MTPs, timed MCQ & case practice, and a peer accountability lounge.',
  },
  {
    q: 'How does the Study Board sticky-note wall work while watching lectures?',
    a: 'You can pin formulas, section numbers, amendments, and key limits onto your dot-grid Study Board in multiple shapes, matte paper colours, and handwritten fonts. Pin up to three notes into an always-on-top Picture-in-Picture window so they float above lecture videos or PDFs while staying live-synced with your board.',
  },
  {
    q: 'Does practACE support both CA (ICAI) and CMA (ICMAI) tracks?',
    a: 'Yes. You can switch between CA Foundation, CA Intermediate, CA Final, and CMA Foundation, Intermediate, and Final. Your subjects, revision logs, Study Board subject tags, and practice drills adapt to your active course track.',
  },
  {
    q: 'Is my study progress and Study Board saved across my laptop, tablet, and phone?',
    a: 'Yes. When you sign in to your student account, your revision tracker, study planner, focus logs, bookmarked questions, and Study Board sticky notes sync automatically to the cloud so you can continue from any device.',
  },
  {
    q: 'Is practACE affiliated with ICAI or ICMAI?',
    a: 'practACE is an independent study workspace built for CA and CMA aspirants. It is not affiliated with or endorsed by the Institute of Chartered Accountants of India (ICAI) or the Institute of Cost Accountants of India (ICMAI).',
  },
];

export default function HomeView({
  onNavigate,
  userName,
  onOpenSearch,
  onTriggerSignIn,
  onTriggerSignOut,
  isSigningOut = false,
  darkMode = true,
  onToggleDarkMode,
  hasCourseLevelSelected = true,
  onOpenCourseLevelModal,
}: HomeViewProps) {
  const { openBoard } = useStudyBoard();
  const prefersReducedMotion = !!useReducedMotion();

  const [introPhase, setIntroPhase] = useState<'center' | 'docking' | 'reveal'>(() =>
    hasWelcomeIntroAlreadyPlayed() ? 'reveal' : 'center'
  );
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const [founderImgFailed, setFounderImgFailed] = useState(false);
  const [autoStepIndex, setAutoStepIndex] = useState(0);
  const [hoveredStepIndex, setHoveredStepIndex] = useState<number | null>(null);
  const [activeTrack, setActiveTrack] = useState<LandingTrackKey>('final');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const dockTimerRef = React.useRef<number | null>(null);
  const revealTimerRef = React.useRef<number | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  const clearIntroTimers = () => {
    if (dockTimerRef.current !== null) {
      window.clearTimeout(dockTimerRef.current);
      dockTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  };

  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (hasWelcomeIntroAlreadyPlayed()) {
      setIntroPhase('reveal');
      return;
    }

    setIntroPhase('center');
    clearIntroTimers();

    dockTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('docking');
    }, 7800);

    revealTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('reveal');
    }, 8450);

    return () => {
      clearIntroTimers();
    };
  }, []);

  useEffect(() => {
    if (introPhase !== 'docking') return;
    const timer = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('reveal');
    }, 650);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  useEffect(() => {
    if (prefersReducedMotion || hoveredStepIndex !== null) return;
    const timer = window.setInterval(() => {
      setAutoStepIndex((prev) => (prev + 1) % 4);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, hoveredStepIndex]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setShowScrollTop(y > 480);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSkipIntro = () => {
    clearIntroTimers();
    markWelcomeIntroPlayed();
    if (introPhase === 'center') {
      setIntroPhase('docking');
    } else if (introPhase === 'docking') {
      setIntroPhase('reveal');
    }
  };

  const scrollToCurriculum = (track?: LandingTrackKey) => {
    if (track) setActiveTrack(track);
    window.setTimeout(() => {
      document.getElementById('curriculum-tracks')?.scrollIntoView({ behavior: 'smooth' });
    }, 20);
  };

  const isCenterPhase = introPhase === 'center';
  const isRevealPhase = introPhase === 'reveal';
  const activeStepIndex = hoveredStepIndex ?? autoStepIndex;

  const workflowSteps = [
    {
      title: 'Plan & Schedule',
      sub: 'Daily targets & automated 1.5-day pre-exam plans',
      tag: 'Study Planner',
      icon: 'calendar_today',
      tileClass: 'pa-tile pa-tile-amber',
      tagColor: 'text-[#ffc174]',
      onClick: () => onNavigate('tasks'),
    },
    {
      title: 'Focus & Pin Notes',
      sub: 'Always-on study timer paired with handwritten sticky notes',
      tag: 'Study Desk',
      icon: 'timelapse',
      tileClass: 'pa-tile pa-tile-emerald',
      tagColor: 'text-[#56e5a9]',
      onClick: () => onNavigate('pomodora'),
    },
    {
      title: 'Revise & Practice',
      sub: 'Statutory notes, past papers, MCQs & flashcards',
      tag: 'Library',
      icon: 'menu_book',
      tileClass: 'pa-tile pa-tile-sky',
      tagColor: 'text-[#7bd0ff]',
      onClick: () => onNavigate('practice'),
    },
    {
      title: 'Track R1–R3 Cycles',
      sub: 'Chapter completion logs synced across devices',
      tag: 'Cloud Sync',
      icon: 'insights',
      tileClass: 'pa-tile pa-tile-amber',
      tagColor: 'text-[#ffc174]',
      onClick: () => onNavigate('revision'),
    },
  ];

  const coverflowItems: CoverflowItem[] = [
    {
      title: 'Study Board Sticky Wall',
      badge: 'PiP & Cloud Sync',
      description:
        'Pin handwritten sticky notes for formulas, sections, and amendments on a dot-grid board with always-on-top Picture-in-Picture.',
      footerLabel: 'Open Study Board',
      icon: 'sticky_note_2',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => openBoard(),
    },
    {
      title: 'Focus Timer & Study Overlay',
      badge: 'Real-Time Sync',
      description:
        'Track actual study hours alongside lectures with an always-on timer that auto-logs your revision progress.',
      footerLabel: 'Open Study Desk',
      icon: 'timelapse',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => onNavigate('pomodora'),
    },
    {
      title: 'Adaptive Study Planner',
      badge: 'Auto Roadmap',
      description:
        'Schedule daily targets and auto-generate your 1.5-day pre-exam revision plan directly from your exam dates.',
      footerLabel: 'Open Study Planner',
      icon: 'calendar_today',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => onNavigate('tasks'),
    },
    {
      title: 'Multi-Stage Revision Tracker',
      badge: 'Baseline to R3',
      description:
        'Track chapter completion across initial study and three full revision cycles for every paper.',
      footerLabel: 'Open Study Reports',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald',
      onClick: () => onNavigate('revision'),
    },
    {
      title: 'Statutory Notes & Video Vault',
      badge: 'Curated Library',
      description:
        'Review concise statutory summaries paired with chapter-wise faculty revision lectures in one place.',
      footerLabel: 'Open Library',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => onNavigate('references'),
    },
    {
      title: 'Past Paper & RTP Archive',
      badge: 'Chapter-Indexed',
      description:
        'Practice Past Papers, RTPs, and MTPs with priority bookmarking for calm exam-eve review.',
      footerLabel: 'Browse Question Bank',
      icon: 'library_books',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky',
      onClick: () => onNavigate('pastpapers'),
    },
    {
      title: 'Timed Practice Arena',
      badge: 'Exam Simulation',
      description:
        'Build exam speed with timed MCQs, case scenarios, and daily answer-writing drills.',
      footerLabel: 'Start Practising',
      icon: 'history_edu',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky',
      onClick: () => onNavigate('practice'),
    },
    {
      title: 'Instant Syllabus Search',
      badge: 'Quick Lookup',
      description:
        'Jump directly to any Accounting or Auditing Standard, tax section, or chapter across your syllabus.',
      footerLabel: 'Search Syllabus',
      icon: 'search',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky',
      onClick: () => (onOpenSearch ? onOpenSearch() : onNavigate('subjects')),
    },
    {
      title: 'Mind Space & Peer Lounge',
      badge: 'Balanced Pace',
      description:
        'Sustain daily momentum with guided rest timers, sleep logs, and an accountability peer lounge.',
      footerLabel: 'Open Mind Space',
      icon: 'self_improvement',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald',
      onClick: () => onNavigate('wellbeing'),
    },
  ];

  const quickLaunchCards = [
    {
      meta: 'Live · Handwritten Wall & PiP',
      metaColor: 'text-[#ffc174]',
      title: 'Study Board Sticky Wall',
      detail:
        'Replace desk sticky notes with matte paper notes in four shapes, handwritten fonts, subject tags, and a floating Picture-in-Picture window.',
      cta: 'Open Study Board',
      onClick: () => openBoard(),
    },
    {
      meta: 'Live · CA & CMA Tracks',
      metaColor: 'text-[#7bd0ff]',
      title: 'Foundation, Inter & Final Syllabus',
      detail:
        'Chapter-wise coverage across all ICAI and ICMAI stages with statutory summaries, past papers, RTPs, and R1–R3 logs.',
      cta: 'Explore Syllabus Tracks',
      onClick: () => scrollToCurriculum('final'),
    },
    {
      meta: 'Live · Speed & Accuracy',
      metaColor: 'text-[#56e5a9]',
      title: 'Timed Practice & Mock Arena',
      detail:
        'Practise multi-question case scenarios, chapter MCQs, and timed writing drills with progress saved across devices.',
      cta: 'Launch Practice Arena',
      onClick: () => onNavigate('practice'),
    },
  ];

  const preparationPhases = [
    {
      num: '01',
      phase: 'First Read',
      accent: 'text-[#ffc174]',
      title: 'Foundation & Syllabus Completion',
      desc: 'Complete lectures and core concepts with daily chapter targets, centralized notes, and your wall sticky board.',
      points: [
        'Always-on focus timer alongside lectures',
        'Chapter-wise statutory notes & sticky wall',
      ],
    },
    {
      num: '02',
      phase: 'R1–R3 Cycles',
      accent: 'text-[#7bd0ff]',
      title: 'Revision Cycles & Practice',
      desc: 'Strengthen recall through structured R1–R3 revision logs, past papers, MCQs, and timed writing drills.',
      points: [
        'Auto-synced R1–R3 chapter revision tracker',
        'Bookmarked high-priority past paper questions',
      ],
    },
    {
      num: '03',
      phase: 'Exam Window',
      accent: 'text-[#56e5a9]',
      title: '1.5-Day Final Sprint',
      desc: 'Execute the final 36 hours before each exam with pre-planned chapter time blocks and pinned formula reminders.',
      points: [
        'Auto-allocated 1.5-day pre-exam schedules',
        'Pinned PiP formula notes & guided rest timers',
      ],
    },
  ];

  const currentTrackData = TRACK_PAPERS[activeTrack];

  return (
    <div
      className={`pa-landing ${
        darkMode ? 'pa-landing-dark' : ''
      } relative flex flex-col w-full font-sans antialiased selection:bg-[#E0A33A] selection:text-[#04152B] overflow-x-clip max-w-full transition-colors duration-200 ${
        !isRevealPhase ? 'app-min-dvh app-max-dvh overflow-y-hidden' : 'app-min-dvh'
      }`}
    >
      {/* Top Scroll Progress Hairline */}
      {isRevealPhase && (
        <motion.div
          style={{ scaleX: smoothScrollProgress, transformOrigin: '0% 50%' }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#E0A33A] via-[#fde68a] to-[#C98E27] z-[80] pointer-events-none"
        />
      )}

      {/* Subtle Ambient Breathing Halo */}
      <div
        aria-hidden="true"
        className="pa-ambient-glow pointer-events-none fixed top-[-14%] left-1/2 -translate-x-1/2 w-[min(64rem,95vw)] h-[28rem] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(224,163,58,0.14),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(224,163,58,0.12),transparent_68%)] z-0"
      />

      {/* Full-Screen Intro Curtain (Shown Automatically on First Open) */}
      <div
        onClick={!isRevealPhase ? handleSkipIntro : undefined}
        className={`welcome-intro-curtain fixed inset-0 z-[90] bg-[#030916] transition-opacity duration-700 ease-out ${
          isRevealPhase ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-pointer'
        }`}
        aria-hidden="true"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(36rem,92vw)] h-[min(36rem,92vw)] rounded-full bg-[#EAC15A]/[0.06] blur-3xl pointer-events-none" />
        {!isRevealPhase && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkipIntro();
            }}
            className="welcome-skip-btn absolute bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] sm:bottom-8 sm:right-8 px-4 py-2.5 text-xs font-medium text-[#94a3b8] hover:text-[#f8fafc] bg-[#0d1c2d]/90 hover:bg-[#122131] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Skip Intro
          </button>
        )}
      </div>

      {/* Top Header Bar (Matches practace.in — No Study Board icon here) */}
      <div
        onClick={!isRevealPhase ? handleSkipIntro : undefined}
        className={`relative z-[100] w-full pt-[max(1.25rem,env(safe-area-inset-top,0px))] sm:pt-7 pb-3 sm:pb-4 px-4 sm:px-10 lg:px-14 xl:px-20 flex flex-col items-center justify-center transition-colors duration-500 ${
          isRevealPhase ? 'bg-transparent' : 'welcome-intro-playing bg-transparent cursor-pointer'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto relative flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <div
            className={`flex flex-col items-center justify-center transition-transform duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isCenterPhase ? 'translate-y-[18dvh] sm:translate-y-[26dvh]' : 'translate-y-0'
            }`}
          >
            <div
              className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col items-center ${
                isCenterPhase
                  ? 'max-h-16 opacity-100 mb-2 sm:mb-3'
                  : 'max-h-0 opacity-0 mb-0 pointer-events-none'
              }`}
            >
              <span className="welcome-intro-heading text-base sm:text-lg md:text-xl font-medium tracking-[0.04em] text-[#e2e8f0] antialiased">
                Welcome to
              </span>
            </div>

            <div className="flex items-center justify-center max-w-full">
              <BrandMark
                showIcon
                showTagline
                animated={!isRevealPhase}
                align="center"
                onClick={!isRevealPhase ? handleSkipIntro : undefined}
                svgClassName={`transition-[height] duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-w-[90vw] ${
                  isCenterPhase
                    ? 'h-20 sm:h-32 md:h-40 lg:h-48'
                    : 'h-14 sm:h-16 md:h-[72px]'
                }`}
              />
            </div>
          </div>

          {/* Right Header Controls (Glass Pill + Amber CTA) */}
          <div
            className={`sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 flex items-center gap-2.5 transition-all duration-500 ${
              isRevealPhase
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDarkMode();
                }}
                className="pa-glass-pill h-11 px-4 rounded-xl border text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 text-[#04152b] dark:text-[#F8FAFC]"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={darkMode ? 'light' : 'dark'}
                    initial={prefersReducedMotion ? false : { rotate: -35, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { rotate: 35, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className="material-symbols-outlined text-[18px] text-[#7c2d08] dark:text-[#f59e0b]"
                  >
                    {darkMode ? 'light_mode' : 'dark_mode'}
                  </motion.span>
                </AnimatePresence>
                <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
              </button>
            )}

            {userName ? (
              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate('dashboard');
                  }}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="pa-amber-btn bg-[#E0A33A] text-[#04152B] h-11 px-4 sm:px-5 rounded-xl text-[13px] font-extrabold flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Dashboard</span>
                  <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </motion.button>

                {onTriggerSignOut && (
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTriggerSignOut();
                    }}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="pa-glass-pill h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 !text-rose-700 dark:!text-rose-300"
                  >
                    <span className="material-symbols-outlined text-[17px]">logout</span>
                    <span className="hidden sm:inline">
                      {isSigningOut ? 'Signing out...' : 'Sign Out'}
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTriggerSignIn) {
                    onTriggerSignIn();
                  } else {
                    onNavigate('dashboard');
                  }
                }}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="pa-amber-btn bg-[#E0A33A] text-[#04152B] h-11 px-5 rounded-xl text-[13px] font-extrabold flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Sign In</span>
                <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-1">
                  arrow_forward
                </span>
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Main Landing Content */}
      <div
        className={`flex flex-col w-full transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isRevealPhase
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-8 pointer-events-none'
        }`}
      >
        {/* SECTION 1: Centered Editorial Hero + 4-Step Interactive Workflow Panel + 3-Col Highlights */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 pt-5 sm:pt-8 pb-12 sm:pb-16">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-9 sm:gap-11">
            <div className="w-full flex flex-col items-center text-center gap-4 sm:gap-5">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.04, ease: EASE_OUT_EXPO }}
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[14px] sm:text-[15px] font-bold tracking-wide max-w-full"
              >
                <span className="text-[#56e5a9]">Now Open · CA &amp; CMA Study Workspace</span>
                <span
                  className="hidden sm:inline text-[#5c3d1e] dark:text-white/35"
                  aria-hidden="true"
                >
                  /
                </span>
                <span className="text-[#ffc174]">
                  Planner · Revision Logs · Practice · Study Board
                </span>
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="w-full max-w-5xl mx-auto text-balance text-[30px] leading-[1.14] min-[390px]:text-[34px] sm:text-[44px] lg:text-[52px] lg:leading-[1.1] font-extrabold tracking-[-0.03em]"
              >
                <span className="pa-hero-headline-text sm:block">
                  Plan revisions, practise past papers, and
                </span>{' '}
                <span className="pa-hero-headline-text sm:block">
                  stay focused in one calm study space.
                </span>
                <span className="pa-hero-accent-text block mt-2">
                  Built for CA Foundation, Inter, Final &amp; CMA.
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.16, ease: EASE_OUT_EXPO }}
                className="text-[16.5px] sm:text-[18px] font-medium leading-[1.68] text-[#dce6f4] max-w-[1000px] mx-auto text-balance"
              >
                Schedule realistic{' '}
                <strong className="text-[#F8FAFC] font-bold">daily study targets</strong>, track
                your{' '}
                <strong className="text-[#F8FAFC] font-bold">R1–R3 revision cycles</strong>, pin
                handwritten formulas on your{' '}
                <strong className="text-[#F8FAFC] font-bold">Study Board</strong>, and drill{' '}
                <strong className="text-[#F8FAFC] font-bold whitespace-nowrap">
                  past papers &amp; MCQs.
                </strong>
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.54, delay: 0.22, ease: EASE_OUT_EXPO }}
                className="flex flex-col items-center gap-3.5 pt-2 w-full"
              >
                <motion.button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.018 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="pa-amber-btn bg-[#E0A33A] text-[#04152B] w-full sm:w-auto sm:min-w-[270px] h-[54px] px-9 rounded-xl text-[16px] sm:text-[16.5px] font-extrabold flex items-center justify-center gap-2.5 group cursor-pointer whitespace-nowrap"
                >
                  <span>Enter Study Space</span>
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </motion.button>

                <p className="text-[15px] sm:text-[16px] font-medium leading-[1.64] text-[#dce6f4] max-w-3xl mx-auto text-balance">
                  Opens your Dashboard — explore your planner, revision library, and handwritten
                  Study Board right away, or sign in to sync progress across devices.
                </p>

                {!hasCourseLevelSelected && onOpenCourseLevelModal && (
                  <div className="mt-2 w-full max-w-2xl pa-glass-panel rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                    <div className="text-xs sm:text-[13px] leading-relaxed">
                      <span className="font-bold text-[#ffc174]">
                        Personalize your syllabus in 10 seconds:
                      </span>{' '}
                      <span className="text-[#dce6f4]">
                        Pick CA (ICAI) or CMA (ICMAI) and your level to unlock tailored subjects
                        and MCQs.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenCourseLevelModal}
                      className="pa-amber-btn px-4 h-10 rounded-xl bg-[#E0A33A] hover:bg-[#C98E27] text-[#04152B] font-extrabold text-xs whitespace-nowrap cursor-pointer transition-colors shrink-0"
                    >
                      Select Track
                    </button>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Interactive 4-Step Workflow Glass Panel */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.26, ease: EASE_OUT_EXPO }}
              className="w-full max-w-5xl mx-auto"
            >
              <div
                onMouseLeave={() => setHoveredStepIndex(null)}
                className="w-full pa-glass-panel rounded-2xl border p-5 sm:p-7 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-300/45 dark:border-white/12">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-[21px] text-[#ffc174]">
                      route
                    </span>
                    <span className="text-[16.5px] sm:text-[17.5px] font-extrabold text-[#F8FAFC] tracking-[-0.01em]">
                      How You Prepare Here
                    </span>
                  </div>
                  <span className="text-[13.5px] sm:text-[14px] font-bold text-[#56e5a9] shrink-0">
                    4-Step Workflow
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {workflowSteps.map((step, idx) => {
                    const isActive = !prefersReducedMotion && activeStepIndex === idx;
                    return (
                      <li key={step.title} className="flex">
                        <motion.button
                          type="button"
                          data-active={isActive ? 'true' : 'false'}
                          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          onClick={step.onClick}
                          onMouseEnter={() => setHoveredStepIndex(idx)}
                          className="pa-prep-cell relative overflow-hidden w-full p-4.5 sm:p-5 rounded-xl border flex items-start gap-4 text-left transition-colors duration-200 cursor-pointer group"
                        >
                          {isActive && (
                            <motion.span
                              layoutId="prep-active-indicator"
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : { type: 'spring', stiffness: 380, damping: 32 }
                              }
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-[#E0A33A] via-[#f59e0b] to-[#d97706]"
                            />
                          )}
                          <div className={`w-12 h-12 rounded-xl shrink-0 ${step.tileClass}`}>
                            <span className="material-symbols-outlined text-[22px]">
                              {step.icon}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[16.5px] font-extrabold text-[#F8FAFC] leading-snug truncate group-hover:text-[#ffc174] transition-colors">
                                {step.title}
                              </span>
                              <span
                                className={`text-[13px] font-bold shrink-0 whitespace-nowrap ${step.tagColor}`}
                              >
                                {step.tag}
                              </span>
                            </div>
                            <p className="text-[15px] sm:text-[15.5px] font-medium text-[#dce6f4] leading-[1.58]">
                              {step.sub}
                            </p>
                          </div>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>

            {/* 3-Column Hairline-Divided Key Highlights Strip */}
            <div className="w-full max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 border-t border-slate-300/50 dark:border-white/12 pt-6 gap-6 sm:gap-0 sm:divide-x divide-slate-300/50 dark:divide-white/12">
              {[
                {
                  title: 'Full-Cycle Roadmap',
                  sub: 'Day 1 syllabus coverage to final 1.5-day sprint',
                  icon: 'auto_stories',
                  iconColor: 'text-[#ffc174]',
                },
                {
                  title: 'Auto-Synced Logs',
                  sub: 'Focus timer & Study Board saved across devices',
                  icon: 'fact_check',
                  iconColor: 'text-[#56e5a9]',
                },
                {
                  title: 'Exam-Style Drills',
                  sub: 'Past papers, RTPs, MCQs & handwritten sticky notes',
                  icon: 'style',
                  iconColor: 'text-[#7bd0ff]',
                },
              ].map((highlight, idx) => (
                <motion.div
                  key={highlight.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.3 + idx * 0.05, ease: EASE_OUT_EXPO }}
                  className={`flex items-start gap-3 text-left ${
                    idx === 0 ? 'sm:pr-7' : idx === 1 ? 'sm:px-7' : 'sm:pl-7'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] mt-0.5 shrink-0 ${highlight.iconColor}`}
                  >
                    {highlight.icon}
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-[16px] font-extrabold text-[#F8FAFC] leading-snug">
                      {highlight.title}
                    </span>
                    <span className="text-[15px] font-medium text-[#dce6f4] leading-[1.58]">
                      {highlight.sub}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: Signature 3D Coverflow Folder-Tab Carousel (from practace.in) */}
        <section
          id="features-grid"
          className="relative z-10 w-full overflow-x-clip px-4 sm:px-10 lg:px-14 xl:px-20 py-12 sm:py-16 bg-transparent"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
              className="flex flex-col text-left mb-8 sm:mb-10 gap-2.5 max-w-3xl"
            >
              <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#56e5a9]">
                Available Now Inside practACE
              </p>
              <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.14] font-extrabold text-[#F8FAFC] tracking-[-0.025em] text-balance">
                What You Get Inside the Study Space
              </h2>
              <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.66] text-[#dce6f4]">
                Every essential tool to pin handwritten sticky notes, plan daily targets, and track
                exactly what remains before your exam. Hover any card to pause, drag to browse, or
                click the centered card to jump straight in.
              </p>
            </motion.div>

            <CoverflowCarousel
              ariaLabel="What You Get Inside the Study Space"
              prefersReducedMotion={prefersReducedMotion}
              statusVariant="live"
              pauseMs={3100}
              items={coverflowItems}
            />
          </div>
        </section>

        {/* SECTION 3: 3-Column Quick-Launch Feature Blocks (Featuring Study Board Sticky Wall) */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-12 bg-transparent">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
            className="max-w-7xl mx-auto space-y-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#56e5a9] block">
                  Jump Right In
                </span>
                <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[#F8FAFC] tracking-[-0.02em] leading-tight">
                  Choose Your Study Wall, Track, or Practice Arena
                </h2>
              </div>
              <span className="text-[15px] font-semibold text-[#dce6f4]">
                Free for students · Progress syncs across phone and laptop
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {quickLaunchCards.map((card) => (
                <motion.button
                  key={card.title}
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  onClick={card.onClick}
                  className="pa-glass-panel rounded-2xl border p-6 sm:p-7 flex flex-col items-start justify-between text-left gap-4 cursor-pointer group transition-colors hover:border-amber-500/45 dark:hover:border-amber-400/45"
                >
                  <div className="space-y-2.5">
                    <span className={`text-[13.5px] font-bold tracking-wide block ${card.metaColor}`}>
                      {card.meta}
                    </span>
                    <span className="text-[18.5px] sm:text-[20px] font-extrabold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors leading-snug block">
                      {card.title}
                    </span>
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#dce6f4] leading-[1.64] block">
                      {card.detail}
                    </span>
                  </div>
                  <div className="w-full pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors">
                    <span>{card.cta}</span>
                    <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </section>

        {/* SECTION 4: Interactive Curriculum Track Switcher (Exact practace.in Morphing Switcher) */}
        <section
          id="curriculum-tracks"
          className="relative z-10 py-10 sm:py-14 px-4 sm:px-10 lg:px-14 xl:px-20"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
            className="max-w-7xl mx-auto pa-glass-panel rounded-3xl border p-6 sm:p-9 lg:p-11 space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between text-left gap-5">
              <div className="space-y-2 max-w-2xl">
                <p className="flex flex-wrap items-center gap-2 text-[14px] sm:text-[15px] font-bold tracking-wide">
                  <span className="text-[#ffc174]">Full CA &amp; CMA Syllabus</span>
                  <span
                    className="text-[#5c3d1e] dark:text-white/35"
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <span
                    key={activeTrack}
                    className={`pa-subject-pill-morph ${currentTrackData.accentClass}`}
                  >
                    {currentTrackData.subtitle}
                  </span>
                </p>
                <h2 className="text-[26px] sm:text-[34px] font-extrabold tracking-[-0.025em] leading-[1.15] text-[#F8FAFC] text-balance">
                  Structured Across Every CA &amp; CMA Stage
                </h2>
                <p className="text-[16px] sm:text-[17.5px] font-medium leading-[1.64] text-[#dce6f4]">
                  Switch between Final, Intermediate, and Foundation to preview the papers covered
                  inside your workspace.
                </p>
              </div>

              {/* Spring-Animated Track Switcher */}
              <div
                role="tablist"
                aria-label="Switch curriculum stage"
                className="pa-surface inline-flex items-center gap-1 p-1 rounded-2xl border select-none shrink-0 self-start md:self-end"
              >
                {(
                  [
                    { id: 'final', label: 'Final' },
                    { id: 'inter', label: 'Intermediate' },
                    { id: 'foundation', label: 'Foundation' },
                  ] as const
                ).map((tab) => {
                  const active = activeTrack === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTrack(tab.id)}
                      className={`relative px-4 h-10 rounded-xl text-[13px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? '!text-[#04152B]'
                          : 'text-[#1e293b] dark:text-[#dce6f4] hover:text-[#04152B] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="landing-track-switcher"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 430, damping: 29, mass: 0.85 }
                          }
                          className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#f6c866] via-[#E0A33A] to-[#d99526] ring-1 ring-amber-900/25 overflow-hidden"
                        >
                          <span className="absolute inset-x-2 top-0.5 h-px rounded-full bg-white/55 pointer-events-none" />
                        </motion.span>
                      )}
                      <span
                        className={`relative z-10 ${
                          active ? '!text-[#04152B]' : ''
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTrack}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 text-left"
              >
                {currentTrackData.papers.map((paper) => (
                  <button
                    key={paper.code + paper.title}
                    type="button"
                    onClick={() => onNavigate('subjects')}
                    className="border-t border-slate-300/55 dark:border-white/14 pt-4 flex flex-col items-start gap-2 text-left group cursor-pointer"
                  >
                    <span className="text-[12.5px] font-bold text-[#ffc174]">{paper.code}</span>
                    <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors leading-snug">
                      {paper.title}
                    </h3>
                    <p className="text-[15.5px] font-medium text-[#dce6f4] leading-[1.64]">
                      {paper.highlights}
                    </p>
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </section>

        {/* SECTION 5: Three-Phase Study Structure (Exact practace.in Monospace Step Cards) */}
        <section
          id="preparation-phases"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-14"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="max-w-7xl mx-auto space-y-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-left">
              <div className="space-y-2.5 max-w-3xl">
                <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#ffc174]">
                  Preparation Roadmap
                </p>
                <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-extrabold text-[#F8FAFC] tracking-[-0.025em] leading-[1.14] text-balance">
                  Three-Phase Study Structure
                </h2>
                <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.68] text-[#dce6f4]">
                  A clear progression from initial syllabus coverage through R1–R3 revisions to your
                  final 1.5-day exam sprint.
                </p>
              </div>
              <p className="text-[14.5px] font-bold text-[#cbd5e1] shrink-0">
                First Read · R1–R3 Cycles · 1.5-Day Sprint
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch text-left">
              {preparationPhases.map((phase) => (
                <div
                  key={phase.num}
                  className="pa-glass-panel pa-card-lift rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-mono tabular-nums text-2xl font-extrabold ${phase.accent}`}
                      >
                        {phase.num}
                      </span>
                      <span className={`text-[14px] font-bold tracking-wide ${phase.accent}`}>
                        {phase.phase}
                      </span>
                    </div>
                    <h3 className="text-[19px] sm:text-[20px] leading-[1.3] font-extrabold text-[#F8FAFC]">
                      {phase.title}
                    </h3>
                    <p className="text-[15.5px] sm:text-[16px] font-medium leading-[1.64] text-[#dce6f4]">
                      {phase.desc}
                    </p>
                  </div>

                  <ul className="pt-4 border-t border-slate-300/45 dark:border-white/[0.1] space-y-2 text-[15px] font-medium text-[#dce6f4] list-disc pl-5">
                    {phase.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* SECTION 6: About the Founder (Exact practace.in Asymmetric Editorial Portrait Grid) */}
        <section
          id="founder-story"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-14"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.64, ease: EASE_OUT_EXPO }}
              className="pa-glass-panel rounded-3xl border p-7 sm:p-10 lg:p-12"
            >
              <div className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)] md:grid-cols-[13.5rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] gap-7 sm:gap-10 lg:gap-12 items-center">
                <div className="flex flex-col items-center sm:items-start">
                  <div
                    className={`relative w-44 h-56 sm:w-48 sm:h-60 lg:w-56 lg:h-[272px] rounded-2xl border overflow-hidden flex flex-col items-center justify-center shrink-0 ${
                      darkMode
                        ? 'bg-gradient-to-b from-[#122131]/85 to-[#071320]/90 border-white/18 backdrop-blur-xl'
                        : 'bg-gradient-to-b from-[#fff8eb]/95 to-[#ffe9c7]/90 border-amber-800/30 backdrop-blur-xl'
                    }`}
                  >
                    {!founderImgFailed && (
                      <img
                        src="/founder-photo.jpg"
                        alt="Founder of practACE"
                        width={224}
                        height={272}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={() => setFounderImgLoaded(true)}
                        onError={() => {
                          setFounderImgLoaded(false);
                          setFounderImgFailed(true);
                        }}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                          founderImgLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    )}
                    {!founderImgLoaded && (
                      <div className="p-5 flex flex-col items-center justify-center text-center gap-2.5">
                        <span className="material-symbols-outlined text-[34px] text-[#7c2d08] dark:text-[#f59e0b]">
                          person
                        </span>
                        <div className="space-y-0.5">
                          <span className="text-sm font-bold text-[#F8FAFC] block">
                            Founder Portrait
                          </span>
                          <span className="text-sm font-medium text-[#dce6f4] block">
                            Creator, practACE
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col space-y-4 text-center sm:text-left min-w-0">
                  <p className="text-[14px] sm:text-[15px] font-bold text-[#f59e0b] tracking-wide">
                    About the Founder
                  </p>
                  <h3 className="text-[24px] sm:text-[28px] lg:text-[32px] leading-[1.2] font-extrabold text-[#F8FAFC] tracking-[-0.02em] text-balance">
                    Built from firsthand experience of preparing for professional exams.
                  </h3>
                  <blockquote className="text-[16.5px] sm:text-[18.5px] font-medium leading-[1.72] text-[#dce6f4] max-w-4xl">
                    &ldquo;During my own exam preparation, I saw how much time and energy gets lost
                    juggling separate spreadsheets, scattered revision videos, desk sticky notes,
                    and last-minute 1.5-day plans. I built{' '}
                    <strong className="text-[#F8FAFC] font-bold">practACE</strong> so fellow
                    students can focus on understanding concepts, revising on time, and practising
                    questions within one calm study space.&rdquo;
                  </blockquote>
                  <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-4">
                    <span className="text-[15px] font-extrabold text-[#F8FAFC]">
                      Founder &amp; Creator, practACE
                    </span>
                    <button
                      type="button"
                      onClick={() => openBoard()}
                      className="text-[14px] font-bold text-[#ffc174] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Try the Study Board</span>
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 7: Frequently Asked Questions (Exact practace.in Animated Accordion) */}
        <section
          id="landing-faq"
          className="relative z-10 py-10 sm:py-14 px-4 sm:px-10 lg:px-14 xl:px-20"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
            className="max-w-5xl mx-auto space-y-7"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between text-left gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#ffc174]">
                  Common Questions
                </p>
                <h2 className="text-[28px] sm:text-[36px] font-extrabold text-[#F8FAFC] tracking-[-0.025em] leading-[1.15] text-balance">
                  Frequently Asked Questions
                </h2>
                <p className="text-[16px] sm:text-[17.5px] font-medium text-[#dce6f4] leading-[1.64]">
                  Quick answers about the study workspace, handwritten Study Board sticky notes,
                  and saving progress across devices.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToCurriculum('final')}
                  className="text-[#7bd0ff] hover:underline text-[14.5px] font-bold cursor-pointer"
                >
                  CA &amp; CMA Syllabus
                </button>
                <button
                  type="button"
                  onClick={() => openBoard()}
                  className="text-[#ffc174] hover:underline text-[14.5px] font-bold cursor-pointer"
                >
                  Open Study Board
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-300/50 dark:divide-white/12 border-t border-b border-slate-300/50 dark:border-white/12">
              {LANDING_FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-[16.5px] sm:text-[18px] font-bold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors leading-snug">
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 90 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 400, damping: 28 }
                        }
                        className="shrink-0 inline-flex items-center justify-center text-[#7c2d08] dark:text-[#f59e0b]"
                      >
                        <span className="material-symbols-outlined text-[21px]">
                          chevron_right
                        </span>
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="faq-body"
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pr-8 text-[15.5px] sm:text-[16.5px] font-medium text-[#dce6f4] leading-[1.7] text-left max-w-4xl">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* SECTION 8: Closing CTA Glass Banner (Exact practace.in style) */}
        <section className="relative z-10 pt-4 pb-16 sm:pb-20 px-4 sm:px-10 lg:px-14 xl:px-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
            className="max-w-7xl mx-auto pa-glass-panel rounded-3xl border p-7 sm:p-10 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-7 text-left"
          >
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#ffc174]">
                Free for CA &amp; CMA Students
              </p>
              <h2 className="text-[28px] sm:text-[34px] lg:text-[38px] leading-[1.15] font-extrabold text-[#F8FAFC] tracking-[-0.025em] text-balance">
                Start preparing in one calm study space
              </h2>
              <p className="text-[16px] sm:text-[17.5px] font-medium text-[#dce6f4] leading-[1.64]">
                Organize your study schedule, pin handwritten formulas on your Study Board, and
                practise past papers with your progress saved across devices.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              onClick={() => onNavigate('dashboard')}
              className="pa-amber-btn w-full sm:w-auto px-8 h-14 rounded-xl bg-[#E0A33A] hover:bg-[#C98E27] text-[#04152B] text-[16px] font-extrabold inline-flex items-center justify-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 group"
            >
              <span>Open Study Space</span>
              <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </motion.button>
          </motion.div>
        </section>
      </div>

      {/* Floating Scroll-to-Top Pill (practace.in style) */}
      <AnimatePresence>
        {isRevealPhase && showScrollTop && (
          <motion.button
            type="button"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.92 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            title="Back to top"
            className="pa-landing-scroll-top pa-glass-pill fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-[70] w-11 h-11 rounded-xl border flex items-center justify-center text-[#04152b] dark:text-[#ffc174] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
