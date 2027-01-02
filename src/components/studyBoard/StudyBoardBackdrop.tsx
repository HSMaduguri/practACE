import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Compass, Edit3, RefreshCw, X } from 'lucide-react';

export type StudyBoardBackdropId =
  | 'dawn-horizon'
  | 'midnight-lamp'
  | 'summit-blueprint'
  | 'minimal-navy';

export interface StudyBoardBackdropOption {
  id: StudyBoardBackdropId;
  label: string;
  subtitle: string;
  previewBackground: string;
}

export const STUDY_BOARD_BACKDROPS: StudyBoardBackdropOption[] = [
  {
    id: 'dawn-horizon',
    label: '5 AM Horizon',
    subtitle: 'Golden dawn breaking over mountain ridges',
    previewBackground:
      'linear-gradient(180deg, #091320 0%, #0D1B2A 58%, #3c362c 84%, #C9A84C 100%)',
  },
  {
    id: 'midnight-lamp',
    label: 'Midnight Desk',
    subtitle: 'Warm brass study-lamp glow on deep navy',
    previewBackground:
      'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.52) 0%, #102338 58%, #091421 100%)',
  },
  {
    id: 'summit-blueprint',
    label: 'Summit Ridge',
    subtitle: 'Gold architectural ascent contours on navy',
    previewBackground:
      'linear-gradient(150deg, #0D1B2A 0%, #142942 62%, #24364a 100%)',
  },
  {
    id: 'minimal-navy',
    label: 'Minimal Navy',
    subtitle: 'Pure distraction-free navy dot-grid',
    previewBackground: 'radial-gradient(circle at 50% 50%, #112438 0%, #091320 100%)',
  },
];

export const STUDY_BOARD_QUOTES: string[] = [
  'Two letters before your name are earned in the quiet hours nobody sees.',
  'One Ind AS, one section, one revision pass — consistency beats intensity.',
  'Win the next 45 minutes. Let the final result take care of itself.',
  'Every note pinned to this wall is a mark you refuse to leave behind.',
  'Discipline is showing up on the days motivation stays quiet.',
  'Small daily revisions compound into an exemption.',
  'Tough chapters stop feeling tough on the third revision.',
  'Stay calm, stay methodical — Chartered Accountants are forged in detail.',
];

const HORIZON_IMAGE_SRC = '/src/assets/images/study_board_horizon_1798894974339.jpg';

interface StudyBoardBackdropProps {
  backdrop: StudyBoardBackdropId;
  zoom: number;
  prefersReducedMotion: boolean;
}

export const StudyBoardBackdrop: React.FC<StudyBoardBackdropProps> = ({
  backdrop,
  zoom,
  prefersReducedMotion,
}) => {
  const [horizonImgError, setHorizonImgError] = useState(false);

  const dotSpacing = Math.max(14, Math.round(24 * zoom));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0 bg-[#0D1B2A]"
    >
      <AnimatePresence mode="sync">
        {backdrop === 'dawn-horizon' && (
          <motion.div
            key="backdrop-dawn-horizon"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            {/* Fallback rich gradient always sits underneath */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #07111d 0%, #0D1B2A 54%, #1a2736 78%, rgba(201,168,76,0.28) 100%)',
              }}
            />
            {!horizonImgError && (
              <img
                src={HORIZON_IMAGE_SRC}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setHorizonImgError(true)}
                className="absolute inset-0 w-full h-full object-cover object-bottom opacity-80"
              />
            )}
            {/* Measured deep-navy scrim so sticky notes remain crisp & effortlessly legible */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,23,37,0.74) 0%, rgba(13,27,42,0.56) 52%, rgba(13,27,42,0.34) 78%, rgba(10,20,33,0.62) 100%)',
              }}
            />
            {/* Gentle ambient dawn glow along bottom-right horizon */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 56% 32% at 76% 96%, rgba(201,168,76,0.16) 0%, transparent 72%)',
              }}
            />
          </motion.div>
        )}

        {backdrop === 'midnight-lamp' && (
          <motion.div
            key="backdrop-midnight-lamp"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            {/* Warm brass banker's lamp cone from top center */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 72% 48% at 50% -4%, rgba(201,168,76,0.24) 0%, rgba(201,168,76,0.08) 42%, rgba(13,27,42,0) 74%)',
              }}
            />
            {/* Subtle warm lower desk reflection */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 50% 34% at 50% 104%, rgba(201,168,76,0.10) 0%, transparent 68%)',
              }}
            />
            {/* Deep peripheral focus vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 84% 80% at 50% 50%, transparent 52%, rgba(5,12,21,0.58) 100%)',
              }}
            />
          </motion.div>
        )}

        {backdrop === 'summit-blueprint' && (
          <motion.div
            key="backdrop-summit-blueprint"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            {/* Soft zenith glow */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 65% 42% at 68% 12%, rgba(201,168,76,0.14) 0%, transparent 72%)',
              }}
            />
            {/* Architectural gold mountain contour & summit ascent SVG */}
            <svg
              viewBox="0 0 1440 820"
              preserveAspectRatio="xMidYMax slice"
              className="absolute inset-0 w-full h-full opacity-90"
            >
              <defs>
                <linearGradient id="sb-ridge-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.11" />
                  <stop offset="100%" stopColor="#0D1B2A" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="sb-ridge-stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.08" />
                  <stop offset="68%" stopColor="#C9A84C" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#C9A84C" stopOpacity="0.12" />
                </linearGradient>
              </defs>

              {/* Subtle ascending elevation arcs */}
              <circle
                cx="1080"
                cy="690"
                r="260"
                fill="none"
                stroke="#C9A84C"
                strokeOpacity="0.09"
                strokeWidth="1"
                strokeDasharray="4 8"
              />
              <circle
                cx="1080"
                cy="690"
                r="420"
                fill="none"
                stroke="#C9A84C"
                strokeOpacity="0.06"
                strokeWidth="1"
              />

              {/* Far range */}
              <path
                d="M0 710 L170 642 L315 676 L510 578 L665 628 L875 492 L1065 398 L1220 495 L1340 448 L1440 508 L1440 820 L0 820 Z"
                fill="url(#sb-ridge-fill)"
              />
              <path
                d="M0 710 L170 642 L315 676 L510 578 L665 628 L875 492 L1065 398 L1220 495 L1340 448 L1440 508"
                fill="none"
                stroke="url(#sb-ridge-stroke)"
                strokeWidth="1.4"
              />

              {/* Secondary ridge contour */}
              <path
                d="M0 760 L235 696 L420 732 L630 645 L825 690 L1035 556 L1185 612 L1350 548 L1440 584"
                fill="none"
                stroke="#C9A84C"
                strokeOpacity="0.16"
                strokeWidth="1"
              />

              {/* Summit beacon point at peak (1065, 398) */}
              <line
                x1="1065"
                y1="358"
                x2="1065"
                y2="398"
                stroke="#C9A84C"
                strokeOpacity="0.45"
                strokeWidth="1.1"
              />
              <polygon
                points="1065,358 1084,365 1065,373"
                fill="#C9A84C"
                fillOpacity="0.42"
              />
            </svg>
          </motion.div>
        )}

        {backdrop === 'minimal-navy' && (
          <motion.div
            key="backdrop-minimal-navy"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 80% at 50% 45%, rgba(20,40,63,0.45) 0%, rgba(13,27,42,0.94) 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Signature Gold Dot-Grid Overlay (scales smoothly with board zoom) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            backdrop === 'dawn-horizon'
              ? 'radial-gradient(rgba(201, 168, 76, 0.24) 1.2px, transparent 1.2px)'
              : 'radial-gradient(rgba(201, 168, 76, 0.22) 1.25px, transparent 1.25px)',
          backgroundSize: `${dotSpacing}px ${dotSpacing}px`,
        }}
      />

      {/* Subtle Architectural Brass Corner Brackets */}
      {backdrop !== 'minimal-navy' && (
        <>
          <div className="hidden sm:block absolute top-4 left-4 w-5 h-5 border-t border-l border-[#C9A84C]/30" />
          <div className="hidden sm:block absolute top-4 right-4 w-5 h-5 border-t border-r border-[#C9A84C]/30" />
          <div className="hidden sm:block absolute bottom-4 left-4 w-5 h-5 border-b border-l border-[#C9A84C]/30" />
          <div className="hidden sm:block absolute bottom-4 right-4 w-5 h-5 border-b border-r border-[#C9A84C]/30" />
        </>
      )}
    </div>
  );
};

interface StudyBoardMotivationBarProps {
  customMantra: string;
  quoteIndex: number;
  onSaveMantra: (next: string) => void;
  onNextQuote: () => void;
  prefersReducedMotion: boolean;
}

export const StudyBoardMotivationBar: React.FC<StudyBoardMotivationBarProps> = ({
  customMantra,
  quoteIndex,
  onSaveMantra,
  onNextQuote,
  prefersReducedMotion,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(customMantra);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEditing) {
      setDraft(customMantra);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 10);
    }
  }, [isEditing, customMantra]);

  const activeText =
    customMantra.trim() ||
    STUDY_BOARD_QUOTES[quoteIndex % STUDY_BOARD_QUOTES.length];

  const handleCommit = () => {
    onSaveMantra(draft.trim());
    setIsEditing(false);
  };

  return (
    <div className="pointer-events-none relative z-[1] mx-auto max-w-2xl px-4 pt-3.5 pb-1 flex justify-center">
      {isEditing ? (
        <div
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-1.5 w-full max-w-xl px-3 py-1.5 rounded-xl bg-[#102136]/95 backdrop-blur-md border border-[#C9A84C]/55 shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
        >
          <Compass className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={draft}
            maxLength={120}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCommit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setIsEditing(false);
              }
            }}
            placeholder="Write your personal target (or leave blank for daily quotes)…"
            aria-label="Personal study board mantra"
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-[13px] text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCommit}
            title="Save focus line"
            aria-label="Save focus line"
            className="w-7 h-7 rounded-lg bg-[#C9A84C] hover:bg-[#d8ba66] text-[#0D1B2A] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            title="Cancel"
            aria-label="Cancel editing focus line"
            className="w-7 h-7 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="pointer-events-auto group inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-[#0D1B2A]/62 hover:bg-[#102136]/82 backdrop-blur-sm border border-[#C9A84C]/22 hover:border-[#C9A84C]/40 transition-all max-w-full"
        >
          <Compass className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={activeText}
              type="button"
              onClick={() => setIsEditing(true)}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.2 }}
              title="Click to write your own personal target or mantra"
              className="text-left text-xs sm:text-[13px] font-medium tracking-[0.01em] text-slate-100/92 hover:text-white truncate cursor-pointer"
            >
              {activeText}
            </motion.button>
          </AnimatePresence>

          <div className="flex items-center gap-0.5 shrink-0 pl-1 border-l border-white/12">
            {!customMantra.trim() && (
              <button
                type="button"
                onClick={onNextQuote}
                title="Next motivating line"
                aria-label="Next motivating line"
                className="w-6 h-6 rounded-md flex items-center justify-center text-slate-300/75 hover:text-[#C9A84C] hover:bg-white/8 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              title={customMantra.trim() ? 'Edit personal mantra' : 'Set your personal target'}
              aria-label="Edit focus mantra"
              className="w-6 h-6 rounded-md flex items-center justify-center text-slate-300/75 hover:text-[#C9A84C] hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
