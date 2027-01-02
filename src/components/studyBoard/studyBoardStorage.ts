import { authFetch } from '../../lib/firebase';
import { StudyBoardNote, sanitizeNoteRecord } from './types';

const LOCAL_STORAGE_KEY = 'practace_study_board_notes_v1';

export function loadLocalStudyBoardNotes(): StudyBoardNote[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => sanitizeNoteRecord(item))
      .filter((item): item is StudyBoardNote => item !== null);
  } catch {
    return [];
  }
}

export function saveLocalStudyBoardNotes(notes: StudyBoardNote[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
  } catch (err) {
    console.warn('[StudyBoard] Failed to persist notes in localStorage:', err);
  }
}

export async function fetchCloudStudyBoardNotes(): Promise<StudyBoardNote[] | null> {
  try {
    const res = await authFetch('/api/study-board', { method: 'GET' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data?.notes)) return [];
    return data.notes
      .map((item: Partial<StudyBoardNote>) => sanitizeNoteRecord(item))
      .filter((item: StudyBoardNote | null): item is StudyBoardNote => item !== null);
  } catch (err) {
    console.warn('[StudyBoard] Could not fetch cloud notes:', err);
    return null;
  }
}

export async function syncCloudStudyBoardNotes(notes: StudyBoardNote[]): Promise<boolean> {
  try {
    const res = await authFetch('/api/study-board', {
      method: 'PUT',
      body: JSON.stringify({ notes }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[StudyBoard] Could not sync cloud notes:', err);
    return false;
  }
}

/**
 * Merges local guest notes with cloud notes upon sign-in,
 * keeping the most recently updated copy per note ID and preserving max 3 pins.
 */
export function mergeLocalAndCloudNotes(
  localNotes: StudyBoardNote[],
  cloudNotes: StudyBoardNote[]
): StudyBoardNote[] {
  const byId = new Map<string, StudyBoardNote>();
  for (const n of cloudNotes) {
    byId.set(n.id, n);
  }
  for (const n of localNotes) {
    const existing = byId.get(n.id);
    if (!existing || n.updatedAt > existing.updatedAt) {
      byId.set(n.id, n);
    }
  }

  const merged = Array.from(byId.values());
  // Enforce max 3 pinned notes cleanly if both local and cloud had pins
  const pinned = merged
    .filter((n) => n.isPinned)
    .sort((a, b) => (a.pinnedOrder ?? 99) - (b.pinnedOrder ?? 99) || b.updatedAt - a.updatedAt);

  const allowedPinIds = new Set(pinned.slice(0, 3).map((n) => n.id));
  const pinRankMap = new Map<string, number>();
  pinned.slice(0, 3).forEach((n, idx) => pinRankMap.set(n.id, idx));

  return merged.map((n) =>
    allowedPinIds.has(n.id)
      ? { ...n, isPinned: true, pinnedOrder: pinRankMap.get(n.id) ?? 0 }
      : { ...n, isPinned: false, pinnedOrder: null }
  );
}
