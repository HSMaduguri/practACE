/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share, PlusSquare, WifiOff, X, Smartphone } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import ModalPortal from './ModalPortal';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'home';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handlePress = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  const label = isIOS ? 'Install on iOS' : 'Install App';

  return (
    <>
      {variant === 'drawer' ? (
        <button
          type="button"
          onClick={handlePress}
          className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-between gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${className}`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="truncate">{label}</span>
          </span>
          <span className="text-[10px] font-mono text-amber-200/90 shrink-0">Offline Ready</span>
        </button>
      ) : variant === 'home' ? (
        <button
          type="button"
          onClick={handlePress}
          className={`pa-glass-pill min-h-[44px] px-4 rounded-xl border text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 text-[#04152b] dark:text-[#F8FAFC] ${className}`}
          title="Install practACE for fast offline access"
        >
          <Download className="h-4 w-4 text-[#7c2d08] dark:text-[#f59e0b] shrink-0" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePress}
          aria-label={label}
          title="Install practACE for fast offline access"
          className={`relative flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:h-11 px-2.5 sm:px-3 rounded-xl border bg-amber-500/12 border-amber-400/40 hover:bg-amber-500/22 text-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap text-xs font-bold ${className}`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className="hidden xl:inline">{label}</span>
        </button>
      )}

      {showIOSGuide && (
        <ModalPortal isOpen={showIOSGuide}>
          <div
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-sm p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-[#071525] border-t sm:border border-slate-700/80 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6 shadow-2xl text-slate-100 space-y-4"
            >
              <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto sm:hidden" />
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold text-white">Install practACE on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                    <Share className="h-4 w-4" />
                  </span>
                  <span>
                    Tap the <strong className="text-white">Share</strong> button in Safari&apos;s bottom toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>, then confirm <strong className="text-white">Add</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[48px] rounded-xl bg-[#E0A33A] hover:bg-[#d1952e] text-[#04152B] text-sm font-extrabold transition cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ hasBottomNav?: boolean }> = ({
  hasBottomNav = false,
}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-3 right-3 sm:left-4 sm:right-auto z-50 flex items-center gap-2.5 rounded-xl bg-[#0b1b2e]/95 border border-amber-400/50 px-3.5 py-2.5 text-xs font-semibold text-amber-200 shadow-2xl backdrop-blur-md ${
        hasBottomNav
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-4'
          : 'bottom-[max(1rem,env(safe-area-inset-bottom,0px))]'
      }`}
    >
      <WifiOff className="h-4 w-4 text-amber-400 shrink-0" />
      <span className="truncate">Offline Mode — Cached study modules and local progress active.</span>
    </div>
  );
};
