import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const ICON_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 24,
  mass: 0.72,
};

export interface MotionIconProps {
  active?: boolean;
  hovered?: boolean;
  className?: string;
}

export const MotionSearchIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : {
              scale: engaged ? 1.08 : 1,
              rotate: active ? -8 : hovered ? -6 : 0,
            }
      }
      transition={ICON_SPRING}
    >
      <motion.circle
        cx="11"
        cy="11"
        r="7.2"
        animate={reduced ? undefined : { scale: engaged ? 1.04 : 1 }}
        style={{ transformOrigin: '11px 11px' }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M20.5 20.5L16.35 16.35"
        animate={reduced ? undefined : { x: engaged ? 0.65 : 0, y: engaged ? 0.65 : 0 }}
        transition={ICON_SPRING}
      />
    </motion.svg>
  );
};

export const MotionHomeIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M3 10.5L12 3l9 7.5"
        animate={reduced ? undefined : { y: engaged ? -1.1 : 0 }}
        transition={ICON_SPRING}
      />
      <path d="M5.5 9.8V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.8" />
      <motion.path
        d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"
        animate={reduced ? undefined : { pathLength: engaged ? 1 : 0.86 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionDashboardIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 20h18" />
      <motion.rect
        x="5"
        y="12"
        width="3.2"
        height="8"
        rx="1"
        animate={reduced ? undefined : { scaleY: engaged ? 1.16 : 1 }}
        style={{ transformOrigin: '6.6px 20px' }}
        transition={ICON_SPRING}
      />
      <motion.rect
        x="10.4"
        y="7.5"
        width="3.2"
        height="12.5"
        rx="1"
        animate={reduced ? undefined : { scaleY: engaged ? 1.1 : 1 }}
        style={{ transformOrigin: '12px 20px' }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.035 : 0 }}
      />
      <motion.rect
        x="15.8"
        y="4.5"
        width="3.2"
        height="15.5"
        rx="1"
        animate={reduced ? undefined : { scaleY: engaged ? 1.08 : 1 }}
        style={{ transformOrigin: '17.4px 20px' }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.07 : 0 }}
      />
    </svg>
  );
};

export const MotionPlannerIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M3.5 7.2l1.6 1.6 3.1-3.1"
        animate={reduced ? undefined : { scale: engaged ? 1.12 : 1 }}
        style={{ transformOrigin: '5.5px 7px' }}
        transition={ICON_SPRING}
      />
      <motion.line
        x1="11.5"
        y1="7"
        x2="20.5"
        y2="7"
        animate={reduced ? undefined : { x2: engaged ? 21 : 20 }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M3.5 12.2l1.6 1.6 3.1-3.1"
        animate={reduced ? undefined : { scale: engaged ? 1.12 : 1 }}
        style={{ transformOrigin: '5.5px 12px' }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.04 : 0 }}
      />
      <line x1="11.5" y1="12" x2="20.5" y2="12" />
      <rect x="4" y="16" width="3.2" height="3.2" rx="0.8" />
      <line x1="11.5" y1="17.6" x2="18.5" y2="17.6" />
    </svg>
  );
};

export const MotionClockIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <motion.path
        d="M12 7v5l3.2 2"
        animate={reduced ? undefined : { rotate: engaged ? 28 : 0 }}
        style={{ transformOrigin: '12px 12px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionCalendarIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" />
      <motion.line
        x1="8"
        y1="2.5"
        x2="8"
        y2="6"
        animate={reduced ? undefined : { y: engaged ? -0.9 : 0 }}
        transition={ICON_SPRING}
      />
      <motion.line
        x1="16"
        y1="2.5"
        x2="16"
        y2="6"
        animate={reduced ? undefined : { y: engaged ? -0.9 : 0 }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.04 : 0 }}
      />
      <motion.rect
        x="7.2"
        y="13"
        width="3.6"
        height="3.6"
        rx="0.8"
        fill="currentColor"
        stroke="none"
        animate={reduced ? undefined : { scale: engaged ? 1.2 : 0.92, opacity: engaged ? 1 : 0.72 }}
        style={{ transformOrigin: '9px 14.8px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionLibraryIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M5 4v16"
        animate={reduced ? undefined : { y: engaged ? -0.7 : 0 }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M9.5 4v16"
        animate={reduced ? undefined : { y: engaged ? -1.1 : 0 }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.03 : 0 }}
      />
      <motion.path
        d="M14 4v16"
        animate={reduced ? undefined : { y: engaged ? -0.7 : 0 }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.06 : 0 }}
      />
      <motion.path
        d="M17.5 4.8L20.5 19.6"
        animate={reduced ? undefined : { rotate: engaged ? -7 : 0 }}
        style={{ transformOrigin: '20.5px 19.6px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionUsersIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={reduced ? undefined : { x: engaged ? -0.6 : 0 }}
        transition={ICON_SPRING}
      >
        <circle cx="9" cy="8.2" r="3.4" />
        <path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0" />
      </motion.g>
      <motion.g
        animate={reduced ? undefined : { x: engaged ? 0.9 : 0 }}
        transition={ICON_SPRING}
      >
        <path d="M16.2 5.2a3.1 3.1 0 0 1 0 6" />
        <path d="M17.5 14a5.4 5.4 0 0 1 3.9 5.2" />
      </motion.g>
    </svg>
  );
};

export const MotionHeartIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reduced ? undefined : { scale: engaged ? 1.14 : 1 }}
      transition={ICON_SPRING}
    >
      <motion.path
        d="M19.5 12.6L12 20l-7.5-7.4a4.9 4.9 0 0 1 7-6.9l.5.5.5-.5a4.9 4.9 0 0 1 7 6.9Z"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.2 : 0}
      />
    </motion.svg>
  );
};

export const MotionSunMoonIcon: React.FC<{
  darkMode: boolean;
  hovered?: boolean;
  className?: string;
}> = ({ darkMode, hovered = false, className = 'h-4 w-4' }) => {
  const reduced = !!useReducedMotion();
  // When darkMode is true, clicking switches to Light Mode (show Sun).
  // When darkMode is false, clicking switches to Dark Mode (show Moon).
  const showSun = darkMode;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : {
              rotate: showSun ? (hovered ? 45 : 0) : hovered ? -18 : -8,
              scale: hovered ? 1.08 : 1,
            }
      }
      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
    >
      {/* Sun rays fade/scale cleanly when showing Moon */}
      <motion.g
        animate={{
          opacity: showSun ? 1 : 0,
          scale: showSun ? 1 : 0.45,
        }}
        style={{ transformOrigin: '12px 12px' }}
        transition={{ duration: reduced ? 0 : 0.22 }}
      >
        <line x1="12" y1="2.5" x2="12" y2="4.6" />
        <line x1="12" y1="19.4" x2="12" y2="21.5" />
        <line x1="4.93" y1="4.93" x2="6.4" y2="6.4" />
        <line x1="17.6" y1="17.6" x2="19.07" y2="19.07" />
        <line x1="2.5" y1="12" x2="4.6" y2="12" />
        <line x1="19.4" y1="12" x2="21.5" y2="12" />
        <line x1="4.93" y1="19.07" x2="6.4" y2="17.6" />
        <line x1="17.6" y1="6.4" x2="19.07" y2="4.93" />
      </motion.g>

      {/* Core morphing between Sun disc and Moon crescent */}
      {showSun ? (
        <motion.circle
          key="sun-core"
          cx="12"
          cy="12"
          r="4.2"
          initial={reduced ? undefined : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={ICON_SPRING}
        />
      ) : (
        <motion.path
          key="moon-core"
          d="M20.4 14.2A8.2 8.2 0 1 1 9.8 3.6a6.5 6.5 0 0 0 10.6 10.6Z"
          initial={reduced ? undefined : { scale: 0.65, opacity: 0, rotate: -25 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          style={{ transformOrigin: '12px 12px' }}
          transition={ICON_SPRING}
        />
      )}
    </motion.svg>
  );
};

export const MotionUserIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.circle
        cx="12"
        cy="8"
        r="4"
        animate={reduced ? undefined : { y: engaged ? -0.9 : 0 }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M4.5 20a7.5 7.5 0 0 1 15 0"
        animate={reduced ? undefined : { scale: engaged ? 1.04 : 1 }}
        style={{ transformOrigin: '12px 20px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionLogOutIcon: React.FC<MotionIconProps> = ({
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <motion.g
        animate={reduced ? undefined : { x: hovered ? 2.2 : 0 }}
        transition={ICON_SPRING}
      >
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </motion.g>
    </svg>
  );
};

export const MotionMailIcon: React.FC<MotionIconProps> = ({
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="5" width="18" height="14" rx="2.2" />
      <motion.path
        d="M3.5 6.5l8.5 6.2 8.5-6.2"
        animate={reduced ? undefined : { y: hovered ? -1.1 : 0 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionMenuIcon: React.FC<{
  open: boolean;
  className?: string;
}> = ({ open, className = 'h-4 w-4' }) => {
  const reduced = !!useReducedMotion();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        animate={open ? { d: 'M5 5L19 19' } : { d: 'M4 7L20 7' }}
        transition={reduced ? { duration: 0 } : ICON_SPRING}
      />
      <motion.path
        d="M4 12L20 12"
        animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.3 : 1 }}
        style={{ transformOrigin: '12px 12px' }}
        transition={{ duration: reduced ? 0 : 0.16 }}
      />
      <motion.path
        animate={open ? { d: 'M5 19L19 5' } : { d: 'M4 17L20 17' }}
        transition={reduced ? { duration: 0 } : ICON_SPRING}
      />
    </svg>
  );
};

export const MotionChevronDownIcon: React.FC<{
  rotated: boolean;
  className?: string;
}> = ({ rotated, className = 'h-4 w-4' }) => {
  const reduced = !!useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reduced ? { rotate: rotated ? 180 : 0 } : { rotate: rotated ? 180 : 0 }}
      transition={reduced ? { duration: 0 } : ICON_SPRING}
    >
      <polyline points="6 9 12 15 18 9" />
    </motion.svg>
  );
};

export const MotionArrowUpIcon: React.FC<MotionIconProps> = ({
  hovered = false,
  className = 'h-3.5 w-3.5',
}) => {
  const reduced = !!useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reduced ? undefined : { y: hovered ? -2.2 : 0 }}
      transition={ICON_SPRING}
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </motion.svg>
  );
};

export const MotionStudyBoardIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reduced ? undefined : { rotate: engaged ? -5 : 0, scale: engaged ? 1.08 : 1 }}
      transition={ICON_SPRING}
    >
      <path d="M15.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L15.5 3Z" />
      <motion.path
        d="M15 3v5h5"
        animate={reduced ? undefined : { scale: engaged ? 1.12 : 1 }}
        style={{ transformOrigin: '17.5px 5.5px' }}
        transition={ICON_SPRING}
      />
      <line x1="8" y1="12" x2="15" y2="12" />
      <line x1="8" y1="16" x2="12.5" y2="16" />
    </motion.svg>
  );
};

export const MotionKnowledgeHubIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a2.5 2.5 0 0 1 0-5H20" />
      <motion.circle
        cx="12.5"
        cy="9"
        r="2.2"
        animate={reduced ? undefined : { scale: engaged ? 1.18 : 1 }}
        style={{ transformOrigin: '12.5px 9px' }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M9.5 13.5h6"
        animate={reduced ? undefined : { pathLength: engaged ? 1 : 0.75 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionRevisionStudioIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
      <motion.polygon
        points="10,9 15.8,12 10,15"
        fill="currentColor"
        animate={reduced ? undefined : { scale: engaged ? 1.18 : 1, x: engaged ? 0.5 : 0 }}
        style={{ transformOrigin: '12px 12px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionPracticeArenaIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <motion.circle
        cx="12"
        cy="12"
        r="5.2"
        animate={reduced ? undefined : { scale: engaged ? 1.1 : 1 }}
        style={{ transformOrigin: '12px 12px' }}
        transition={ICON_SPRING}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="1.8"
        fill="currentColor"
        animate={reduced ? undefined : { scale: engaged ? 1.25 : 1 }}
        style={{ transformOrigin: '12px 12px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionQuestionBankIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-4 w-4',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <motion.line
        x1="8"
        y1="13"
        x2="16"
        y2="13"
        animate={reduced ? undefined : { pathLength: engaged ? 1 : 0.85 }}
        transition={ICON_SPRING}
      />
      <motion.line
        x1="8"
        y1="17"
        x2="13.5"
        y2="17"
        animate={reduced ? undefined : { pathLength: engaged ? 1 : 0.78 }}
        transition={{ ...ICON_SPRING, delay: engaged ? 0.04 : 0 }}
      />
    </svg>
  );
};

export const MotionLayersIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-3.5 w-3.5',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.polygon
        points="12 2.5 2.5 7.5 12 12.5 21.5 7.5 12 2.5"
        animate={reduced ? undefined : { y: engaged ? -0.9 : 0 }}
        transition={ICON_SPRING}
      />
      <polyline points="2.5 12 12 17 21.5 12" />
      <motion.polyline
        points="2.5 16.5 12 21.5 21.5 16.5"
        animate={reduced ? undefined : { y: engaged ? 0.9 : 0 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const MotionZapIcon: React.FC<MotionIconProps> = ({
  active = false,
  hovered = false,
  className = 'h-3.5 w-3.5',
}) => {
  const reduced = !!useReducedMotion();
  const engaged = active || hovered;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reduced ? undefined : { scale: engaged ? 1.16 : 1, rotate: engaged ? -8 : 0 }}
      transition={ICON_SPRING}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </motion.svg>
  );
};

export const MotionLockIcon: React.FC<MotionIconProps> = ({
  hovered = false,
  className = 'h-3.5 w-3.5',
}) => {
  const reduced = !!useReducedMotion();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <motion.path
        d="M8 11V7a4 4 0 0 1 8 0v4"
        animate={reduced ? undefined : { y: hovered ? -1.1 : 0 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};
