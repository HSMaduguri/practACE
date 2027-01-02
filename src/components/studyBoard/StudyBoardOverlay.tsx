import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Circle,
  MessageSquare,
  Minus,
  Pin,
  Plus,
  RectangleHorizontal,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import {
  MAX_PINNED_NOTES,
  NOTE_COLOR_LIST,
  NOTE_COLORS,
  NoteColorKey,
  NoteShape,
  StudyBoardNote,
  StudyBoardSubjectOption,
} from './types';
import { StickyNoteCard } from './StickyNoteCard';
import { getNoteSnippet } from './RichNoteContent';
import {
  STUDY_BOARD_BACKDROPS,
  STUDY_BOARD_QUOTES,
  StudyBoardBackdrop,
  StudyBoardBackdropId,
  StudyBoardMotivationBar,
} from './StudyBoardBackdrop';
import {
  AnimatedBoardIcon,
  AnimatedFilterIcon,
  AnimatedPipIcon,
  AnimatedPlusIcon,
  AnimatedSceneIcon,
  AnimatedSearchIcon,
  AnimatedTidyIcon,
} from './StudyBoardAnimatedIcons';

interface StudyBoardOverlayProps {
  isOpen: boolean;
  notes: StudyBoardNote[];
  pinnedNotes: StudyBoardNote[];
  subjects: StudyBoardSubjectOption[];
  undoAvailable: boolean;
  pendingPinNoteId: string | null;
  isPipOpen: boolean;
  onClose: () => void;
  onAddNote: (options?: {
    x?: number;
    y?: number;
    color?: NoteColorKey;
    shape?: NoteShape;
    subjectId?: string | null;
  }) => string;
  onUpdateNote: (id: string, patch: Partial<StudyBoardNote>) => void;
  onDuplicateNote: (id: string) => string | null;
  onDeleteNote: (id: string) => void;
  onUndoDelete: () => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
  onTogglePin: (id: string) => void;
  onConfirmReplacePin: (replaceNoteId: string) => void;
  onCancelReplacePin: () => void;
  onOpenPip: () => void;
  onTidyNotes: (visibleIds: string[], availableWidth: number) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const ZOOM_MIN = 0.65;
const ZOOM_MAX = 1.35;
const ZOOM_STEP = 0.1;

const BACKDROP_STORAGE_KEY = 'practace_study_board_backdrop_v1';
const SHOW_QUOTE_STORAGE_KEY = 'practace_study_board_show_quote_v1';
const MANTRA_STORAGE_KEY = 'practace_study_board_mantra_v1';

function loadSavedBackdrop(): StudyBoardBackdropId {
  try {
    const raw = window.localStorage.getItem(BACKDROP_STORAGE_KEY);
    if (
      raw === 'dawn-horizon' ||
      raw === 'midnight-lamp' ||
      raw === 'summit-blueprint' ||
      raw === 'minimal-navy'
    ) {
      return raw;
    }
  } catch {}
  return 'dawn-horizon';
}

function loadSavedShowQuote(): boolean {
  try {
    const raw = window.localStorage.getItem(SHOW_QUOTE_STORAGE_KEY);
    if (raw === 'false') return false;
  } catch {}
  return true;
}

function loadSavedMantra(): string {
  try {
    return window.localStorage.getItem(MANTRA_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function getDailyQuoteIndex(): number {
  const now = new Date();
  const dayIndex = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
  return Math.abs(dayIndex) % STUDY_BOARD_QUOTES.length;
}

export const StudyBoardOverlay: React.FC<StudyBoardOverlayProps> = ({
  isOpen,
  notes,
  pinnedNotes,
  subjects,
  undoAvailable,
  pendingPinNoteId,
  isPipOpen,
  onClose,
  onAddNote,
  onUpdateNote,
  onDuplicateNote,
  onDeleteNote,
  onUndoDelete,
  onBringToFront,
  onSendToBack,
  onTogglePin,
  onConfirmReplacePin,
  onCancelReplacePin,
  onOpenPip,
  onTidyNotes,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [autoFocusNoteId, setAutoFocusNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [activeColor, setActiveColor] = useState<NoteColorKey>('parchment');
  const [activeShape, setActiveShape] = useState<NoteShape>('square');
  const [zoom, setZoom] = useState(1);
  const [canvasBounds, setCanvasBounds] = useState({ width: 1200, height: 800 });
  const [backdrop, setBackdrop] = useState<StudyBoardBackdropId>(() => loadSavedBackdrop());
  const [showMotivationBanner, setShowMotivationBanner] = useState<boolean>(() =>
    loadSavedShowQuote()
  );
  const [customMantra, setCustomMantra] = useState<string>(() => loadSavedMantra());
  const [quoteIndex, setQuoteIndex] = useState<number>(() => getDailyQuoteIndex());
  const [isBackdropMenuOpen, setIsBackdropMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [hoveredControl, setHoveredControl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);

  const isSearchOpen = isSearchExpanded || searchQuery.trim().length > 0;

  useEffect(() => {
    if (isSearchExpanded) {
      const raf = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isSearchExpanded]);

  const handleSelectBackdrop = (next: StudyBoardBackdropId) => {
    setBackdrop(next);
    try {
      window.localStorage.setItem(BACKDROP_STORAGE_KEY, next);
    } catch {}
  };

  const handleToggleMotivationBanner = () => {
    setShowMotivationBanner((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SHOW_QUOTE_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const handleSaveMantra = (next: string) => {
    setCustomMantra(next);
    try {
      window.localStorage.setItem(MANTRA_STORAGE_KEY, next);
    } catch {}
  };

  // Measure canvas bounds dynamically
  useEffect(() => {
    if (!isOpen) return;
    const updateBounds = () => {
      if (canvasRef.current) {
        setCanvasBounds({
          width: Math.max(canvasRef.current.clientWidth, 360),
          height: Math.max(canvasRef.current.clientHeight, 560),
        });
      }
    };
    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, [isOpen, notes.length]);

  // Compute filtered notes
  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (subjectFilter === 'GENERAL') {
        if (n.subjectId !== null) return false;
      } else if (subjectFilter !== 'ALL') {
        if (n.subjectId !== subjectFilter) return false;
      }
      if (!q) return true;
      const subjectMatch = (n.subjectId || '').toLowerCase().includes(q);
      const subjectName = subjects.find((s) => s.code === n.subjectId)?.fullName.toLowerCase() || '';
      return (
        n.content.toLowerCase().includes(q) ||
        subjectMatch ||
        subjectName.includes(q)
      );
    });
  }, [notes, searchQuery, subjectFilter, subjects]);

  const spawnNewNote = useCallback(
    (overrides?: { x?: number; y?: number; color?: NoteColorKey; shape?: NoteShape }) => {
      const subjectId =
        subjectFilter !== 'ALL' && subjectFilter !== 'GENERAL' ? subjectFilter : null;
      const id = onAddNote({
        x: overrides?.x,
        y: overrides?.y,
        color: overrides?.color || activeColor,
        shape: overrides?.shape || activeShape,
        subjectId,
      });
      setSelectedNoteId(id);
      setAutoFocusNoteId(id);
    },
    [onAddNote, activeColor, activeShape, subjectFilter]
  );

  // Keyboard shortcuts (FigJam / Miro power-user flow)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'SELECT';

      if (e.key === 'Escape') {
        if (pendingPinNoteId) {
          onCancelReplacePin();
          return;
        }
        if (target === searchInputRef.current) {
          e.preventDefault();
          if (searchQuery) {
            setSearchQuery('');
          } else {
            searchInputRef.current?.blur();
            setIsSearchExpanded(false);
          }
          return;
        }
        if (isTyping) return;
        if (isBackdropMenuOpen) {
          setIsBackdropMenuOpen(false);
          return;
        }
        if (isSearchExpanded && !searchQuery) {
          setIsSearchExpanded(false);
          return;
        }
        if (selectedNoteId) {
          setSelectedNoteId(null);
          return;
        }
        onClose();
        return;
      }

      if (isTyping) return;

      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === '/') {
        e.preventDefault();
        setIsSearchExpanded(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (undoAvailable) {
          e.preventDefault();
          onUndoDelete();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedNoteId) {
        e.preventDefault();
        const dupId = onDuplicateNote(selectedNoteId);
        if (dupId) setSelectedNoteId(dupId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNoteId) {
        e.preventDefault();
        onDeleteNote(selectedNoteId);
        setSelectedNoteId(null);
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        spawnNewNote();
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 't') {
        if (filteredNotes.length > 0) {
          e.preventDefault();
          onTidyNotes(
            filteredNotes.map((n) => n.id),
            Math.round(canvasBounds.width / zoom)
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    selectedNoteId,
    pendingPinNoteId,
    undoAvailable,
    filteredNotes,
    canvasBounds.width,
    zoom,
    searchQuery,
    isSearchExpanded,
    isBackdropMenuOpen,
    onCancelReplacePin,
    onClose,
    onUndoDelete,
    onDuplicateNote,
    onDeleteNote,
    onTidyNotes,
    spawnNewNote,
  ]);

  // Compute scrollable virtual board area so notes never clip
  const virtualBoardSize = useMemo(() => {
    let maxRight = Math.round(canvasBounds.width / zoom);
    let maxBottom = Math.round(canvasBounds.height / zoom);
    for (const n of filteredNotes) {
      maxRight = Math.max(maxRight, n.x + n.width + 100);
      maxBottom = Math.max(maxBottom, n.y + n.height + 160);
    }
    return { width: maxRight, height: maxBottom };
  }, [filteredNotes, canvasBounds, zoom]);

  const createNoteAtEvent = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) {
      spawnNewNote();
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = Math.max(16, Math.round((clientX - rect.left + el.scrollLeft) / zoom - 120));
    const y = Math.max(16, Math.round((clientY - rect.top + el.scrollTop) / zoom - 90));
    spawnNewNote({ x, y });
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.boardBackdrop) return;
    createNoteAtEvent(e.clientX, e.clientY);
  };

  // Touch double-tap support for adding notes on mobile/tablet
  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.boardBackdrop) return;
    const now = Date.now();
    const prev = lastTapRef.current;
    if (
      prev &&
      now - prev.time < 340 &&
      Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 36
    ) {
      lastTapRef.current = null;
      createNoteAtEvent(e.clientX, e.clientY);
      return;
    }
    lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || subjectFilter !== 'ALL';

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.round((prev + delta) * 100) / 100;
      return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, next));
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="study-board-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Study Board"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[120] flex flex-col bg-[#0D1B2A] text-slate-100 overflow-hidden"
        >
          {/* Top Frosted Command Bar */}
          <div className="shrink-0 bg-[#102136]/92 backdrop-blur-xl border-b border-[#C9A84C]/22 px-3 sm:px-5 py-2.5 safe-top-pad z-30">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Left: Title + Note Count */}
              <div
                onMouseEnter={() => setHoveredControl('board')}
                onMouseLeave={() => setHoveredControl(null)}
                className="flex items-center gap-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0D1B2A] border border-[#C9A84C]/45 flex items-center justify-center shrink-0">
                  <AnimatedBoardIcon
                    hovered={hoveredControl === 'board'}
                    reducedMotion={prefersReducedMotion}
                    className="w-4.5 h-4.5 text-[#C9A84C]"
                  />
                </div>
                <div className="leading-tight">
                  <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                    Study Board
                  </h1>
                  <span className="font-mono text-[10.5px] tabular-nums text-[#C9A84C]/85">
                    {notes.length} {notes.length === 1 ? 'note' : 'notes'}
                    {pinnedNotes.length > 0 ? ` · ${pinnedNotes.length} pinned` : ''}
                  </span>
                </div>
              </div>

              {/* Right Controls: Compact Expanding Search + Subject Filter + PiP + Close */}
              <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
                {/* Motion Layout-Animated Expanding Search Block */}
                <motion.div
                  layout
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.12 }
                      : { type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }
                  }
                  onMouseEnter={() => setHoveredControl('search')}
                  onMouseLeave={() => setHoveredControl(null)}
                  onClick={() => {
                    if (!isSearchOpen) setIsSearchExpanded(true);
                  }}
                  role={isSearchOpen ? undefined : 'button'}
                  tabIndex={isSearchOpen ? undefined : 0}
                  aria-label={isSearchOpen ? undefined : 'Expand search notes'}
                  onKeyDown={(e) => {
                    if (!isSearchOpen && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      setIsSearchExpanded(true);
                    }
                  }}
                  title={isSearchOpen ? undefined : 'Search notes (Shortcut: /)'}
                  className={`relative h-10 rounded-xl bg-[#0D1B2A]/92 border flex items-center overflow-hidden transition-colors shrink-0 ${
                    isSearchOpen
                      ? 'w-[220px] sm:w-[290px] md:w-[330px] px-3 border-[#C9A84C]/75 shadow-[0_0_0_3px_rgba(201,168,76,0.14)]'
                      : 'w-[76px] sm:w-[92px] px-3 border-white/15 hover:border-[#C9A84C]/55 cursor-pointer'
                  }`}
                >
                  <motion.div
                    layout="position"
                    className={`flex items-center justify-center shrink-0 transition-colors ${
                      isSearchOpen || hoveredControl === 'search'
                        ? 'text-[#C9A84C]'
                        : 'text-slate-300'
                    }`}
                  >
                    <AnimatedSearchIcon
                      active={isSearchOpen}
                      hovered={hoveredControl === 'search'}
                      reducedMotion={prefersReducedMotion}
                      className="w-4 h-4"
                    />
                  </motion.div>

                  <AnimatePresence initial={false} mode="popLayout">
                    {isSearchOpen ? (
                      <motion.div
                        key="search-expanded-field"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className="flex items-center flex-1 min-w-0 ml-2.5 gap-1.5"
                      >
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onBlur={() => {
                            if (!searchQuery.trim()) {
                              setIsSearchExpanded(false);
                            }
                          }}
                          placeholder="Search notes or subjects…"
                          aria-label="Search sticky notes"
                          className="w-full min-w-0 bg-transparent focus:outline-none text-xs sm:text-[13px] text-slate-100 placeholder:text-slate-400"
                        />
                        <motion.button
                          type="button"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: -45 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: 45 }}
                          transition={{ duration: 0.15 }}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (searchQuery) {
                              setSearchQuery('');
                              searchInputRef.current?.focus();
                            } else {
                              setIsSearchExpanded(false);
                            }
                          }}
                          aria-label={searchQuery ? 'Clear search' : 'Close search'}
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </motion.button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="search-collapsed-space"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="flex-1 flex items-center justify-end pl-2 select-none"
                      >
                        <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 h-5 rounded bg-white/6 border border-white/10 text-slate-400 font-mono text-[10px] font-semibold">
                          /
                        </kbd>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Subject Filter with Animated Motion Slider Icon */}
                <div
                  onMouseEnter={() => setHoveredControl('filter')}
                  onMouseLeave={() => setHoveredControl(null)}
                  className={`relative h-10 rounded-xl bg-[#0D1B2A]/92 border flex items-center pl-2.5 pr-1.5 transition-colors shrink-0 ${
                    subjectFilter !== 'ALL'
                      ? 'border-[#C9A84C]/65 text-[#C9A84C]'
                      : 'border-white/15 hover:border-[#C9A84C]/45 text-slate-300'
                  }`}
                >
                  <AnimatedFilterIcon
                    active={subjectFilter !== 'ALL'}
                    hovered={hoveredControl === 'filter'}
                    reducedMotion={prefersReducedMotion}
                    className="w-3.5 h-3.5 shrink-0 pointer-events-none"
                  />
                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    aria-label="Filter by subject"
                    className="h-full pl-1.5 pr-1 bg-transparent focus:outline-none text-xs font-semibold text-slate-100 cursor-pointer max-w-[140px] sm:max-w-[170px]"
                  >
                    <option value="ALL" className="bg-[#0D1B2A] text-slate-100">
                      All Subjects
                    </option>
                    {subjects.map((sub) => (
                      <option
                        key={sub.code}
                        value={sub.code}
                        className="bg-[#0D1B2A] text-slate-100"
                      >
                        {sub.code} · {sub.shortName}
                      </option>
                    ))}
                    <option value="GENERAL" className="bg-[#0D1B2A] text-slate-100">
                      General
                    </option>
                  </select>
                </div>

                {/* Picture-in-Picture Trigger */}
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onMouseEnter={() => setHoveredControl('pip')}
                  onMouseLeave={() => setHoveredControl(null)}
                  onClick={onOpenPip}
                  disabled={pinnedNotes.length === 0}
                  title={
                    pinnedNotes.length === 0
                      ? 'Pin up to 3 notes to open Picture-in-Picture'
                      : 'Show pinned notes in Picture-in-Picture'
                  }
                  className={`h-10 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                    isPipOpen
                      ? 'bg-[#C9A84C]/22 border-[#C9A84C] text-[#C9A84C]'
                      : 'bg-[#0D1B2A] border-[#C9A84C]/35 hover:border-[#C9A84C] text-slate-100 hover:text-[#C9A84C]'
                  }`}
                >
                  <AnimatedPipIcon
                    active={isPipOpen}
                    hovered={hoveredControl === 'pip'}
                    reducedMotion={prefersReducedMotion}
                    className="w-4 h-4 shrink-0"
                  />
                  <span className="hidden sm:inline">PiP</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {pinnedNotes.length}/{MAX_PINNED_NOTES}
                  </span>
                </motion.button>

                {/* Close Study Board */}
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={onClose}
                  aria-label="Close Study Board"
                  title="Close Study Board (Esc)"
                  className="h-10 w-10 sm:w-auto sm:px-3.5 rounded-xl bg-[#0D1B2A] hover:bg-white/10 border border-white/14 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Close</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Motivating Atmospheric Navy Dot-Grid Canvas */}
          <div className="relative flex-1 min-h-0 overflow-hidden bg-[#0D1B2A]">
            <StudyBoardBackdrop
              backdrop={backdrop}
              zoom={zoom}
              prefersReducedMotion={prefersReducedMotion}
            />

            <div
              ref={canvasRef}
              onClick={() => {
                setSelectedNoteId(null);
                setIsBackdropMenuOpen(false);
                if (!searchQuery.trim()) setIsSearchExpanded(false);
              }}
              onDoubleClick={handleCanvasDoubleClick}
              onPointerUp={handleCanvasPointerUp}
              className="relative z-10 w-full h-full overflow-auto"
            >
              <div
                data-board-backdrop="true"
                style={{
                  width: `${Math.round(virtualBoardSize.width * zoom)}px`,
                  height: `${Math.round(virtualBoardSize.height * zoom)}px`,
                }}
                className="relative min-w-full min-h-full"
              >
                {showMotivationBanner && (
                  <div
                    data-board-backdrop="true"
                    className="sticky top-0 left-0 right-0 z-[1] pointer-events-none"
                  >
                    <StudyBoardMotivationBar
                      customMantra={customMantra}
                      quoteIndex={quoteIndex}
                      onSaveMantra={handleSaveMantra}
                      onNextQuote={() =>
                        setQuoteIndex((prev) => (prev + 1) % STUDY_BOARD_QUOTES.length)
                      }
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  </div>
                )}

                <div
                  data-board-backdrop="true"
                  style={{
                    width: `${virtualBoardSize.width}px`,
                    height: `${virtualBoardSize.height}px`,
                    transform: `scale(${zoom})`,
                    transformOrigin: '0 0',
                  }}
                  className="pointer-events-none absolute inset-0 z-[2]"
                >
                  {/* Empty State — strictly one concise line */}
                  {notes.length === 0 ? (
                    <div
                      data-board-backdrop="true"
                      className="absolute inset-0 flex items-center justify-center px-6 pb-20 pointer-events-none"
                    >
                      <p className="text-sm sm:text-[15px] text-slate-200/95 font-medium text-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                        Click <span className="text-[#C9A84C] font-bold">Add note</span> below or
                        double-click anywhere on the board to add your first note.
                      </p>
                    </div>
                  ) : filteredNotes.length === 0 && hasActiveFilters ? (
                    <div
                      data-board-backdrop="true"
                      className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-6 pb-20"
                    >
                      <p className="text-sm text-slate-200 font-medium text-center">
                        No sticky notes match your current search or subject filter.
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchQuery('');
                          setSubjectFilter('ALL');
                        }}
                        className="pointer-events-auto px-3.5 py-1.5 rounded-lg bg-[#C9A84C]/18 hover:bg-[#C9A84C]/28 border border-[#C9A84C]/45 text-[#C9A84C] text-xs font-bold cursor-pointer"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <AnimatePresence>
                      {filteredNotes.map((note) => (
                        <StickyNoteCard
                          key={note.id}
                          note={note}
                          isSelected={selectedNoteId === note.id}
                          autoFocusEdit={autoFocusNoteId === note.id}
                          zoomScale={zoom}
                          subjects={subjects}
                          canvasBounds={virtualBoardSize}
                          onSelect={(id) => {
                            setIsBackdropMenuOpen(false);
                            setSelectedNoteId(id);
                          }}
                          onUpdate={onUpdateNote}
                          onDuplicate={(id) => {
                            const dupId = onDuplicateNote(id);
                            if (dupId) setSelectedNoteId(dupId);
                          }}
                          onDelete={(id) => {
                            if (selectedNoteId === id) setSelectedNoteId(null);
                            onDeleteNote(id);
                          }}
                          onBringToFront={onBringToFront}
                          onSendToBack={onSendToBack}
                          onTogglePin={onTogglePin}
                          onAutoFocusConsumed={() => setAutoFocusNoteId(null)}
                        />
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* FigJam / Mobbin Floating Bottom Creation Dock */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.06, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-[126] max-w-[calc(100vw-1.5rem)]"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-2xl bg-[#102136]/94 backdrop-blur-xl border border-[#C9A84C]/36 shadow-[0_18px_46px_rgba(0,0,0,0.62)] overflow-x-auto no-scrollbar">
              {/* Primary Gold Add Note Button */}
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onMouseEnter={() => setHoveredControl('add')}
                onMouseLeave={() => setHoveredControl(null)}
                onClick={() => spawnNewNote()}
                title="Add sticky note (Shortcut: N)"
                className="h-10 px-3.5 sm:px-4 rounded-xl bg-[#C9A84C] hover:bg-[#d8ba66] text-[#0D1B2A] text-xs sm:text-[13px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <AnimatedPlusIcon
                  hovered={hoveredControl === 'add'}
                  reducedMotion={prefersReducedMotion}
                  className="w-4 h-4"
                />
                <span>Add note</span>
                <kbd className="hidden md:inline-flex items-center justify-center px-1.5 h-5 rounded bg-[#0D1B2A]/15 text-[#0D1B2A] font-mono text-[10px] font-bold">
                  N
                </kbd>
              </motion.button>

              <span className="h-5 w-px bg-white/12 shrink-0" />

              {/* Matte Paper Quick Swatches */}
              <div className="flex items-center gap-1.5 px-1 shrink-0" aria-label="Default note colour">
                {NOTE_COLOR_LIST.map((c) => {
                  const selected = activeColor === c.key;
                  return (
                    <motion.button
                      key={c.key}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.15, y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setActiveColor(c.key)}
                      onDoubleClick={() => spawnNewNote({ color: c.key })}
                      title={`${c.label} paper (double-click to add)`}
                      aria-label={`Select ${c.label} paper`}
                      aria-pressed={selected}
                      style={{ backgroundColor: c.swatch }}
                      className={`w-6 h-6 rounded-full border transition-shadow cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#C9A84C] ring-offset-2 ring-offset-[#102136] border-black/30'
                          : 'border-black/30 opacity-80 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="hidden sm:inline-block h-5 w-px bg-white/12 shrink-0" />

              {/* Quick Shape Selector */}
              <div className="hidden sm:flex items-center gap-1 shrink-0" aria-label="Default note shape">
                {(
                  [
                    { key: 'square', icon: Square, label: 'Square' },
                    { key: 'rectangle', icon: RectangleHorizontal, label: 'Rectangle' },
                    { key: 'circle', icon: Circle, label: 'Circle' },
                    { key: 'speech', icon: MessageSquare, label: 'Speech bubble' },
                  ] as const
                ).map(({ key, icon: Icon, label }) => {
                  const active = activeShape === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveShape(key)}
                      title={`Default shape: ${label}`}
                      aria-label={`Default shape: ${label}`}
                      aria-pressed={active}
                      className={`relative h-9 w-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'text-[#0D1B2A]'
                          : 'text-slate-300 hover:text-[#C9A84C] hover:bg-white/8'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studyboard-dock-shape"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 450, damping: 30 }
                          }
                          className="absolute inset-0 rounded-xl bg-[#C9A84C]"
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4" />
                    </button>
                  );
                })}
              </div>

              <span className="h-5 w-px bg-white/12 shrink-0" />

              {/* Tidy Grid Auto-Layout (Miro / FigJam Organize) */}
              <button
                type="button"
                disabled={filteredNotes.length === 0}
                onMouseEnter={() => setHoveredControl('tidy')}
                onMouseLeave={() => setHoveredControl(null)}
                onClick={() =>
                  onTidyNotes(
                    filteredNotes.map((n) => n.id),
                    Math.round(canvasBounds.width / zoom)
                  )
                }
                title="Tidy notes into a neat grid (Shortcut: T)"
                aria-label="Tidy notes into grid"
                className="h-9 px-2.5 rounded-xl text-slate-200 hover:text-[#C9A84C] hover:bg-white/8 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <AnimatedTidyIcon
                  hovered={hoveredControl === 'tidy'}
                  reducedMotion={prefersReducedMotion}
                  className="w-4 h-4"
                />
                <span className="hidden md:inline">Tidy</span>
              </button>

              {/* Motivating Board Atmosphere Selector */}
              <button
                type="button"
                onMouseEnter={() => setHoveredControl('scene')}
                onMouseLeave={() => setHoveredControl(null)}
                onClick={() => setIsBackdropMenuOpen((prev) => !prev)}
                title="Change board background & focus mantra"
                aria-label="Change board background"
                aria-expanded={isBackdropMenuOpen}
                className={`h-9 px-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isBackdropMenuOpen
                    ? 'bg-[#C9A84C]/22 text-[#C9A84C]'
                    : 'text-slate-200 hover:text-[#C9A84C] hover:bg-white/8'
                }`}
              >
                <AnimatedSceneIcon
                  active={isBackdropMenuOpen}
                  hovered={hoveredControl === 'scene'}
                  reducedMotion={prefersReducedMotion}
                  className="w-4 h-4"
                />
                <span className="hidden md:inline">Scene</span>
              </button>

              {/* Compact Zoom Controls */}
              <div className="hidden sm:flex items-center gap-0.5 pl-1 border-l border-white/12 shrink-0">
                <button
                  type="button"
                  onClick={() => adjustZoom(-ZOOM_STEP)}
                  disabled={zoom <= ZOOM_MIN}
                  title="Zoom out"
                  aria-label="Zoom out"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  title="Reset zoom to 100%"
                  className="h-8 px-2 rounded-lg font-mono text-[11px] font-bold tabular-nums text-slate-200 hover:text-[#C9A84C] hover:bg-white/8 cursor-pointer"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(ZOOM_STEP)}
                  disabled={zoom >= ZOOM_MAX}
                  title="Zoom in"
                  aria-label="Zoom in"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Backdrop & Focus Mantra Popover */}
            <AnimatePresence>
              {isBackdropMenuOpen && (
                <motion.div
                  key="backdrop-menu"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="absolute bottom-[calc(100%+10px)] right-0 sm:right-8 w-[310px] rounded-2xl bg-[#102136]/96 backdrop-blur-xl border border-[#C9A84C]/38 shadow-[0_20px_50px_rgba(0,0,0,0.72)] p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-100">
                      Board Atmosphere
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsBackdropMenuOpen(false)}
                      aria-label="Close atmosphere menu"
                      className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {STUDY_BOARD_BACKDROPS.map((item) => {
                      const active = backdrop === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectBackdrop(item.id)}
                          className={`text-left p-2 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#C9A84C] bg-[#C9A84C]/12'
                              : 'border-white/10 bg-[#0D1B2A]/85 hover:border-white/25'
                          }`}
                        >
                          <div
                            className="h-9 w-full rounded-lg border border-white/10 mb-1.5"
                            style={{ background: item.previewBackground }}
                          />
                          <div className="text-[11.5px] font-bold text-slate-100 leading-tight">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-snug mt-0.5 line-clamp-1">
                            {item.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200">
                      Show focus quote banner
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showMotivationBanner}
                      onClick={handleToggleMotivationBanner}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                        showMotivationBanner
                          ? 'bg-[#C9A84C] justify-end'
                          : 'bg-white/15 justify-start'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 rounded-full bg-[#0D1B2A] shadow-sm" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Animated Undo Delete Toast (positioned cleanly above bottom dock) */}
          <AnimatePresence>
            {undoAvailable && (
              <motion.div
                key="undo-toast"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="fixed bottom-[82px] left-1/2 -translate-x-1/2 z-[130] overflow-hidden rounded-xl bg-[#102136]/95 backdrop-blur-xl border border-[#C9A84C]/55 shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
              >
                <div className="flex items-center gap-3 px-4 py-2.5">
                  <span className="text-xs sm:text-[13px] font-medium text-slate-100">
                    Note deleted
                  </span>
                  <button
                    type="button"
                    onClick={onUndoDelete}
                    className="h-8 px-3 rounded-lg bg-[#C9A84C] hover:bg-[#d8ba66] text-[#0D1B2A] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>
                </div>
                {!prefersReducedMotion && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: 7, ease: 'linear' }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="h-[2px] w-full bg-[#C9A84C]"
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated Replace Pinned Note Modal (when attempting to pin a 4th note) */}
          <AnimatePresence>
            {pendingPinNoteId && (
              <motion.div
                key="replace-pin-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={onCancelReplacePin}
                className="fixed inset-0 z-[140] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
              >
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-2xl bg-[#102136] border border-[#C9A84C]/45 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                        <Pin className="w-4 h-4 text-[#C9A84C]" />
                        <span>Replace a Pinned Note</span>
                      </h2>
                      <p className="text-xs text-slate-300 mt-1">
                        You can pin up to {MAX_PINNED_NOTES} notes at once. Choose which pinned note
                        to replace:
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onCancelReplacePin}
                      aria-label="Cancel"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {pinnedNotes.map((pn) => {
                      const c = NOTE_COLORS[pn.color] || NOTE_COLORS.parchment;
                      return (
                        <button
                          key={pn.id}
                          type="button"
                          onClick={() => onConfirmReplacePin(pn.id)}
                          className="w-full text-left p-3 rounded-xl bg-[#0D1B2A] hover:bg-[#172c44] border border-white/12 hover:border-[#C9A84C] transition-all flex items-center gap-3 cursor-pointer group"
                        >
                          <span
                            className="w-4 h-10 rounded shrink-0 border border-black/20"
                            style={{ backgroundColor: c.swatch }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              {pn.subjectId && (
                                <span className="font-mono text-[10px] font-bold uppercase text-[#C9A84C]">
                                  {pn.subjectId}
                                </span>
                              )}
                            </div>
                            <p className="text-xs sm:text-[13px] text-slate-100 font-medium truncate mt-0.5">
                              {getNoteSnippet(pn.content)}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-[#C9A84C] opacity-80 group-hover:opacity-100 shrink-0">
                            Replace
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onCancelReplacePin}
                      className="h-9 px-4 rounded-xl bg-[#0D1B2A] hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
