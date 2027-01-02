import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useStudyBoard } from './StudyBoardProvider';
import { MotionStudyBoardIcon } from '../MotionSystemIcons';

interface StudyBoardHeaderButtonProps {
  variant?: 'workspace' | 'home';
  darkMode?: boolean;
}

export const StudyBoardHeaderButton: React.FC<StudyBoardHeaderButtonProps> = ({
  variant = 'workspace',
  darkMode = true,
}) => {
  const { isOpen, pinnedCount, toggleBoard } = useStudyBoard();
  const [hovered, setHovered] = useState(false);
  const reduced = !!useReducedMotion();

  if (variant === 'home') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleBoard();
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Open Study Board"
        aria-pressed={isOpen}
        title="Study Board — Virtual Sticky Notes Wall"
        className={`relative h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs ${
          isOpen
            ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]'
            : darkMode
            ? 'bg-[#0D1B2A] hover:bg-[#13263d] border-[#C9A84C]/40 hover:border-[#C9A84C] text-[#F8FAFC]'
            : 'bg-white/70 backdrop-blur-2xl hover:bg-white/95 border-[#C9A84C]/55 text-[#0D1B2A]'
        }`}
      >
        <MotionStudyBoardIcon
          active={isOpen}
          hovered={hovered}
          className={`w-4 h-4 shrink-0 ${darkMode ? 'text-[#C9A84C]' : 'text-[#9e7d22]'}`}
        />
        <span className="hidden md:inline">Study Board</span>
        {pinnedCount > 0 && (
          <span className="font-mono text-[10px] font-extrabold px-1 py-0.2 rounded bg-[#C9A84C] text-[#0D1B2A] leading-tight">
            {pinnedCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={reduced ? undefined : { scale: 0.94 }}
      onClick={toggleBoard}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Open Study Board"
      aria-pressed={isOpen}
      title="Study Board — Virtual Sticky Notes Wall"
      className={`relative flex items-center justify-center h-9 w-9 sm:h-11 sm:w-11 rounded-xl border transition-all duration-200 cursor-pointer shrink-0 group ${
        isOpen
          ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C] shadow-[0_0_16px_rgba(201,168,76,0.28)]'
          : 'bg-[#0D1B2A] border-[#C9A84C]/35 hover:border-[#C9A84C] hover:bg-[#14263b] text-slate-200 hover:text-[#C9A84C]'
      }`}
    >
      <MotionStudyBoardIcon active={isOpen} hovered={hovered} className="h-4 w-4 text-[#C9A84C]" />
      {pinnedCount > 0 && (
        <motion.span
          key={pinnedCount}
          initial={reduced ? undefined : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 450, damping: 22 }}
          className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-md bg-[#C9A84C] text-[#0D1B2A] font-mono text-[10px] font-extrabold flex items-center justify-center leading-none shadow-sm"
        >
          {pinnedCount}
        </motion.span>
      )}
    </motion.button>
  );
};
