import React from 'react';
import { ChevronDown, ChevronUp, Pin, StickyNote } from 'lucide-react';
import { MAX_PINNED_NOTES, StudyBoardNote, StudyBoardSubjectOption } from './types';
import { PinnedNotesContent } from './PinnedNotesContent';

interface MobilePinnedDrawerProps {
  pinnedNotes: StudyBoardNote[];
  subjects: StudyBoardSubjectOption[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdateNote: (id: string, patch: Partial<StudyBoardNote>) => void;
  onUnpinNote: (id: string) => void;
  onOpenBoard: () => void;
}

export const MobilePinnedDrawer: React.FC<MobilePinnedDrawerProps> = ({
  pinnedNotes,
  subjects,
  isExpanded,
  onToggleExpand,
  onUpdateNote,
  onUnpinNote,
  onOpenBoard,
}) => {
  if (pinnedNotes.length === 0) return null;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-[114] px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] pointer-events-none">
      <div className="pointer-events-auto rounded-2xl bg-[#112236] border border-[#C9A84C]/50 shadow-[0_-12px_36px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col">
        {/* Collapsible Header Toggle (44px+ touch target) */}
        <div className="min-h-[46px] px-3.5 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="flex-1 min-h-[36px] flex items-center gap-2 text-left cursor-pointer"
          >
            <Pin className="w-4 h-4 text-[#C9A84C] shrink-0" />
            <span className="text-xs font-extrabold text-white">
              Pinned Notes
            </span>
            <span className="font-mono text-[11px] font-bold text-[#C9A84C] tabular-nums">
              {pinnedNotes.length}/{MAX_PINNED_NOTES}
            </span>
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-300 ml-auto" />
            ) : (
              <ChevronUp className="w-4 h-4 text-slate-300 ml-auto" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBoard}
            className="h-9 px-3 rounded-xl bg-[#0D1B2A] border border-[#C9A84C]/40 text-[#C9A84C] text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>Board</span>
          </button>
        </div>

        {/* Expanded Synced Pinned Notes */}
        {isExpanded && (
          <div className="max-h-[55dvh] border-t border-[#C9A84C]/25 overflow-hidden flex flex-col">
            <PinnedNotesContent
              pinnedNotes={pinnedNotes}
              subjects={subjects}
              onUpdateNote={onUpdateNote}
              onUnpinNote={onUnpinNote}
            />
          </div>
        )}
      </div>
    </div>
  );
};
