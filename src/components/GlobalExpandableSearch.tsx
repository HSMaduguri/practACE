import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { CornerDownLeft, X } from 'lucide-react';
import { MotionSearchIcon } from './MotionSystemIcons';

interface GlobalExpandableSearchProps {
  onOpenCommandSearch: (initialQuery?: string) => void;
  className?: string;
}

const SPRING_LAYOUT = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.85,
};

export const GlobalExpandableSearch: React.FC<GlobalExpandableSearchProps> = ({
  onOpenCommandSearch,
  className = '',
}) => {
  const reduced = !!useReducedMotion();
  const [isExpanded, setIsExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isExpanded) {
      const raf = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isExpanded]);

  useEffect(() => {
    if (!isExpanded) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (!query.trim()) {
          setIsExpanded(false);
        }
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isExpanded, query]);

  const submitToUniversalSearch = (val?: string) => {
    const q = (val ?? query).trim();
    onOpenCommandSearch(q);
    setQuery('');
    setIsExpanded(false);
  };

  return (
    <motion.div
      ref={containerRef}
      layout
      transition={reduced ? { duration: 0.12 } : SPRING_LAYOUT}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        if (!isExpanded) {
          setIsExpanded(true);
        }
      }}
      role={isExpanded ? undefined : 'button'}
      tabIndex={isExpanded ? undefined : 0}
      aria-label={isExpanded ? undefined : 'Expand global search'}
      onKeyDown={(e) => {
        if (!isExpanded && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setIsExpanded(true);
        }
      }}
      title={
        isExpanded
          ? undefined
          : 'Click to expand global search (or press ⌘K / Ctrl+K)'
      }
      className={`relative h-10 lg:h-11 rounded-xl bg-[#0d1c2d] border flex items-center overflow-hidden transition-colors shrink-0 ${
        isExpanded
          ? 'w-[215px] lg:w-[270px] xl:w-[300px] px-3 border-[#C9A84C]/80 shadow-[0_0_0_3px_rgba(201,168,76,0.14)] bg-[#102338]'
          : 'w-[68px] lg:w-[82px] px-3 border-cav-accent/35 hover:border-cav-accent/75 hover:bg-[#14263b] cursor-pointer'
      } ${className}`}
    >
      <motion.div
        layout="position"
        className="flex items-center justify-center shrink-0 text-cav-accent"
      >
        <MotionSearchIcon active={isExpanded} hovered={hovered} className="h-4 w-4" />
      </motion.div>

      <AnimatePresence initial={false} mode="popLayout">
        {isExpanded ? (
          <motion.div
            key="global-search-input-wrap"
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -4 }}
            transition={{ duration: 0.16 }}
            className="flex items-center flex-1 min-w-0 ml-2.5 gap-1.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitToUniversalSearch();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  if (query) {
                    setQuery('');
                  } else {
                    inputRef.current?.blur();
                    setIsExpanded(false);
                  }
                }
              }}
              placeholder="Search syllabus, MCQs…"
              aria-label="Global search"
              className="w-full min-w-0 bg-transparent focus:outline-none text-xs font-medium text-slate-100 placeholder:text-slate-400"
            />

            {query.trim() ? (
              <motion.button
                type="button"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  submitToUniversalSearch();
                }}
                title="Search all results (Enter)"
                aria-label="Submit search"
                className="h-6 px-1.5 rounded-md bg-[#C9A84C] hover:bg-[#d8ba66] text-[#0D1B2A] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <CornerDownLeft className="h-3 w-3 stroke-[2.5]" />
              </motion.button>
            ) : (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  submitToUniversalSearch('');
                }}
                title="Open full Command Search (⌘K)"
                className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[9.5px] font-mono font-bold text-cav-accent bg-[#051424] border border-cav-border hover:border-[#C9A84C]/60 rounded-md shrink-0 cursor-pointer transition-colors"
              >
                ⌘K
              </button>
            )}

            <motion.button
              type="button"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: 45 }}
              transition={{ duration: 0.14 }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                if (query) {
                  setQuery('');
                  inputRef.current?.focus();
                } else {
                  setIsExpanded(false);
                }
              }}
              aria-label={query ? 'Clear search' : 'Collapse search'}
              className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="global-search-compact-space"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="flex-1 flex items-center justify-end pl-1.5 select-none"
          >
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[9.5px] font-mono font-bold text-cav-accent/85 bg-[#051424]/85 border border-cav-border/80 rounded-md shrink-0">
              ⌘K
            </kbd>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
