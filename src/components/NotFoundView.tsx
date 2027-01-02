/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Home,
  LayoutDashboard,
  Search,
  Target,
  Video,
  Heart,
} from 'lucide-react';
import BrandMark from './BrandMark';
import type { AppViewKey } from './BrandFooter';

interface NotFoundViewProps {
  requestedPath: string;
  onNavigate: (view: AppViewKey) => void;
  onGoBack: () => void;
  onOpenSearch?: () => void;
}

interface QuickDestination {
  view: AppViewKey;
  label: string;
  path: string;
  summary: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}

const WORKSPACE_DESTINATIONS: QuickDestination[] = [
  {
    view: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    summary: 'Daily study hours, exam countdown, and readiness overview',
    keywords: 'home overview stats analytics progress countdown',
    icon: LayoutDashboard,
    featured: true,
  },
  {
    view: 'practice',
    label: 'Practice Arena',
    path: '/practice-arena',
    summary: 'Chapterwise MCQs, case scenarios, and flashcards',
    keywords: 'mcq quiz mock test exam flashcards practice arena',
    icon: Target,
    featured: true,
  },
  {
    view: 'pastpapers',
    label: 'Question Bank',
    path: '/question-bank',
    summary: 'ICAI past papers, suggested answers, and ICMAI workbooks',
    keywords: 'past papers workbooks icai icmai solutions questions',
    icon: FileText,
    featured: true,
  },
  {
    view: 'references',
    label: 'Revision Studio',
    path: '/revision-studio',
    summary: 'Curated revision marathons and chapterwise video playlists',
    keywords: 'videos youtube marathon lectures playlists revision studio',
    icon: Video,
    featured: true,
  },
  {
    view: 'subjects',
    label: 'Knowledge Hub',
    path: '/knowledge-hub',
    summary: 'Syllabus tracker, statutory summaries, and formula sheets',
    keywords: 'syllabus subjects chapters formulas notes knowledge hub',
    icon: BookOpen,
  },
  {
    view: 'tasks',
    label: 'Study Planner',
    path: '/study-planner',
    summary: 'Daily chapter targets, revision schedule, and checklists',
    keywords: 'tasks planner schedule checklist todo targets',
    icon: Calendar,
  },
  {
    view: 'pomodora',
    label: 'Focus Timer',
    path: '/focus-timer',
    summary: 'Distraction-free Pomodoro timer and study room',
    keywords: 'timer pomodoro clock study room focus session',
    icon: Clock,
  },
  {
    view: 'wellbeing',
    label: 'Mind Space',
    path: '/mind-space',
    summary: 'Sleep log, hydration reminders, and calm study breaks',
    keywords: 'wellbeing mind space rest sleep breaks',
    icon: Heart,
  },
  {
    view: 'home',
    label: 'Executive Home',
    path: '/',
    summary: 'Overview landing page and CA / CMA track selector',
    keywords: 'landing home start main',
    icon: Home,
  },
];

export default function NotFoundView({
  requestedPath,
  onNavigate,
  onGoBack,
  onOpenSearch,
}: NotFoundViewProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const normalizedPath = useMemo(() => {
    const clean = (requestedPath || '/404').trim();
    return clean.startsWith('/') ? clean : `/${clean}`;
  }, [requestedPath]);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return WORKSPACE_DESTINATIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query]);

  const featuredRoutes = useMemo(
    () => WORKSPACE_DESTINATIONS.filter((item) => item.featured),
    []
  );

  // Press "/" anywhere on the 404 page to focus the quick-jump bar (Raycast-inspired)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleQuickJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredDestinations.length > 0) {
      onNavigate(filteredDestinations[0].view);
    } else if (onOpenSearch) {
      onOpenSearch();
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#f1f4f9] dark:bg-[#051424] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar Contract: 3 zones (Brand — 4 concise single-line links — 1 primary action) */}
      <header className="w-full border-b border-slate-200 dark:border-[#1c2b3c] bg-white/85 dark:bg-[#081829]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-md"
            aria-label="Go to practACE Home"
          >
            <BrandMark size="xs" showIcon align="left" svgClassName="h-7 sm:h-8 w-auto" />
          </button>

          <nav
            aria-label="Primary recovery navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-amber-500 dark:hover:border-[#EAC15A]"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-amber-500 dark:hover:border-[#EAC15A]"
            >
              Practice Arena
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pastpapers')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-amber-500 dark:hover:border-[#EAC15A]"
            >
              Question Bank
            </button>
            <button
              type="button"
              onClick={() => onNavigate('references')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-amber-500 dark:hover:border-[#EAC15A]"
            >
              Revision Studio
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-[#EAC15A] dark:hover:bg-[#f0ce73] text-white dark:text-[#051424] text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: Two-Column Asymmetric Split (Linear precision + Stripe/Raycast rescue) */}
      <main className="flex-1 flex items-center w-full py-10 sm:py-16">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Editorial Message, Requested Path & Quick-Jump Rescue */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-6"
            >
              {/* Quiet Unboxed Metadata (Zero-Pill Discipline) */}
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="font-mono tabular-nums font-semibold text-amber-700 dark:text-[#EAC15A]">
                  Error 404
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span>Page not found</span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span>CA &amp; CMA Workspace</span>
              </div>

              {/* Balanced Display Headline */}
              <div className="space-y-3.5 max-w-2xl">
                <h1
                  className="font-display font-bold tracking-tight text-slate-950 dark:text-white leading-[1.12]"
                  style={{
                    fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
                    textWrap: 'balance',
                  }}
                >
                  This page isn&apos;t in your study binder.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
                  We couldn&apos;t locate{' '}
                  <code className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-[#122131] text-slate-900 dark:text-amber-200 break-all">
                    {normalizedPath}
                  </code>
                  . The link may have moved or been mistyped, but your revision progress, bookmarks,
                  and study logs are safely intact.
                </p>
              </div>

              {/* Raycast / Stripe-Inspired Quick-Jump Command Bar */}
              <div className="max-w-xl space-y-2">
                <form onSubmit={handleQuickJumpSubmit} className="relative">
                  <Search
                    className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Jump to Dashboard, Practice Arena, Question Bank, or Revision Studio..."
                    aria-label="Search workspace destinations"
                    className="w-full min-h-[46px] pl-10 pr-24 py-2.5 rounded-xl bg-white dark:bg-[#0d1c2d] border border-slate-300 dark:border-[#243447] focus:border-amber-500 dark:focus:border-[#EAC15A] focus:outline-none text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    {query.trim() ? (
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 dark:bg-[#EAC15A] dark:hover:bg-[#f0ce73] text-white dark:text-[#051424] text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Go
                      </button>
                    ) : (
                      <kbd className="hidden sm:inline-block font-mono text-[11px] text-slate-400 dark:text-slate-500 px-1.5 py-0.5 border border-slate-200 dark:border-[#243447] rounded">
                        /
                      </kbd>
                    )}
                  </div>
                </form>

                {/* Instant Filtered Route Suggestions */}
                {query.trim().length > 0 && (
                  <div className="rounded-xl bg-white dark:bg-[#0d1c2d] border border-slate-200 dark:border-[#1c2b3c] divide-y divide-slate-100 dark:divide-[#1c2b3c] overflow-hidden shadow-lg">
                    {filteredDestinations.length > 0 ? (
                      filteredDestinations.map((dest) => {
                        const Icon = dest.icon;
                        return (
                          <button
                            key={dest.view}
                            type="button"
                            onClick={() => onNavigate(dest.view)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-[#122131] transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon className="h-4 w-4 text-amber-600 dark:text-[#EAC15A] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {dest.label}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {dest.summary}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono text-xs text-slate-400 dark:text-slate-500 shrink-0 flex items-center gap-1 group-hover:text-amber-600 dark:group-hover:text-[#EAC15A] transition-colors">
                              <span className="hidden sm:inline">{dest.path}</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-4 py-3.5 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span>No matching workspace route for &ldquo;{query.trim()}&rdquo;.</span>
                        {onOpenSearch && (
                          <button
                            type="button"
                            onClick={onOpenSearch}
                            className="font-semibold text-amber-700 dark:text-[#EAC15A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Search syllabus &amp; chapters
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Row: Single Dominant Primary CTA + Crisp Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-[#EAC15A] dark:hover:bg-[#f0ce73] text-white dark:text-[#051424] text-sm font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span>Return to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onGoBack}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-slate-50 dark:bg-[#0d1c2d] dark:hover:bg-[#122131] border border-slate-300 dark:border-[#243447] text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Go Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Back to Home</span>
                </button>
              </div>
            </motion.section>

            {/* Right Column: Bespoke Architectural Folio Visual + Direct Route Index */}
            <motion.aside
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0d1c2d] border border-slate-200 dark:border-[#1c2b3c] p-6 sm:p-7"
            >
              {/* Custom Minimalist Editorial Illustration: Missing Working Paper / Index Sheet */}
              <div className="pb-6 border-b border-slate-200 dark:border-[#1c2b3c]">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Unindexed Folio
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    HTTP 404
                  </span>
                </div>

                <div className="w-full rounded-xl bg-slate-50 dark:bg-[#081829] border border-slate-200/80 dark:border-[#1c2b3c] p-5 flex items-center justify-center">
                  <svg
                    viewBox="0 0 320 156"
                    className="w-full max-w-[300px] h-auto"
                    role="img"
                    aria-label="Illustration of a missing 404 study folio sheet"
                  >
                    {/* Subtle Architectural Grid Lines */}
                    <g stroke="currentColor" className="text-slate-200 dark:text-[#1c2b3c]" strokeWidth="1">
                      <line x1="20" y1="28" x2="300" y2="28" strokeDasharray="3 4" />
                      <line x1="20" y1="78" x2="300" y2="78" strokeDasharray="3 4" />
                      <line x1="20" y1="128" x2="300" y2="128" strokeDasharray="3 4" />
                    </g>

                    {/* Back Binder Sheet */}
                    <rect
                      x="58"
                      y="24"
                      width="174"
                      height="112"
                      rx="10"
                      className="fill-slate-100 dark:fill-[#122131] stroke-slate-300 dark:stroke-[#2c3d52]"
                      strokeWidth="1.25"
                    />

                    {/* Gold Index Tab on Right Edge */}
                    <path
                      d="M232 42 h20 a5 5 0 0 1 5 5 v22 a5 5 0 0 1 -5 5 h-20 z"
                      className="fill-amber-500/20 dark:fill-[#EAC15A]/20 stroke-amber-600 dark:stroke-[#EAC15A]"
                      strokeWidth="1.25"
                    />
                    <line
                      x1="241"
                      y1="54"
                      x2="249"
                      y2="54"
                      className="stroke-amber-700 dark:stroke-[#EAC15A]"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="241"
                      y1="62"
                      x2="246"
                      y2="62"
                      className="stroke-amber-700 dark:stroke-[#EAC15A]"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    {/* Front Offset Working Paper Sheet */}
                    <rect
                      x="44"
                      y="14"
                      width="174"
                      height="112"
                      rx="10"
                      className="fill-white dark:fill-[#0d1c2d] stroke-slate-300 dark:stroke-[#2c3d52]"
                      strokeWidth="1.5"
                    />

                    {/* Binder Holes */}
                    <circle cx="58" cy="36" r="3" className="fill-slate-200 dark:fill-[#1c2b3c]" />
                    <circle cx="58" cy="70" r="3" className="fill-slate-200 dark:fill-[#1c2b3c]" />
                    <circle cx="58" cy="104" r="3" className="fill-slate-200 dark:fill-[#1c2b3c]" />

                    {/* Tabular 404 Folio Number */}
                    <text
                      x="138"
                      y="72"
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-white font-mono font-bold"
                      style={{ fontSize: '40px', letterSpacing: '0.06em' }}
                    >
                      404
                    </text>

                    {/* Subtle Gold Rule Under 404 */}
                    <line
                      x1="96"
                      y1="86"
                      x2="180"
                      y2="86"
                      className="stroke-amber-600 dark:stroke-[#EAC15A]"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Ruled Content Lines */}
                    <line
                      x1="88"
                      y1="100"
                      x2="162"
                      y2="100"
                      className="stroke-slate-300 dark:stroke-[#2c3d52]"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="88"
                      y1="110"
                      x2="136"
                      y2="110"
                      className="stroke-slate-200 dark:stroke-[#1c2b3c]"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Detached Corner Pointer Indicator */}
                    <circle
                      cx="262"
                      cy="112"
                      r="14"
                      className="fill-white dark:fill-[#0d1c2d] stroke-amber-600 dark:stroke-[#EAC15A]"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <path
                      d="M258 116 L266 108 M261 108 H266 V113"
                      fill="none"
                      className="stroke-amber-700 dark:stroke-[#EAC15A]"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Clean Hairline-Divided Workspace Route Directory (No Nested Cards) */}
              <div className="pt-5 space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 pb-2">
                  Jump directly to a core section
                </p>

                <div className="divide-y divide-slate-200/80 dark:divide-[#1c2b3c]">
                  {featuredRoutes.map((route) => {
                    const Icon = route.icon;
                    return (
                      <button
                        key={route.view}
                        type="button"
                        onClick={() => onNavigate(route.view)}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-md"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="h-4 w-4 text-slate-500 group-hover:text-amber-600 dark:text-slate-400 dark:group-hover:text-[#EAC15A] transition-colors duration-150 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-amber-700 dark:group-hover:text-[#EAC15A] transition-colors duration-150 truncate">
                              {route.label}
                            </span>
                            <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                              {route.summary}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-amber-600 dark:group-hover:text-[#EAC15A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.aside>
          </div>
        </div>
      </main>

      {/* Quiet Single-Row Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-[#1c2b3c] bg-white/60 dark:bg-[#051424]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>practACE · CA &amp; CMA Exam Preparation Workspace</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Study Planner
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pomodora')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Focus Timer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Knowledge Hub
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wellbeing')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Mind Space
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
