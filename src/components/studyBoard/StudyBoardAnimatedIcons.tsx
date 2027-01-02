import React from 'react';
import { motion } from 'motion/react';

const ICON_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 24,
  mass: 0.7,
};

interface AnimatedIconProps {
  active?: boolean;
  hovered?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

export const AnimatedSearchIcon: React.FC<AnimatedIconProps> = ({
  active = false,
  hovered = false,
  reducedMotion = false,
  className = 'w-4 h-4',
}) => {
  const animateState = active || hovered;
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
        reducedMotion
          ? undefined
          : {
              scale: active ? 1.06 : hovered ? 1.08 : 1,
              rotate: active ? -8 : hovered ? -6 : 0,
            }
      }
      transition={ICON_SPRING}
    >
      <motion.circle
        cx="11"
        cy="11"
        r="7.25"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: animateState ? 1.04 : 1,
              }
        }
        style={{ transformOrigin: '11px 11px' }}
        transition={ICON_SPRING}
      />
      <motion.path
        d="M20.5 20.5L16.35 16.35"
        animate={
          reducedMotion
            ? undefined
            : {
                pathLength: active ? 1 : 0.96,
                x: animateState ? 0.6 : 0,
                y: animateState ? 0.6 : 0,
              }
        }
        transition={ICON_SPRING}
      />
    </motion.svg>
  );
};

export const AnimatedFilterIcon: React.FC<AnimatedIconProps> = ({
  active = false,
  hovered = false,
  reducedMotion = false,
  className = 'w-3.5 h-3.5',
}) => {
  const shifted = active || hovered;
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
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <motion.circle
        cy="7"
        r="2.2"
        fill="#0D1B2A"
        animate={reducedMotion ? { cx: active ? 15 : 9 } : { cx: shifted ? 15.5 : 8.5 }}
        transition={ICON_SPRING}
      />
      <motion.circle
        cy="12"
        r="2.2"
        fill="#0D1B2A"
        animate={reducedMotion ? { cx: active ? 8.5 : 15 } : { cx: shifted ? 8.5 : 15.5 }}
        transition={ICON_SPRING}
      />
      <motion.circle
        cy="17"
        r="2.2"
        fill="#0D1B2A"
        animate={reducedMotion ? { cx: active ? 14 : 11 } : { cx: shifted ? 14.5 : 10.5 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const AnimatedPipIcon: React.FC<AnimatedIconProps> = ({
  active = false,
  hovered = false,
  reducedMotion = false,
  className = 'w-4 h-4',
}) => {
  const popped = active || hovered;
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
      <path d="M21 9V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
      <motion.rect
        x="12"
        y="12"
        width="9"
        height="7"
        rx="1.8"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.22 : 0}
        animate={
          reducedMotion
            ? undefined
            : {
                x: popped ? 12.8 : 12,
                y: popped ? 11.2 : 12,
                scale: popped ? 1.06 : 1,
              }
        }
        style={{ transformOrigin: '16.5px 15.5px' }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const AnimatedTidyIcon: React.FC<AnimatedIconProps> = ({
  hovered = false,
  reducedMotion = false,
  className = 'w-4 h-4',
}) => {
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
      <motion.rect
        x="3.5"
        y="3.5"
        width="7"
        height="7"
        rx="1.6"
        animate={reducedMotion ? undefined : { x: hovered ? 4 : 3.5, y: hovered ? 4 : 3.5 }}
        transition={ICON_SPRING}
      />
      <motion.rect
        x="13.5"
        y="3.5"
        width="7"
        height="7"
        rx="1.6"
        animate={reducedMotion ? undefined : { x: hovered ? 13 : 13.5, y: hovered ? 4 : 3.5 }}
        transition={ICON_SPRING}
      />
      <motion.rect
        x="3.5"
        y="13.5"
        width="7"
        height="7"
        rx="1.6"
        animate={reducedMotion ? undefined : { x: hovered ? 4 : 3.5, y: hovered ? 13 : 13.5 }}
        transition={ICON_SPRING}
      />
      <motion.rect
        x="13.5"
        y="13.5"
        width="7"
        height="7"
        rx="1.6"
        animate={reducedMotion ? undefined : { x: hovered ? 13 : 13.5, y: hovered ? 13 : 13.5 }}
        transition={ICON_SPRING}
      />
    </svg>
  );
};

export const AnimatedSceneIcon: React.FC<AnimatedIconProps> = ({
  active = false,
  hovered = false,
  reducedMotion = false,
  className = 'w-4 h-4',
}) => {
  const risen = active || hovered;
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
        cx="16.5"
        cy="8"
        r="2.1"
        animate={
          reducedMotion
            ? undefined
            : {
                cy: risen ? 6.6 : 8.2,
                scale: risen ? 1.15 : 1,
              }
        }
        style={{ transformOrigin: '16.5px 8px' }}
        transition={ICON_SPRING}
      />
      <path d="M3 19L9.2 10.6L13.5 15.8L16.4 12.2L21 19H3Z" />
    </svg>
  );
};

export const AnimatedPlusIcon: React.FC<AnimatedIconProps> = ({
  hovered = false,
  reducedMotion = false,
  className = 'w-4 h-4',
}) => {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={reducedMotion ? undefined : { rotate: hovered ? 90 : 0 }}
      transition={ICON_SPRING}
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </motion.svg>
  );
};

export const AnimatedBoardIcon: React.FC<AnimatedIconProps> = ({
  hovered = false,
  reducedMotion = false,
  className = 'w-4.5 h-4.5',
}) => {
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
      animate={reducedMotion ? undefined : { rotate: hovered ? -6 : 0, scale: hovered ? 1.06 : 1 }}
      transition={ICON_SPRING}
    >
      <path d="M15.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L15.5 3Z" />
      <motion.path
        d="M15 3v5h5"
        animate={reducedMotion ? undefined : { scale: hovered ? 1.08 : 1 }}
        style={{ transformOrigin: '17.5px 5.5px' }}
        transition={ICON_SPRING}
      />
      <line x1="8" y1="12" x2="15" y2="12" />
      <line x1="8" y1="16" x2="12.5" y2="16" />
    </motion.svg>
  );
};
