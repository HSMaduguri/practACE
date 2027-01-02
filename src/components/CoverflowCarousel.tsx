/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
  type AnimationPlaybackControls,
} from 'motion/react';

export interface CoverflowItem {
  title: string;
  badge: string;
  description: string;
  footerLabel?: string;
  icon: string;
  accentText: string;
  accentBg: string;
  onClick?: () => void;
}

interface CoverflowCarouselProps {
  items: CoverflowItem[];
  prefersReducedMotion: boolean;
  ariaLabel: string;
  statusVariant?: 'live' | 'upcoming';
  pauseMs?: number;
  initialIndex?: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function wrapSigned(value: number, span: number): number {
  const half = span / 2;
  return (((value + half) % span) + span) % span - half;
}

interface CoverflowCardProps {
  item: CoverflowItem;
  index: number;
  total: number;
  trackPosition: MotionValue<number>;
  slotSpan: number;
  cardWidth: number;
  isCompact: boolean;
  isCentered: boolean;
  statusVariant: 'live' | 'upcoming';
  onSelectCard: (index: number) => void;
}

const CoverflowCard: React.FC<CoverflowCardProps> = ({
  item,
  index,
  total,
  trackPosition,
  slotSpan,
  cardWidth,
  isCompact,
  isCentered,
  statusVariant,
  onSelectCard,
}) => {
  const totalSpan = total * slotSpan;
  const offset = useTransform(trackPosition, (pos: number) =>
    wrapSigned(index * slotSpan - pos, totalSpan)
  );

  const step1 = isCompact ? cardWidth * 0.64 : cardWidth * 0.72;
  const step2 = isCompact ? cardWidth * 1.05 : cardWidth * 1.24;
  const step3 = isCompact ? cardWidth * 1.38 : cardWidth * 1.62;

  const x = useTransform(
    offset,
    [-3 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3 * slotSpan],
    [-step3, -step2, -step1, 0, step1, step2, step3]
  );

  const rotateY = useTransform(
    offset,
    [-2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan],
    [32, 22, 0, -22, -32]
  );

  const scale = useTransform(
    offset,
    [-3 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3 * slotSpan],
    [0.62, 0.72, 0.83, 1, 0.83, 0.72, 0.62]
  );

  const y = useTransform(
    offset,
    [-2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan],
    [24, 14, -4, 14, 24]
  );

  const opacity = useTransform(
    offset,
    [-3.15 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3.15 * slotSpan],
    [0, isCompact ? 0.12 : 0.44, isCompact ? 0.52 : 0.78, 1, isCompact ? 0.52 : 0.78, isCompact ? 0.12 : 0.44, 0]
  );

  const zIndex = useTransform(offset, (v: number) => Math.max(1, Math.round(1000 - Math.abs(v))));

  const tabY = useTransform(offset, [-slotSpan * 0.65, 0, slotSpan * 0.65], [14, -30, 14]);
  const tabOpacity = useTransform(offset, [-slotSpan * 0.52, 0, slotSpan * 0.52], [0, 1, 0]);

  const indexLabel = String(index + 1).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');
  const isClickableLive = isCentered && statusVariant === 'live' && typeof item.onClick === 'function';

  return (
    <motion.div
      style={{ zIndex, x, y, width: cardWidth }}
      className="absolute top-1/2 left-1/2 -ml-[calc(var(--cf-w)/2)] -mt-[146px] sm:-mt-[154px] will-change-transform"
    >
      <motion.div
        style={{
          transformPerspective: 920,
          rotateY,
          scale,
          opacity,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full will-change-transform"
      >
        {/* Rising Folder Tab behind centered card */}
        <motion.div
          aria-hidden="true"
          style={{ y: tabY, opacity: tabOpacity }}
          className="pa-coverflow-tab pointer-events-none absolute top-0 left-5 right-5 h-9 px-4 rounded-t-xl border border-b-0 flex items-center justify-between text-[11.5px] font-bold tracking-wide"
        >
          <span className={`truncate ${item.accentText}`}>{item.badge}</span>
          <span className="font-mono tabular-nums text-[#94a3b8] shrink-0">
            {indexLabel} / {totalLabel}
          </span>
        </motion.div>

        <button
          type="button"
          data-centered={isCentered ? 'true' : 'false'}
          aria-current={isCentered ? 'true' : undefined}
          onClick={() => onSelectCard(index)}
          className={`relative z-10 w-full min-h-[292px] sm:min-h-[308px] pa-flow-card p-6 sm:p-7 rounded-2xl border flex flex-col items-start justify-between text-left group ${
            isCentered && !isClickableLive
              ? 'cursor-grab active:cursor-grabbing'
              : 'cursor-pointer'
          }`}
        >
          <div className="flex flex-col items-start w-full">
            <div className="w-full flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-11 h-11 rounded-xl shrink-0 ${item.accentBg}`}>
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                </div>
                <span className={`text-[14px] font-bold tracking-wide truncate ${item.accentText}`}>
                  {item.badge}
                </span>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-[#cbd5e1] opacity-85 shrink-0">
                {indexLabel}
              </span>
            </div>

            <h3 className="text-[19px] sm:text-[21px] leading-[1.26] font-extrabold text-[#F8FAFC] tracking-[-0.015em] mb-2.5 group-hover:text-[#ffc174] transition-colors">
              {item.title}
            </h3>

            <p className="text-[15.5px] sm:text-[16.5px] font-medium leading-[1.62] text-[#dce6f4]">
              {item.description}
            </p>
          </div>

          {statusVariant === 'live' ? (
            <div className="w-full mt-6 pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#56e5a9] group-hover:text-[#ffc174] transition-colors">
              <span>{item.footerLabel || 'Open in Study Space'}</span>
              <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                arrow_forward
              </span>
            </div>
          ) : (
            <div className="w-full mt-6 pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#ffc174]">
              <span>In Development · Coming Soon</span>
              <span className="material-symbols-outlined text-[17px] opacity-85">schedule</span>
            </div>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
};

export default function CoverflowCarousel({
  items,
  prefersReducedMotion,
  ariaLabel,
  statusVariant = 'live',
  pauseMs = 3100,
  initialIndex = 0,
}: CoverflowCarouselProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    moved: false,
  });

  const [containerWidth, setContainerWidth] = useState(1120);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [centeredIndex, setCenteredIndex] = useState(initialIndex % Math.max(1, items.length));

  const isCompact = containerWidth < 640;
  const isTablet = containerWidth >= 640 && containerWidth < 1024;
  const cardWidth = isCompact
    ? Math.min(300, Math.max(255, containerWidth - 48))
    : isTablet
      ? 360
      : 400;
  const slotSpan = isCompact ? 260 : isTablet ? 310 : 350;

  const slotSpanRef = useRef(slotSpan);
  const prevSlotSpanRef = useRef(slotSpan);
  const trackPosition = useMotionValue(initialIndex * slotSpan);

  useEffect(() => {
    const prev = prevSlotSpanRef.current;
    if (prev !== slotSpan) {
      const normalized = trackPosition.get() / prev;
      activeAnimRef.current?.stop();
      trackPosition.set(normalized * slotSpan);
      prevSlotSpanRef.current = slotSpan;
    }
    slotSpanRef.current = slotSpan;
  }, [slotSpan, trackPosition]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => setContainerWidth(el.clientWidth || 1120);
    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setIsInView(!!entries[0]?.isIntersecting),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const unsub = trackPosition.on('change', (val) => {
      const len = items.length;
      if (len <= 0) return;
      const next = ((Math.round(val / slotSpanRef.current) % len) + len) % len;
      setCenteredIndex((prev) => (prev === next ? prev : next));
    });
    return () => unsub();
  }, [trackPosition, items.length]);

  const snapToStep = useCallback(
    (stepIndex: number, duration = 0.78) => {
      activeAnimRef.current?.stop();
      const target = stepIndex * slotSpanRef.current;
      if (prefersReducedMotion) {
        trackPosition.set(target);
        return;
      }
      activeAnimRef.current = animate(trackPosition, target, {
        duration,
        ease: EASE_OUT_EXPO,
      });
    },
    [prefersReducedMotion, trackPosition]
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused || !isInView || items.length <= 1) return;
    const timer = window.setInterval(() => {
      if ((typeof document !== 'undefined' && document.hidden) || dragRef.current.active) {
        return;
      }
      const currentStep = Math.round(trackPosition.get() / slotSpanRef.current);
      snapToStep(currentStep + 1, 0.84);
    }, pauseMs);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, isInView, items.length, pauseMs, trackPosition, snapToStep]);

  useEffect(() => {
    return () => {
      activeAnimRef.current?.stop();
    };
  }, []);

  const handleSelectCard = useCallback(
    (idx: number) => {
      if (dragRef.current.moved) return;
      const len = items.length;
      const currentStep = Math.round(trackPosition.get() / slotSpanRef.current);
      const currentMod = ((currentStep % len) + len) % len;
      if (idx === currentMod) {
        const item = items[idx];
        if (statusVariant === 'live' && item?.onClick) {
          item.onClick();
        }
        return;
      }
      let delta = idx - currentMod;
      if (delta > len / 2) delta -= len;
      if (delta < -len / 2) delta += len;
      snapToStep(currentStep + delta, 0.68);
    },
    [items, statusVariant, trackPosition, snapToStep]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activeAnimRef.current?.stop();
    setIsPaused(true);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startPos: trackPosition.get(),
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    drag.velocityX = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastTime = now;
    trackPosition.set(drag.startPos - dx * 1.15);
  };

  const handlePointerEnd = () => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (drag.moved) {
      const projected = trackPosition.get() - drag.velocityX * 160;
      const targetStep = Math.round(projected / slotSpanRef.current);
      snapToStep(targetStep, 0.62);
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 60);
    }
    setIsPaused(false);
  };

  const handleStep = (delta: number) => {
    const currentStep = Math.round(trackPosition.get() / slotSpanRef.current);
    snapToStep(currentStep + delta, 0.66);
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        handlePointerEnd();
        setIsPaused(false);
      }}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStep(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleStep(-1);
        }
      }}
      style={{ '--cf-w': `${cardWidth}px` } as React.CSSProperties}
      className="pa-coverflow-mask relative w-full h-[388px] sm:h-[408px] pt-8 select-none cursor-grab active:cursor-grabbing outline-none overflow-hidden"
    >
      {items.map((item, idx) => (
        <CoverflowCard
          key={item.title}
          item={item}
          index={idx}
          total={items.length}
          trackPosition={trackPosition}
          slotSpan={slotSpan}
          cardWidth={cardWidth}
          isCompact={isCompact}
          isCentered={centeredIndex === idx}
          statusVariant={statusVariant}
          onSelectCard={handleSelectCard}
        />
      ))}
    </div>
  );
}
