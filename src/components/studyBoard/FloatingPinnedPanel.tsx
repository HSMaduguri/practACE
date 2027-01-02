import React, { useRef, useState } from 'react';
import { GripHorizontal, Info, StickyNote, X } from 'lucide-react';
import { MAX_PINNED_NOTES, StudyBoardNote, StudyBoardSubjectOption } from './types';
import { PinnedNotesContent } from './PinnedNotesContent';

interface FloatingPinnedPanelProps {
  pinnedNotes: StudyBoardNote[];
  subjects: StudyBoardSubjectOption[];
  reason: string;
  onUpdateNote: (id: string, patch: Partial<StudyBoardNote>) => void;
  onUnpinNote: (id: string) => void;
  onOpenBoard: () => void;
  onClose: () => void;
}

export const FloatingPinnedPanel: React.FC<FloatingPinnedPanelProps> = ({
  pinnedNotes,
  subjects,
  reason,
  onUpdateNote,
  onUnpinNote,
  onOpenBoard,
  onClose,
}) => {
  const [position, setPosition] = useState(() => ({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 380) : 24,
    y: 88,
  }));
  const [size, setSize] = useState({ width: 356, height: 470 });

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const handleDragDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const maxX = Math.max(16, window.innerWidth - 160);
    const maxY = Math.max(16, window.innerHeight - 100);
    setPosition({
      x: Math.max(8, Math.min(maxX, Math.round(d.origX + (e.clientX - d.startX)))),
      y: Math.max(8, Math.min(maxY, Math.round(d.origY + (e.clientY - d.startY)))),
    });
  };

  const handleDragUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragRef.current = null;
    }
  };

  const handleResizeDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origW: size.width,
      origH: size.height,
    };
  };

  const handleResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeRef.current;
    if (!r || r.pointerId !== e.pointerId) return;
    setSize({
      width: Math.max(280, Math.min(540, Math.round(r.origW + (e.clientX - r.startX)))),
      height: Math.max(260, Math.min(window.innerHeight - 80, Math.round(r.origH + (e.clientY - r.startY)))),
    });
  };

  const handleResizeUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (resizeRef.current?.pointerId === e.pointerId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      resizeRef.current = null;
    }
  };

  return (
    <div
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      className="hidden md:flex fixed z-[115] flex-col rounded-2xl bg-[#0D1B2A] border border-[#C9A84C]/55 shadow-[0_24px_60px_rgba(0,0,0,0.72)] overflow-hidden"
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handleDragDown}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragUp}
        onPointerCancel={handleDragUp}
        style={{ touchAction: 'none' }}
        className="px-3.5 py-2.5 bg-[#112236] border-b border-[#C9A84C]/25 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
          <StickyNote className="w-4 h-4 text-[#C9A84C] shrink-0" />
          <span className="text-xs font-extrabold text-white truncate">
            Pinned Notes
          </span>
          <span className="font-mono text-[10px] font-bold text-[#C9A84C] shrink-0">
            {pinnedNotes.length}/{MAX_PINNED_NOTES}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBoard}
            className="h-7 px-2.5 rounded-lg bg-[#C9A84C]/15 hover:bg-[#C9A84C]/25 border border-[#C9A84C]/40 text-[#C9A84C] text-[11px] font-bold cursor-pointer"
          >
            Board
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pinned notes panel"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clear browser support explanation banner */}
      <div className="px-3.5 py-2 bg-[#13263d] border-b border-white/10 flex items-start gap-2 text-[11px] leading-snug text-slate-300 shrink-0">
        <Info className="w-3.5 h-3.5 text-[#C9A84C] shrink-0 mt-0.5" />
        <span>{reason}</span>
      </div>

      {/* Synced Pinned Notes List */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <PinnedNotesContent
          pinnedNotes={pinnedNotes}
          subjects={subjects}
          onUpdateNote={onUpdateNote}
          onUnpinNote={onUnpinNote}
        />
      </div>

      {/* Corner Resize Handle */}
      <div
        onPointerDown={handleResizeDown}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeUp}
        onPointerCancel={handleResizeUp}
        title="Drag to resize panel"
        style={{ touchAction: 'none' }}
        className="absolute bottom-0 right-0 w-7 h-7 flex items-end justify-end p-1.5 cursor-nwse-resize"
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
          <path
            d="M9.5 3L3 9.5M9.5 6.8L6.8 9.5"
            stroke="#C9A84C"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      </div>
    </div>
  );
};
