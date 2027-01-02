import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Heading,
  Highlighter,
  List,
  PinOff,
  StickyNote,
} from 'lucide-react';
import {
  MAX_PINNED_NOTES,
  NOTE_COLORS,
  NOTE_FONTS,
  StudyBoardNote,
  StudyBoardSubjectOption,
} from './types';
import { RichNoteContent, applyInlineWrapper, applyLinePrefix } from './RichNoteContent';

interface PinnedNotesContentProps {
  pinnedNotes: StudyBoardNote[];
  subjects: StudyBoardSubjectOption[];
  onUpdateNote: (id: string, patch: Partial<StudyBoardNote>) => void;
  onUnpinNote: (id: string) => void;
  onOpenBoard?: () => void;
  inNativePip?: boolean;
}

interface EditablePinnedCardProps {
  note: StudyBoardNote;
  subjects: StudyBoardSubjectOption[];
  onUpdateNote: (id: string, patch: Partial<StudyBoardNote>) => void;
  onUnpinNote: (id: string) => void;
}

const EditablePinnedCard: React.FC<EditablePinnedCardProps> = ({
  note,
  subjects,
  onUpdateNote,
  onUnpinNote,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const theme = NOTE_COLORS[note.color] || NOTE_COLORS.parchment;
  const font = NOTE_FONTS[note.fontStyle] || NOTE_FONTS.kalam;
  const subjectLabel = note.subjectId
    ? subjects.find((s) => s.code === note.subjectId)?.shortName || note.subjectId
    : null;

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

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

    onUpdateNote(note.id, { content: result.nextValue });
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

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.ink,
      }}
      className="rounded-xl border shadow-[0_6px_16px_-6px_rgba(0,0,0,0.42)] overflow-hidden flex flex-col"
    >
      {/* Card Header */}
      <div
        style={{
          backgroundColor: theme.headerBg,
          borderBottomColor: theme.border,
        }}
        className="px-2.5 py-1.5 border-b flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {note.subjectId ? (
            <span
              style={{
                color: theme.ink,
                borderColor: 'rgba(20, 32, 46, 0.22)',
                backgroundColor: 'rgba(255, 255, 255, 0.45)',
              }}
              className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border truncate"
              title={subjectLabel || note.subjectId}
            >
              {note.subjectId}
            </span>
          ) : (
            <span
              style={{ color: theme.mutedInk }}
              className="font-mono text-[10px] font-semibold uppercase tracking-wide"
            >
              Pinned Note
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onUnpinNote(note.id)}
          title="Unpin note"
          aria-label="Unpin note"
          style={{ color: theme.mutedInk }}
          className="h-6 w-6 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors"
        >
          <PinOff className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Inline Formatting Bar when editing */}
      {isEditing && (
        <div
          style={{
            backgroundColor: theme.headerBg,
            borderBottomColor: theme.border,
          }}
          className="px-2 py-1 border-b flex items-center justify-between gap-1"
        >
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat('heading')}
              title="Heading"
              style={{ color: theme.ink }}
              className="h-6 w-6 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <Heading className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat('bullet')}
              title="Bullet point"
              style={{ color: theme.ink }}
              className="h-6 w-6 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat('bold')}
              title="Bold"
              style={{ color: theme.ink }}
              className="h-6 w-6 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat('highlight')}
              title="Highlight"
              style={{ color: theme.ink }}
              className="h-6 w-6 rounded hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <Highlighter className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            style={{
              color: theme.ink,
              backgroundColor: 'rgba(20, 32, 46, 0.1)',
            }}
            className="px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer hover:opacity-80"
          >
            Done
          </button>
        </div>
      )}

      {/* Body */}
      <div
        onClick={() => {
          if (!isEditing) setIsEditing(true);
        }}
        className="px-3 py-2.5 cursor-text"
      >
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={note.content}
            onChange={(e) => onUpdateNote(note.id, { content: e.target.value })}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
                e.preventDefault();
                applyFormat('bold');
              } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'h') {
                e.preventDefault();
                applyFormat('highlight');
              } else if (e.key === 'Escape') {
                setIsEditing(false);
              }
            }}
            rows={4}
            style={{
              color: theme.ink,
              caretColor: '#0D1B2A',
              fontFamily: font.fontFamily,
              fontSize: `${font.compactBodySizePx}px`,
              lineHeight: font.lineHeight,
            }}
            className="w-full resize-y bg-transparent border-0 focus:outline-none"
          />
        ) : (
          <RichNoteContent
            content={note.content}
            theme={theme}
            fontStyle={note.fontStyle}
            compact
          />
        )}
      </div>
    </div>
  );
};

export const PinnedNotesContent: React.FC<PinnedNotesContentProps> = ({
  pinnedNotes,
  subjects,
  onUpdateNote,
  onUnpinNote,
  onOpenBoard,
  inNativePip = false,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#0D1B2A',
        color: '#f1f5f9',
      }}
      className={`flex flex-col ${inNativePip ? 'min-h-screen w-full' : 'h-full w-full'}`}
    >
      {inNativePip && (
        <div
          style={{
            backgroundColor: '#112236',
            borderBottom: '1px solid rgba(201, 168, 76, 0.3)',
          }}
          className="px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <StickyNote className="w-4 h-4" style={{ color: '#C9A84C' }} />
            <span className="text-xs font-extrabold tracking-tight text-white">
              Study Board · Pinned
            </span>
            <span
              className="font-mono text-[10px] font-bold"
              style={{ color: '#C9A84C' }}
            >
              {pinnedNotes.length}/{MAX_PINNED_NOTES}
            </span>
          </div>
          {onOpenBoard && (
            <button
              type="button"
              onClick={onOpenBoard}
              style={{
                backgroundColor: 'rgba(201, 168, 76, 0.16)',
                borderColor: 'rgba(201, 168, 76, 0.45)',
                color: '#C9A84C',
              }}
              className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
            >
              Open Board
            </button>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {pinnedNotes.length === 0 ? (
          <p className="text-xs text-slate-300 text-center py-6">
            No pinned notes yet. Pin up to {MAX_PINNED_NOTES} notes on your Study Board to keep them visible here.
          </p>
        ) : (
          pinnedNotes.map((note) => (
            <EditablePinnedCard
              key={note.id}
              note={note}
              subjects={subjects}
              onUpdateNote={onUpdateNote}
              onUnpinNote={onUnpinNote}
            />
          ))
        )}
      </div>
    </div>
  );
};
