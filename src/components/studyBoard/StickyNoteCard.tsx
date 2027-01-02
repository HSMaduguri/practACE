import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  Circle,
  Copy,
  GripHorizontal,
  Heading,
  Highlighter,
  List,
  MessageSquare,
  Pin,
  RectangleHorizontal,
  SlidersHorizontal,
  Square,
  Trash2,
} from 'lucide-react';
import {
  MAX_NOTE_HEIGHT,
  MAX_NOTE_WIDTH,
  MIN_NOTE_HEIGHT,
  MIN_NOTE_WIDTH,
  NOTE_COLOR_LIST,
  NOTE_COLORS,
  NOTE_FONT_LIST,
  NOTE_FONTS,
  NOTE_SIZE_PRESETS,
  NoteColorKey,
  NoteFontStyle,
  NoteShape,
  NoteSizePreset,
  StudyBoardNote,
  StudyBoardSubjectOption,
  getDimensionsForShapeAndSize,
} from './types';
import { RichNoteContent, applyInlineWrapper, applyLinePrefix } from './RichNoteContent';

interface StickyNoteCardProps {
  note: StudyBoardNote;
  isSelected: boolean;
  autoFocusEdit?: boolean;
  zoomScale?: number;
  subjects: StudyBoardSubjectOption[];
  canvasBounds: { width: number; height: number };
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<StudyBoardNote>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
  onTogglePin: (id: string) => void;
  onAutoFocusConsumed?: () => void;
}

/** Deterministic subtle paper tilt (-1.35deg to +1.35deg) so wall notes feel physical */
function getRestingTilt(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const normalized = ((Math.abs(hash) % 270) - 135) / 100;
  return Number(normalized.toFixed(2));
}

const SPRING_TACTILE = { type: 'spring' as const, stiffness: 360, damping: 26, mass: 0.85 };
const SPRING_POP = { type: 'spring' as const, stiffness: 460, damping: 30 };

export const StickyNoteCard: React.FC<StickyNoteCardProps> = ({
  note,
  isSelected,
  autoFocusEdit = false,
  zoomScale = 1,
  subjects,
  canvasBounds,
  onSelect,
  onUpdate,
  onDuplicate,
  onDelete,
  onBringToFront,
  onSendToBack,
  onTogglePin,
  onAutoFocusConsumed,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const noteCardRef = useRef<HTMLDivElement | null>(null);

  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    noteX: number;
    noteY: number;
  } | null>(null);

  const resizeOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);

  const theme = NOTE_COLORS[note.color] || NOTE_COLORS.parchment;
  const font = NOTE_FONTS[note.fontStyle] || NOTE_FONTS.kalam;
  const isCircle = note.shape === 'circle';
  const isSpeech = note.shape === 'speech';
  const restingTilt = useMemo(() => getRestingTilt(note.id), [note.id]);

  // Immediately focus newly created notes for FigJam-style frictionless ideation
  useEffect(() => {
    if (autoFocusEdit && isSelected) {
      setIsEditing(true);
      onAutoFocusConsumed?.();
    }
  }, [autoFocusEdit, isSelected, onAutoFocusConsumed]);

  useEffect(() => {
    if (!isSelected) {
      setIsEditing(false);
      setShowStylePanel(false);
    }
  }, [isSelected]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, select, textarea, input')) return;
    e.stopPropagation();
    onSelect(note.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      noteX: note.x,
      noteY: note.y,
    };
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    e.stopPropagation();
    const scale = zoomScale || 1;
    const dx = (e.clientX - origin.startX) / scale;
    const dy = (e.clientY - origin.startY) / scale;
    const maxX = Math.max(16, canvasBounds.width - Math.min(note.width, 160));
    const maxY = Math.max(16, canvasBounds.height - Math.min(note.height, 140));
    const nextX = Math.max(8, Math.min(maxX, Math.round(origin.noteX + dx)));
    const nextY = Math.max(8, Math.min(maxY, Math.round(origin.noteY + dy)));
    onUpdate(note.id, { x: nextX, y: nextY });
  };

  const handleDragPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOriginRef.current = null;
    setIsDragging(false);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect(note.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsResizing(true);
    resizeOriginRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: note.width,
      startHeight: note.height,
    };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = resizeOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    e.stopPropagation();
    const scale = zoomScale || 1;
    const dx = (e.clientX - origin.startX) / scale;
    const dy = (e.clientY - origin.startY) / scale;
    if (isCircle) {
      const delta = Math.max(dx, dy);
      const nextSide = Math.max(
        MIN_NOTE_WIDTH,
        Math.min(440, Math.round(origin.startWidth + delta))
      );
      onUpdate(note.id, { width: nextSide, height: nextSide });
      return;
    }
    const nextWidth = Math.max(
      MIN_NOTE_WIDTH,
      Math.min(MAX_NOTE_WIDTH, Math.round(origin.startWidth + dx))
    );
    const nextHeight = Math.max(
      MIN_NOTE_HEIGHT,
      Math.min(MAX_NOTE_HEIGHT, Math.round(origin.startHeight + dy))
    );
    onUpdate(note.id, { width: nextWidth, height: nextHeight });
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = resizeOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeOriginRef.current = null;
    setIsResizing(false);
  };

  const applyFormat = (kind: 'heading' | 'bullet' | 'bold' | 'highlight') => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : note.content.length;
    const end = el ? el.selectionEnd : note.content.length;

    let result;
    if (kind === 'heading') {
      result = applyLinePrefix(note.content, start, end, '# ');
    } else if (kind === 'bullet') {
      result = applyLinePrefix(note.content, start, end, '- ');
    } else if (kind === 'bold') {
      result = applyInlineWrapper(note.content, start, end, '**', 'bold text');
    } else {
      result = applyInlineWrapper(note.content, start, end, '==', 'highlighted');
    }

    onUpdate(note.id, { content: result.nextValue });
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(
          result.nextSelectionStart,
          result.nextSelectionEnd
        );
      }
    });
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applyFormat('bold');
    } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      applyFormat('highlight');
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      setIsEditing(false);
    }
  };

  const handleChangeShape = (shape: NoteShape) => {
    const dims = getDimensionsForShapeAndSize(shape, note.sizePreset);
    onUpdate(note.id, { shape, width: dims.width, height: dims.height });
  };

  const handleChangeSize = (sizePreset: NoteSizePreset) => {
    const dims = getDimensionsForShapeAndSize(note.shape, sizePreset);
    onUpdate(note.id, { sizePreset, width: dims.width, height: dims.height });
  };

  const handleChangeColor = (color: NoteColorKey) => {
    onUpdate(note.id, { color });
  };

  const handleChangeFontStyle = (fontStyle: NoteFontStyle) => {
    onUpdate(note.id, { fontStyle });
  };

  const activeSubjectLabel =
    note.subjectId
      ? subjects.find((s) => s.code === note.subjectId)?.shortName || note.subjectId
      : null;

  // Position contextual floating bar safely above note (or below if near top)
  const toolbarBelow = note.y < 120;

  const targetRotate = prefersReducedMotion
    ? 0
    : isDragging
    ? restingTilt + 2.2
    : isSelected || isEditing || isResizing
    ? 0
    : restingTilt;

  const targetScale = prefersReducedMotion
    ? 1
    : isDragging
    ? 1.045
    : 1;

  return (
    <motion.div
      ref={noteCardRef}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.82, y: 12, rotate: restingTilt - 4 }
      }
      animate={{
        opacity: 1,
        scale: targetScale,
        y: isDragging && !prefersReducedMotion ? -4 : 0,
        rotate: targetRotate,
      }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.78, y: 10, transition: { duration: 0.16 } }
      }
      whileHover={
        prefersReducedMotion || isDragging || isEditing || isResizing
          ? undefined
          : { y: -2 }
      }
      transition={isDragging || isResizing ? { duration: 0.12 } : SPRING_TACTILE}
      style={{
        left: `${note.x}px`,
        top: `${note.y}px`,
        width: `${note.width}px`,
        height: `${note.height}px`,
        zIndex: isDragging ? note.zIndex + 900 : isSelected ? note.zIndex + 500 : note.zIndex,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(note.id);
      }}
      className={`pointer-events-auto absolute select-none ${isDragging ? 'cursor-grabbing' : ''}`}
    >
      {/* Contextual Floating FigJam-Style Action Bar when selected */}
      <AnimatePresence>
        {isSelected && !isDragging && (
          <motion.div
            key="note-toolbar"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: toolbarBelow ? -6 : 6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: toolbarBelow ? -4 : 4 }
            }
            transition={SPRING_POP}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className={`absolute left-1/2 -translate-x-1/2 ${
              toolbarBelow ? 'top-[calc(100%+12px)]' : 'bottom-[calc(100%+12px)]'
            } z-40 flex flex-col items-center gap-2`}
          >
            <div className="flex items-center gap-1 px-2 py-1.5 rounded-2xl bg-[#102136]/95 backdrop-blur-xl border border-[#C9A84C]/38 shadow-[0_14px_38px_rgba(0,0,0,0.58)] whitespace-nowrap">
              {/* Pin toggle */}
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                onClick={() => onTogglePin(note.id)}
                title={note.isPinned ? 'Unpin note' : 'Pin note for Picture-in-Picture (max 3)'}
                aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                className={`h-8 px-2.5 rounded-xl flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  note.isPinned
                    ? 'bg-[#C9A84C] text-[#0D1B2A]'
                    : 'text-[#e2e8f0] hover:bg-white/10 hover:text-[#C9A84C]'
                }`}
              >
                <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
                <span>{note.isPinned ? 'Pinned' : 'Pin'}</span>
              </motion.button>

              <span className="h-4 w-px bg-white/12 mx-0.5" />

              {/* Direct One-Click Matte Paper Color Swatches (Mobbin / FigJam pattern) */}
              <div className="flex items-center gap-1 px-0.5">
                {NOTE_COLOR_LIST.map((c) => {
                  const active = note.color === c.key;
                  return (
                    <motion.button
                      key={c.key}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.16 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                      onClick={() => handleChangeColor(c.key)}
                      title={`Paper: ${c.label}`}
                      aria-label={`Change colour to ${c.label}`}
                      style={{ backgroundColor: c.swatch }}
                      className={`w-5 h-5 rounded-full border transition-shadow cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#C9A84C] ring-offset-2 ring-offset-[#102136] border-black/30'
                          : 'border-black/30 opacity-85 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="h-4 w-px bg-white/12 mx-0.5" />

              {/* Shape / Size / Font / Subject Style Drawer toggle */}
              <button
                type="button"
                onClick={() => setShowStylePanel((prev) => !prev)}
                title="Change shape, size, handwriting, or subject"
                aria-expanded={showStylePanel}
                className={`h-8 px-2.5 rounded-xl flex items-center gap-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  showStylePanel
                    ? 'bg-[#C9A84C]/22 text-[#C9A84C] border border-[#C9A84C]/45'
                    : 'text-[#e2e8f0] hover:bg-white/10 hover:text-[#C9A84C]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Style</span>
              </button>

              <span className="h-4 w-px bg-white/12 mx-0.5" />

              {/* Layering */}
              <button
                type="button"
                onClick={() => onBringToFront(note.id)}
                title="Bring to front"
                aria-label="Bring to front"
                className="h-8 w-8 rounded-xl flex items-center justify-center text-[#e2e8f0] hover:bg-white/10 hover:text-[#C9A84C] transition-colors cursor-pointer"
              >
                <ArrowUpToLine className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSendToBack(note.id)}
                title="Send to back"
                aria-label="Send to back"
                className="h-8 w-8 rounded-xl flex items-center justify-center text-[#e2e8f0] hover:bg-white/10 hover:text-[#C9A84C] transition-colors cursor-pointer"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
              </button>

              {/* Duplicate */}
              <button
                type="button"
                onClick={() => onDuplicate(note.id)}
                title="Duplicate note (Ctrl+D)"
                aria-label="Duplicate note"
                className="h-8 w-8 rounded-xl flex items-center justify-center text-[#e2e8f0] hover:bg-white/10 hover:text-[#C9A84C] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              {/* Delete */}
              <button
                type="button"
                onClick={() => onDelete(note.id)}
                title="Delete note (Del)"
                aria-label="Delete note"
                className="h-8 w-8 rounded-xl flex items-center justify-center text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Expanded Style & Subject Frosted Popover */}
            <AnimatePresence>
              {showStylePanel && (
                <motion.div
                  key="style-popover"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, y: toolbarBelow ? -6 : 6 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, y: toolbarBelow ? -4 : 4 }
                  }
                  transition={SPRING_POP}
                  className="w-[284px] p-3.5 rounded-2xl bg-[#102136]/96 backdrop-blur-xl border border-[#C9A84C]/38 shadow-[0_18px_46px_rgba(0,0,0,0.68)] space-y-3 text-left"
                >
                  {/* Shapes */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-300">Shape</span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { key: 'square', icon: Square, label: 'Square' },
                          { key: 'rectangle', icon: RectangleHorizontal, label: 'Rectangle' },
                          { key: 'circle', icon: Circle, label: 'Circle' },
                          { key: 'speech', icon: MessageSquare, label: 'Speech bubble' },
                        ] as const
                      ).map(({ key, icon: Icon, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleChangeShape(key)}
                          title={label}
                          aria-label={label}
                          className={`h-8 w-8 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                            note.shape === key
                              ? 'bg-[#C9A84C] text-[#0D1B2A] border-[#C9A84C]'
                              : 'bg-[#0D1B2A] text-slate-300 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-300">Size</span>
                    <div className="flex items-center gap-1">
                      {NOTE_SIZE_PRESETS.map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => handleChangeSize(preset.key)}
                          className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            note.sizePreset === preset.key
                              ? 'bg-[#C9A84C] text-[#0D1B2A] border-[#C9A84C]'
                              : 'bg-[#0D1B2A] text-slate-300 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Handwritten Font Styles */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-300">Handwriting</span>
                    <div className="flex items-center gap-1">
                      {NOTE_FONT_LIST.map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => handleChangeFontStyle(f.key)}
                          style={{ fontFamily: f.fontFamily }}
                          className={`h-7 px-2.5 rounded-lg text-[13px] font-bold border transition-colors cursor-pointer leading-none ${
                            (note.fontStyle || 'kalam') === f.key
                              ? 'bg-[#C9A84C] text-[#0D1B2A] border-[#C9A84C]'
                              : 'bg-[#0D1B2A] text-slate-200 border-white/10 hover:border-[#C9A84C]/50'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject Tag */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] font-semibold text-slate-300">Subject</span>
                    <select
                      value={note.subjectId || ''}
                      onChange={(e) =>
                        onUpdate(note.id, { subjectId: e.target.value ? e.target.value : null })
                      }
                      className="flex-1 max-w-[182px] h-8 px-2.5 rounded-lg bg-[#0D1B2A] border border-white/15 text-xs font-medium text-slate-100 focus:outline-none focus:border-[#C9A84C] cursor-pointer"
                    >
                      <option value="">General (Untagged)</option>
                      {subjects.map((sub) => (
                        <option key={sub.code} value={sub.code}>
                          {sub.code} — {sub.shortName}
                        </option>
                      ))}
                      {note.subjectId && !subjects.some((s) => s.code === note.subjectId) && (
                        <option value={note.subjectId}>{note.subjectId}</option>
                      )}
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sticky Note Matte Paper Body */}
      <div
        style={{
          backgroundColor: theme.bg,
          borderColor: isSelected ? '#C9A84C' : theme.border,
          color: theme.ink,
          boxShadow: isDragging
            ? '0 28px 54px -10px rgba(0, 0, 0, 0.66), 0 8px 18px -6px rgba(0, 0, 0, 0.45), 0 0 0 2px rgba(201, 168, 76, 0.78)'
            : isSelected
            ? '0 16px 36px -8px rgba(0, 0, 0, 0.52), 0 0 0 2px rgba(201, 168, 76, 0.9)'
            : '0 12px 26px -8px rgba(0, 0, 0, 0.46), 0 2px 6px -2px rgba(0, 0, 0, 0.28)',
        }}
        className={`relative w-full h-full border flex flex-col overflow-hidden transition-[box-shadow,border-color] duration-150 ${
          isCircle ? 'rounded-full' : isSpeech ? 'rounded-2xl' : 'rounded-xl'
        }`}
      >
        {/* Subtle Matte Paper Fiber & Top Edge Sheen */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, transparent 18%, rgba(13,27,42,0.035) 100%)',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Drag Handle Header */}
        <div
          onPointerDown={handleDragPointerDown}
          onPointerMove={handleDragPointerMove}
          onPointerUp={handleDragPointerUp}
          onPointerCancel={handleDragPointerUp}
          style={{
            backgroundColor: isCircle ? 'transparent' : theme.headerBg,
            borderBottomColor: isCircle ? 'transparent' : theme.border,
            touchAction: 'none',
          }}
          className={`relative z-10 flex items-center justify-between gap-1.5 shrink-0 ${
            isCircle ? 'pt-5 pb-1 px-8 justify-center' : 'px-2.5 py-1.5 border-b'
          } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <GripHorizontal
              style={{ color: theme.mutedInk }}
              className="w-4 h-4 opacity-65 shrink-0"
            />
            {activeSubjectLabel && (
              <span
                style={{
                  color: theme.ink,
                }}
                className="font-mono text-[10.5px] font-bold tracking-wide truncate max-w-[125px] opacity-85"
                title={activeSubjectLabel}
              >
                {note.subjectId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.85 }}
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note.id);
              }}
              title={note.isPinned ? 'Pinned — click to unpin' : 'Pin note (max 3)'}
              aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
              style={{
                color: note.isPinned ? '#0D1B2A' : theme.mutedInk,
                backgroundColor: note.isPinned ? '#C9A84C' : 'transparent',
              }}
              className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-black/10 transition-colors cursor-pointer"
            >
              <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
            </motion.button>
          </div>
        </div>

        {/* Rich Text Formatting Mini-Bar when editing */}
        <AnimatePresence initial={false}>
          {isEditing && (
            <motion.div
              key="format-bar"
              initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                backgroundColor: theme.headerBg,
                borderBottomColor: theme.border,
              }}
              className={`relative z-10 flex items-center gap-1 shrink-0 border-b overflow-hidden ${
                isCircle ? 'justify-center px-6 py-1' : 'px-2 py-1'
              }`}
            >
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyFormat('heading')}
                title="Heading (# )"
                aria-label="Toggle heading"
                style={{ color: theme.ink }}
                className="h-6 w-7 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <Heading className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyFormat('bullet')}
                title="Bullet point (- )"
                aria-label="Toggle bullet point"
                style={{ color: theme.ink }}
                className="h-6 w-7 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyFormat('bold')}
                title="Bold (Ctrl+B)"
                aria-label="Bold"
                style={{ color: theme.ink }}
                className="h-6 w-7 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyFormat('highlight')}
                title="Highlight (Ctrl+Shift+H)"
                aria-label="Highlight"
                style={{ color: theme.ink }}
                className="h-6 w-7 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <Highlighter className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editable / Rendered Note Content Area */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelect(note.id);
            if (!isEditing) {
              setIsEditing(true);
            }
          }}
          className={`relative z-10 flex-1 min-h-0 overflow-y-auto cursor-text ${
            isCircle ? 'px-9 pb-9 pt-1' : 'px-3.5 py-2.5'
          }`}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={note.content}
              onChange={(e) => onUpdate(note.id, { content: e.target.value })}
              onKeyDown={handleEditorKeyDown}
              placeholder="Write note… Use # Heading, - Bullet, **bold**, ==highlight=="
              style={{
                color: theme.ink,
                caretColor: '#0D1B2A',
                fontFamily: font.fontFamily,
                fontSize: `${font.bodySizePx}px`,
                lineHeight: font.lineHeight,
              }}
              className={`w-full h-full min-h-[84px] resize-none bg-transparent border-0 focus:outline-none placeholder:opacity-55 ${
                isCircle ? 'text-center' : 'text-left'
              }`}
            />
          ) : (
            <RichNoteContent
              content={note.content}
              theme={theme}
              fontStyle={note.fontStyle}
              centered={isCircle}
            />
          )}
        </div>

        {/* Drag-to-Resize Corner Handle (Mouse & Touch) */}
        <div
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          onPointerCancel={handleResizePointerUp}
          title="Drag to resize note"
          aria-label="Resize note"
          style={{ touchAction: 'none' }}
          className={`absolute ${
            isCircle ? 'bottom-3 right-3' : 'bottom-0 right-0'
          } w-9 h-9 flex items-end justify-end p-1.5 cursor-nwse-resize group z-20 transition-opacity ${
            isResizing ? 'opacity-100' : 'opacity-55 hover:opacity-100'
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="pointer-events-none"
          >
            <path
              d="M10.5 3.5L3.5 10.5M10.5 7.5L7.5 10.5"
              stroke={theme.mutedInk}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Live Resize Dimensions HUD (Figma/FigJam UX pattern) */}
      <AnimatePresence>
        {isResizing && (
          <motion.div
            key="resize-hud"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute -bottom-8 right-0 z-50 px-2 py-0.5 rounded-md bg-[#102136] border border-[#C9A84C]/55 text-[#C9A84C] font-mono text-[10.5px] font-bold tabular-nums shadow-lg whitespace-nowrap"
          >
            {note.width} × {note.height}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Speech Bubble Pointer Tail */}
      {isSpeech && (
        <svg
          width="26"
          height="16"
          viewBox="0 0 26 16"
          fill="none"
          className="absolute -bottom-[14px] left-8 pointer-events-none drop-shadow-[0_4px_4px_rgba(0,0,0,0.28)]"
        >
          <path d="M2 0 L12 14 L22 0 Z" fill={theme.bg} />
          <path
            d="M2 0 L12 14 L22 0"
            stroke={isSelected ? '#C9A84C' : theme.border}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </motion.div>
  );
};
