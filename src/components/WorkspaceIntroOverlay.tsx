/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import BrandMark from './BrandMark';

const SESSION_KEY_PREFIX = 'practca_workspace_intro_played_v1_';
const playedIntroUidsInMemory = new Set<string>();

export function hasWorkspaceIntroPlayed(uid: string): boolean {
  if (!uid) return false;
  if (playedIntroUidsInMemory.has(uid)) return true;
  try {
    if (sessionStorage.getItem(`${SESSION_KEY_PREFIX}${uid}`) === '1') {
      playedIntroUidsInMemory.add(uid);
      return true;
    }
  } catch {}
  return false;
}

export function markWorkspaceIntroPlayed(uid: string): void {
  if (!uid) return;
  playedIntroUidsInMemory.add(uid);
  try {
    sessionStorage.setItem(`${SESSION_KEY_PREFIX}${uid}`, '1');
  } catch {}
}

export function resetWorkspaceIntroPlayed(uid?: string | null): void {
  if (uid) {
    playedIntroUidsInMemory.delete(uid);
    try {
      sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${uid}`);
    } catch {}
    return;
  }
  playedIntroUidsInMemory.clear();
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(SESSION_KEY_PREFIX)) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {}
}

interface WorkspaceIntroOverlayProps {
  onComplete: () => void;
}

export default function WorkspaceIntroOverlay({ onComplete }: WorkspaceIntroOverlayProps) {
  const [phase, setPhase] = useState<'playing' | 'exiting'>('playing');
  const exitTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    onComplete();
  }, [clearTimers, onComplete]);

  const handleSkip = useCallback(() => {
    clearTimers();
    setPhase((current) => {
      if (current === 'exiting') {
        finishIntro();
        return 'exiting';
      }
      completeTimerRef.current = window.setTimeout(() => {
        finishIntro();
      }, 650);
      return 'exiting';
    });
  }, [clearTimers, finishIntro]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    exitTimerRef.current = window.setTimeout(() => {
      setPhase('exiting');
    }, 7800);

    completeTimerRef.current = window.setTimeout(() => {
      finishIntro();
    }, 8450);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimers();
    };
  }, [clearTimers, finishIntro, handleSkip]);

  const isExiting = phase === 'exiting';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to practACE"
      onClick={handleSkip}
      className={`welcome-intro-curtain welcome-intro-playing fixed inset-0 z-[200] bg-[#030916] flex flex-col items-center justify-center px-4 select-none transition-opacity duration-[650ms] ease-out ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-pointer'
      }`}
    >
      {/* Ambient Gold Halo */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(36rem,92vw)] h-[min(36rem,92vw)] rounded-full bg-[#EAC15A]/[0.06] blur-3xl pointer-events-none"
      />

      {/* Centered Animated Brand Intro */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExiting ? 'scale-95 -translate-y-6 opacity-0' : 'scale-100 translate-y-0 opacity-100'
        }`}
      >
        <div className="mb-2 sm:mb-3 flex flex-col items-center">
          <span className="welcome-intro-heading text-base sm:text-lg md:text-xl font-medium tracking-[0.04em] text-[#e2e8f0] antialiased">
            Welcome to
          </span>
        </div>

        <div className="flex items-center justify-center max-w-full">
          <BrandMark
            showIcon
            showTagline
            animated
            align="center"
            onClick={handleSkip}
            svgClassName="h-20 sm:h-32 md:h-40 lg:h-48 max-w-[90vw]"
          />
        </div>
      </div>

      {/* Skip Intro Button */}
      {!isExiting && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="welcome-skip-btn absolute bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] sm:bottom-8 sm:right-8 z-20 px-4 py-2.5 text-xs font-medium text-[#94a3b8] hover:text-[#f8fafc] bg-[#0d1c2d]/90 hover:bg-[#122131] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Skip Intro
        </button>
      )}
    </div>
  );
}
