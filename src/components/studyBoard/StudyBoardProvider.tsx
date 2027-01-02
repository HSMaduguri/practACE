import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  getActiveGroupSubjectSpecs,
  useCALevel,
  useCoursePreference,
} from '../../utils/levelStorage';
import {
  MAX_PINNED_NOTES,
  NOTE_COLOR_LIST,
  NoteColorKey,
  NoteShape,
  StudyBoardNote,
  StudyBoardSubjectOption,
  createNoteId,
  getDimensionsForShapeAndSize,
} from './types';
import {
  fetchCloudStudyBoardNotes,
  loadLocalStudyBoardNotes,
  mergeLocalAndCloudNotes,
  saveLocalStudyBoardNotes,
  syncCloudStudyBoardNotes,
} from './studyBoardStorage';
import { StudyBoardOverlay } from './StudyBoardOverlay';
import { PinnedNotesContent } from './PinnedNotesContent';
import { FloatingPinnedPanel } from './FloatingPinnedPanel';
import { MobilePinnedDrawer } from './MobilePinnedDrawer';

interface DocumentPictureInPictureApi {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<Window>;
  window?: Window | null;
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPictureApi;
  }
}

interface StudyBoardContextValue {
  isOpen: boolean;
  noteCount: number;
  pinnedCount: number;
  openBoard: () => void;
  closeBoard: () => void;
  toggleBoard: () => void;
}

const StudyBoardContext = createContext<StudyBoardContextValue>({
  isOpen: false,
  noteCount: 0,
  pinnedCount: 0,
  openBoard: () => {},
  closeBoard: () => {},
  toggleBoard: () => {},
});

export function useStudyBoard(): StudyBoardContextValue {
  return useContext(StudyBoardContext);
}

interface StudyBoardProviderProps {
  signedInUserId: string | null;
  children: React.ReactNode;
}

const PIP_BASE_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #0D1B2A;
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  #study-board-pip-root {
    min-height: 100vh;
    width: 100%;
  }
  textarea {
    font-family: inherit;
  }
`;

export const StudyBoardProvider: React.FC<StudyBoardProviderProps> = ({
  signedInUserId,
  children,
}) => {
  const caLevel = useCALevel();
  const coursePreference = useCoursePreference(caLevel);

  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState<StudyBoardNote[]>(() => loadLocalStudyBoardNotes());
  const [deletedUndoStack, setDeletedUndoStack] = useState<StudyBoardNote[]>([]);
  const [pendingPinNoteId, setPendingPinNoteId] = useState<string | null>(null);

  // Picture-in-Picture & Fallback states
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [pipMountNode, setPipMountNode] = useState<HTMLElement | null>(null);
  const [isFallbackPanelOpen, setIsFallbackPanelOpen] = useState(false);
  const [pipFallbackReason, setPipFallbackReason] = useState<string>(
    'Always-on-top Document Picture-in-Picture is only supported in Chrome and Edge desktop browsers. Your pinned notes are shown in this draggable in-app panel instead.'
  );
  const [isMobileDrawerExpanded, setIsMobileDrawerExpanded] = useState(false);

  const undoTimerRef = useRef<number | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const hasHydratedCloudForUidRef = useRef<string | null>(null);
  const latestNotesRef = useRef<StudyBoardNote[]>(notes);
  latestNotesRef.current = notes;

  // Resolve active course track subjects
  const subjects: StudyBoardSubjectOption[] = useMemo(() => {
    const specs = getActiveGroupSubjectSpecs(caLevel, coursePreference);
    return specs.map((spec) => ({
      code: spec.code,
      shortName: spec.name || spec.code,
      fullName: spec.fullName || spec.name || spec.code,
    }));
  }, [caLevel, coursePreference]);

  // Pinned notes ordered cleanly (max 3)
  const pinnedNotes = useMemo(() => {
    return notes
      .filter((n) => n.isPinned)
      .sort((a, b) => (a.pinnedOrder ?? 99) - (b.pinnedOrder ?? 99) || a.createdAt - b.createdAt)
      .slice(0, MAX_PINNED_NOTES);
  }, [notes]);

  // Immediately persist locally whenever notes change
  useEffect(() => {
    saveLocalStudyBoardNotes(notes);
  }, [notes]);

  // Cloud SQL hydration & merge when signed-in user changes
  useEffect(() => {
    if (!signedInUserId) {
      hasHydratedCloudForUidRef.current = null;
      return;
    }
    if (hasHydratedCloudForUidRef.current === signedInUserId) return;

    let cancelled = false;
    (async () => {
      const cloudNotes = await fetchCloudStudyBoardNotes();
      if (cancelled || cloudNotes === null) return;
      hasHydratedCloudForUidRef.current = signedInUserId;

      const localSnapshot = loadLocalStudyBoardNotes();
      const merged = mergeLocalAndCloudNotes(localSnapshot, cloudNotes);
      setNotes(merged);
      saveLocalStudyBoardNotes(merged);

      // Push merged state back if local had newer or unsynced guest notes
      const cloudJson = JSON.stringify(cloudNotes);
      const mergedJson = JSON.stringify(merged);
      if (cloudJson !== mergedJson) {
        void syncCloudStudyBoardNotes(merged);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [signedInUserId]);

  // Debounced auto-save to Cloud SQL for signed-in users
  useEffect(() => {
    if (!signedInUserId || hasHydratedCloudForUidRef.current !== signedInUserId) return;
    if (cloudSyncTimerRef.current !== null) {
      window.clearTimeout(cloudSyncTimerRef.current);
    }
    cloudSyncTimerRef.current = window.setTimeout(() => {
      cloudSyncTimerRef.current = null;
      void syncCloudStudyBoardNotes(latestNotesRef.current);
    }, 650);

    return () => {
      if (cloudSyncTimerRef.current !== null) {
        window.clearTimeout(cloudSyncTimerRef.current);
        cloudSyncTimerRef.current = null;
      }
    };
  }, [notes, signedInUserId]);

  // Clean up PiP window if all notes are unpinned or on unmount
  useEffect(() => {
    if (pinnedNotes.length === 0) {
      if (pipWindow && !pipWindow.closed) {
        try {
          pipWindow.close();
        } catch {}
      }
      setPipWindow(null);
      setPipMountNode(null);
      setIsFallbackPanelOpen(false);
      setIsMobileDrawerExpanded(false);
    }
  }, [pinnedNotes.length, pipWindow]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
      if (cloudSyncTimerRef.current !== null) window.clearTimeout(cloudSyncTimerRef.current);
    };
  }, []);

  const openBoard = useCallback(() => setIsOpen(true), []);
  const closeBoard = useCallback(() => {
    setIsOpen(false);
    if (signedInUserId && hasHydratedCloudForUidRef.current === signedInUserId) {
      void syncCloudStudyBoardNotes(latestNotesRef.current);
    }
  }, [signedInUserId]);
  const toggleBoard = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (!next && signedInUserId && hasHydratedCloudForUidRef.current === signedInUserId) {
        void syncCloudStudyBoardNotes(latestNotesRef.current);
      }
      return next;
    });
  }, [signedInUserId]);

  const handleAddNote = useCallback(
    (options?: {
      x?: number;
      y?: number;
      color?: NoteColorKey;
      shape?: NoteShape;
      subjectId?: string | null;
    }): string => {
      const newId = createNoteId();
      setNotes((prev) => {
        const maxZ = prev.reduce((acc, n) => Math.max(acc, n.zIndex), 0);
        const now = Date.now();
        const shape: NoteShape = options?.shape || 'square';
        const dims = getDimensionsForShapeAndSize(shape, 'md');
        const colorIndex = prev.length % NOTE_COLOR_LIST.length;
        const color: NoteColorKey = options?.color || NOTE_COLOR_LIST[colorIndex].key;

        // Smart cascading default placement when using "Add note" button
        const offsetStep = (prev.length % 8) * 28;
        const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
        const defaultX = Math.max(
          24,
          Math.min(viewportW - dims.width - 28, 56 + offsetStep)
        );
        const defaultY = 48 + offsetStep;

        const newNote: StudyBoardNote = {
          id: newId,
          content: '',
          shape,
          sizePreset: 'md',
          x: options?.x !== undefined ? Math.max(12, options.x) : defaultX,
          y: options?.y !== undefined ? Math.max(12, options.y) : defaultY,
          width: dims.width,
          height: dims.height,
          color,
          fontStyle: 'kalam',
          zIndex: maxZ + 1,
          subjectId: options?.subjectId ?? null,
          isPinned: false,
          pinnedOrder: null,
          createdAt: now,
          updatedAt: now,
        };
        return [...prev, newNote];
      });
      return newId;
    },
    []
  );

  const handleUpdateNote = useCallback((id: string, patch: Partial<StudyBoardNote>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
    );
  }, []);

  const handleDuplicateNote = useCallback((id: string): string | null => {
    if (!latestNotesRef.current.some((n) => n.id === id)) return null;
    const newId = createNoteId();
    setNotes((prev) => {
      const source = prev.find((n) => n.id === id);
      if (!source) return prev;
      const maxZ = prev.reduce((acc, n) => Math.max(acc, n.zIndex), 0);
      const now = Date.now();
      const copy: StudyBoardNote = {
        ...source,
        id: newId,
        x: source.x + 28,
        y: source.y + 28,
        zIndex: maxZ + 1,
        isPinned: false,
        pinnedOrder: null,
        createdAt: now,
        updatedAt: now,
      };
      return [...prev, copy];
    });
    return newId;
  }, []);

  const handleTidyNotes = useCallback((visibleIds: string[], availableWidth: number) => {
    if (visibleIds.length === 0) return;
    const idSet = new Set(visibleIds);
    setNotes((prev) => {
      const visible = prev
        .filter((n) => idSet.has(n.id))
        .sort((a, b) => a.y - b.y || a.x - b.x);
      if (visible.length === 0) return prev;

      const paddingX = 36;
      const paddingY = 36;
      const gapX = 26;
      const gapY = 28;
      const usableWidth = Math.max(320, availableWidth - paddingX * 2);

      let cursorX = paddingX;
      let cursorY = paddingY;
      let rowHeight = 0;
      const posMap = new Map<string, { x: number; y: number }>();

      for (const note of visible) {
        if (cursorX > paddingX && cursorX + note.width > paddingX + usableWidth) {
          cursorX = paddingX;
          cursorY += rowHeight + gapY;
          rowHeight = 0;
        }
        posMap.set(note.id, { x: Math.round(cursorX), y: Math.round(cursorY) });
        cursorX += note.width + gapX;
        rowHeight = Math.max(rowHeight, note.height);
      }

      const now = Date.now();
      return prev.map((n) => {
        const nextPos = posMap.get(n.id);
        return nextPos ? { ...n, x: nextPos.x, y: nextPos.y, updatedAt: now } : n;
      });
    });
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    setNotes((prev) => {
      const target = prev.find((n) => n.id === id);
      if (!target) return prev;

      setDeletedUndoStack((stack) => [...stack.slice(-9), target]);
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      undoTimerRef.current = window.setTimeout(() => {
        setDeletedUndoStack([]);
        undoTimerRef.current = null;
      }, 6500);

      return prev.filter((n) => n.id !== id);
    });
  }, []);

  const handleUndoDelete = useCallback(() => {
    setDeletedUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const restored = stack[stack.length - 1];
      setNotes((prev) => {
        if (prev.some((n) => n.id === restored.id)) return prev;
        // Guard pin cap on undo restore
        const currentPinned = prev.filter((n) => n.isPinned).length;
        const safeNote: StudyBoardNote =
          restored.isPinned && currentPinned >= MAX_PINNED_NOTES
            ? { ...restored, isPinned: false, pinnedOrder: null }
            : restored;
        return [...prev, safeNote];
      });
      return stack.slice(0, -1);
    });
  }, []);

  const handleBringToFront = useCallback((id: string) => {
    setNotes((prev) => {
      const maxZ = prev.reduce((acc, n) => Math.max(acc, n.zIndex), 0);
      return prev.map((n) =>
        n.id === id ? { ...n, zIndex: maxZ + 1, updatedAt: Date.now() } : n
      );
    });
  }, []);

  const handleSendToBack = useCallback((id: string) => {
    setNotes((prev) => {
      const minZ = prev.reduce((acc, n) => Math.min(acc, n.zIndex), Number.MAX_SAFE_INTEGER);
      if (minZ > 1) {
        return prev.map((n) =>
          n.id === id ? { ...n, zIndex: minZ - 1, updatedAt: Date.now() } : n
        );
      }
      // Shift others up by 1 and set target to 1
      return prev.map((n) =>
        n.id === id
          ? { ...n, zIndex: 1, updatedAt: Date.now() }
          : { ...n, zIndex: n.zIndex + 1 }
      );
    });
  }, []);

  const handleTogglePin = useCallback((id: string) => {
    setNotes((prev) => {
      const target = prev.find((n) => n.id === id);
      if (!target) return prev;

      // Unpin
      if (target.isPinned) {
        const remainingPinned = prev
          .filter((n) => n.isPinned && n.id !== id)
          .sort((a, b) => (a.pinnedOrder ?? 99) - (b.pinnedOrder ?? 99));
        const rankMap = new Map(remainingPinned.map((n, idx) => [n.id, idx]));
        return prev.map((n) => {
          if (n.id === id) {
            return { ...n, isPinned: false, pinnedOrder: null, updatedAt: Date.now() };
          }
          if (rankMap.has(n.id)) {
            return { ...n, pinnedOrder: rankMap.get(n.id) ?? 0 };
          }
          return n;
        });
      }

      // Pin — enforce max 3
      const currentPinned = prev.filter((n) => n.isPinned);
      if (currentPinned.length >= MAX_PINNED_NOTES) {
        setPendingPinNoteId(id);
        return prev;
      }

      return prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isPinned: true,
              pinnedOrder: currentPinned.length,
              updatedAt: Date.now(),
            }
          : n
      );
    });
  }, []);

  const handleConfirmReplacePin = useCallback(
    (replaceNoteId: string) => {
      const newPinId = pendingPinNoteId;
      setPendingPinNoteId(null);
      if (!newPinId) return;

      setNotes((prev) => {
        const replaced = prev.find((n) => n.id === replaceNoteId);
        const slot = replaced?.pinnedOrder ?? 0;
        const now = Date.now();
        return prev.map((n) => {
          if (n.id === replaceNoteId) {
            return { ...n, isPinned: false, pinnedOrder: null, updatedAt: now };
          }
          if (n.id === newPinId) {
            return { ...n, isPinned: true, pinnedOrder: slot, updatedAt: now };
          }
          return n;
        });
      });
    },
    [pendingPinNoteId]
  );

  const handleOpenPip = useCallback(async () => {
    if (pinnedNotes.length === 0) return;

    // On mobile viewports, use collapsible in-app drawer
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsOpen(false);
      setIsMobileDrawerExpanded(true);
      return;
    }

    // If native PiP window is already open, focus it
    if (pipWindow && !pipWindow.closed) {
      try {
        pipWindow.focus();
        return;
      } catch {}
    }

    const docPip = typeof window !== 'undefined' ? window.documentPictureInPicture : undefined;

    if (!docPip || typeof docPip.requestWindow !== 'function') {
      setPipFallbackReason(
        'Your browser does not support the Document Picture-in-Picture API (currently available in Chrome & Edge desktop). Pinned notes are shown in this draggable in-app panel instead.'
      );
      setIsFallbackPanelOpen(true);
      return;
    }

    try {
      const win = await docPip.requestWindow({
        width: 390,
        height: 540,
      });

      win.document.title = 'Study Board · Pinned Notes';

      // Ensure handwritten Google Fonts load cleanly inside the PiP window
      const handFontsLink = win.document.createElement('link');
      handFontsLink.rel = 'stylesheet';
      handFontsLink.href =
        'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Kalam:wght@400;700&family=Patrick+Hand&display=swap';
      win.document.head.appendChild(handFontsLink);

      // Clone active stylesheets so Tailwind utilities & fonts work inside PiP
      const baseStyle = win.document.createElement('style');
      baseStyle.textContent = PIP_BASE_STYLES;
      win.document.head.appendChild(baseStyle);

      Array.from(document.styleSheets).forEach((sheet) => {
        try {
          if (sheet.cssRules) {
            const styleEl = win.document.createElement('style');
            styleEl.textContent = Array.from(sheet.cssRules)
              .map((rule) => rule.cssText)
              .join('\n');
            win.document.head.appendChild(styleEl);
          }
        } catch {
          if (sheet.href) {
            const linkEl = win.document.createElement('link');
            linkEl.rel = 'stylesheet';
            linkEl.href = sheet.href;
            win.document.head.appendChild(linkEl);
          }
        }
      });

      const mountEl = win.document.createElement('div');
      mountEl.id = 'study-board-pip-root';
      win.document.body.innerHTML = '';
      win.document.body.appendChild(mountEl);

      win.addEventListener('pagehide', () => {
        setPipWindow(null);
        setPipMountNode(null);
      });

      setIsFallbackPanelOpen(false);
      setPipWindow(win);
      setPipMountNode(mountEl);
    } catch (err) {
      console.warn('[StudyBoard] Document Picture-in-Picture unavailable:', err);
      setPipFallbackReason(
        'Always-on-top Document Picture-in-Picture is blocked in this browser or embedded preview frame. Your pinned notes are shown in this draggable in-app panel instead.'
      );
      setIsFallbackPanelOpen(true);
    }
  }, [pinnedNotes.length, pipWindow]);

  const isPipCurrentlyOpen = Boolean((pipWindow && !pipWindow.closed) || isFallbackPanelOpen);

  const contextValue = useMemo<StudyBoardContextValue>(
    () => ({
      isOpen,
      noteCount: notes.length,
      pinnedCount: pinnedNotes.length,
      openBoard,
      closeBoard,
      toggleBoard,
    }),
    [isOpen, notes.length, pinnedNotes.length, openBoard, closeBoard, toggleBoard]
  );

  return (
    <StudyBoardContext.Provider value={contextValue}>
      {children}

      {/* Full-Screen Study Board Overlay */}
      <StudyBoardOverlay
        isOpen={isOpen}
        notes={notes}
        pinnedNotes={pinnedNotes}
        subjects={subjects}
        undoAvailable={deletedUndoStack.length > 0}
        pendingPinNoteId={pendingPinNoteId}
        isPipOpen={isPipCurrentlyOpen}
        onClose={closeBoard}
        onAddNote={handleAddNote}
        onUpdateNote={handleUpdateNote}
        onDuplicateNote={handleDuplicateNote}
        onDeleteNote={handleDeleteNote}
        onUndoDelete={handleUndoDelete}
        onBringToFront={handleBringToFront}
        onSendToBack={handleSendToBack}
        onTogglePin={handleTogglePin}
        onConfirmReplacePin={handleConfirmReplacePin}
        onCancelReplacePin={() => setPendingPinNoteId(null)}
        onOpenPip={() => {
          void handleOpenPip();
        }}
        onTidyNotes={handleTidyNotes}
      />

      {/* Native Document Picture-in-Picture Portal (Live Two-Way Sync) */}
      {pipWindow && !pipWindow.closed && pipMountNode
        ? createPortal(
            <PinnedNotesContent
              pinnedNotes={pinnedNotes}
              subjects={subjects}
              onUpdateNote={handleUpdateNote}
              onUnpinNote={handleTogglePin}
              onOpenBoard={() => {
                window.focus();
                openBoard();
              }}
              inNativePip
            />,
            pipMountNode
          )
        : null}

      {/* Desktop Fallback Draggable Floating Panel */}
      {isFallbackPanelOpen && pinnedNotes.length > 0 && (
        <FloatingPinnedPanel
          pinnedNotes={pinnedNotes}
          subjects={subjects}
          reason={pipFallbackReason}
          onUpdateNote={handleUpdateNote}
          onUnpinNote={handleTogglePin}
          onOpenBoard={openBoard}
          onClose={() => setIsFallbackPanelOpen(false)}
        />
      )}

      {/* Mobile Collapsible In-App Pinned Notes Panel */}
      {!isOpen && pinnedNotes.length > 0 && (
        <MobilePinnedDrawer
          pinnedNotes={pinnedNotes}
          subjects={subjects}
          isExpanded={isMobileDrawerExpanded}
          onToggleExpand={() => setIsMobileDrawerExpanded((prev) => !prev)}
          onUpdateNote={handleUpdateNote}
          onUnpinNote={handleTogglePin}
          onOpenBoard={openBoard}
        />
      )}
    </StudyBoardContext.Provider>
  );
};
