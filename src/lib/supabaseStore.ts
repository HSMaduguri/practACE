/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Unified PostgreSQL Data Access Client
 * Routes all practACE workspace documents, collections, and mistake queue operations
 * through authenticated Firebase-verified Cloud SQL (PostgreSQL) Express endpoints.
 */

import { auth } from './supabase';
import { authFetch, firebaseAuth } from './firebase';

export interface DocRef {
  __kind: 'doc';
  segments: string[];
  id: string;
  path: string;
}

export interface CollectionRef {
  __kind: 'collection';
  segments: string[];
  path: string;
}

export interface QueryConstraint {
  __kind: 'where' | 'limit';
  field?: string;
  op?: '==' | '!=' | 'in' | 'array-contains';
  value?: any;
  limitCount?: number;
}

export interface QueryRef {
  __kind: 'query';
  collectionRef: CollectionRef;
  constraints: QueryConstraint[];
  path: string;
}

export interface DocSnapshot {
  id: string;
  exists: () => boolean;
  data: () => Record<string, any> | undefined;
}

export interface QueryDocSnapshot {
  id: string;
  ref: DocRef;
  data: () => Record<string, any>;
}

export interface QuerySnapshot {
  docs: QueryDocSnapshot[];
  empty: boolean;
  size: number;
  forEach: (cb: (docSnap: QueryDocSnapshot) => void) => void;
}

// Reference constructors
export function doc(_db: any, ...pathSegments: string[]): DocRef {
  const flat = pathSegments
    .flatMap((seg) => String(seg || '').split('/'))
    .filter(Boolean);
  return {
    __kind: 'doc',
    segments: flat,
    id: flat[flat.length - 1] || '',
    path: flat.join('/'),
  };
}

export function collection(_db: any, ...pathSegments: string[]): CollectionRef {
  const flat = pathSegments
    .flatMap((seg) => String(seg || '').split('/'))
    .filter(Boolean);
  return {
    __kind: 'collection',
    segments: flat,
    path: flat.join('/'),
  };
}

export function where(
  field: string,
  op: '==' | '!=' | 'in' | 'array-contains',
  value: any,
): QueryConstraint {
  return { __kind: 'where', field, op, value };
}

export function limit(limitCount: number): QueryConstraint {
  return { __kind: 'limit', limitCount };
}

export function query(
  collectionRef: CollectionRef,
  ...constraints: QueryConstraint[]
): QueryRef {
  return {
    __kind: 'query',
    collectionRef,
    constraints,
    path: collectionRef.path,
  };
}

// Local reactive bus so same-tab writes notify onSnapshot subscribers immediately
type LocalMutationListener = (path: string) => void;
const mutationListeners = new Set<LocalMutationListener>();

function emitLocalMutation(path: string) {
  mutationListeners.forEach((listener) => {
    try {
      listener(path);
    } catch {}
  });
}

function makeDocSnapshot(
  id: string,
  data: Record<string, any> | undefined,
): DocSnapshot {
  return {
    id,
    exists: () => data !== undefined,
    data: () => data,
  };
}

function makeQuerySnapshot(
  items: Array<{ id: string; data: Record<string, any> }>,
  baseSegments: string[] = [],
): QuerySnapshot {
  const docs: QueryDocSnapshot[] = items.map((item) => ({
    id: item.id,
    ref: doc(null, ...baseSegments, item.id),
    data: () => item.data,
  }));
  return {
    docs,
    empty: docs.length === 0,
    size: docs.length,
    forEach: (cb) => docs.forEach(cb),
  };
}

function hasAuthenticatedUser(): boolean {
  return Boolean(firebaseAuth.currentUser && auth.currentUser && !auth.currentUser.isGuest);
}

// ============================================================================
// CORE CRUD OPERATIONS (CLOUD SQL POSTGRESQL VIA AUTHENTICATED API)
// ============================================================================

export async function getDoc(docRef: DocRef): Promise<DocSnapshot> {
  if (!hasAuthenticatedUser()) {
    return makeDocSnapshot(docRef.id, undefined);
  }
  try {
    const res = await authFetch('/api/db/doc/get', {
      method: 'POST',
      body: JSON.stringify({ segments: docRef.segments }),
    });
    if (!res.ok) {
      return makeDocSnapshot(docRef.id, undefined);
    }
    const payload = await res.json();
    if (!payload?.exists) {
      return makeDocSnapshot(docRef.id, undefined);
    }
    return makeDocSnapshot(payload.id || docRef.id, payload.data);
  } catch (err) {
    console.warn(`PostgreSQL getDoc error (${docRef.path}):`, err);
    return makeDocSnapshot(docRef.id, undefined);
  }
}

export async function getDocs(
  refOrQuery: CollectionRef | QueryRef,
): Promise<QuerySnapshot> {
  const colRef = refOrQuery.__kind === 'query' ? refOrQuery.collectionRef : refOrQuery;
  const constraints = refOrQuery.__kind === 'query' ? refOrQuery.constraints : [];

  if (!hasAuthenticatedUser()) {
    return makeQuerySnapshot([], colRef.segments);
  }
  try {
    const res = await authFetch('/api/db/collection/list', {
      method: 'POST',
      body: JSON.stringify({
        segments: colRef.segments,
        constraints,
      }),
    });
    if (!res.ok) {
      return makeQuerySnapshot([], colRef.segments);
    }
    const payload = await res.json();
    const items = Array.isArray(payload?.items) ? payload.items : [];
    return makeQuerySnapshot(items, colRef.segments);
  } catch (err) {
    console.warn(`PostgreSQL getDocs error (${colRef.path}):`, err);
    return makeQuerySnapshot([], colRef.segments);
  }
}

export async function setDoc(
  docRef: DocRef,
  data: Record<string, any>,
  options?: { merge?: boolean },
): Promise<void> {
  if (!hasAuthenticatedUser()) return;
  try {
    const res = await authFetch('/api/db/doc/set', {
      method: 'POST',
      body: JSON.stringify({
        segments: docRef.segments,
        data,
        merge: Boolean(options?.merge),
      }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to save changes.');
    }
    emitLocalMutation(docRef.path);
  } catch (err) {
    console.warn(`PostgreSQL setDoc error (${docRef.path}):`, err);
    throw err;
  }
}

export async function updateDoc(
  docRef: DocRef,
  partialData: Record<string, any>,
): Promise<void> {
  return setDoc(docRef, partialData, { merge: true });
}

export async function deleteDoc(docRef: DocRef): Promise<void> {
  if (!hasAuthenticatedUser()) return;
  try {
    const res = await authFetch('/api/db/doc/delete', {
      method: 'POST',
      body: JSON.stringify({ segments: docRef.segments }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to delete record.');
    }
    emitLocalMutation(docRef.path);
  } catch (err) {
    console.warn(`PostgreSQL deleteDoc error (${docRef.path}):`, err);
  }
}

// ============================================================================
// REACTIVE SUBSCRIPTIONS (onSnapshot COMPATIBLE)
// ============================================================================

export function onSnapshot(
  targetRef: DocRef | CollectionRef | QueryRef,
  onNext: (snapshot: any) => void,
  onError?: (error: Error) => void,
): () => void {
  let active = true;

  const fetchAndEmit = async () => {
    if (!active) return;
    try {
      if (targetRef.__kind === 'doc') {
        const snap = await getDoc(targetRef);
        if (active) onNext(snap);
      } else {
        const snap = await getDocs(targetRef);
        if (active) onNext(snap);
      }
    } catch (err: any) {
      if (active && onError) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  };

  void fetchAndEmit();

  // Notify immediately on same-tab writes
  const watchedPath = targetRef.path;
  const localListener: LocalMutationListener = (mutatedPath) => {
    if (
      mutatedPath === watchedPath ||
      mutatedPath.startsWith(`${watchedPath}/`) ||
      watchedPath.startsWith(`${mutatedPath}/`)
    ) {
      void fetchAndEmit();
    }
  };
  mutationListeners.add(localListener);

  // Refresh cleanly when the user returns to the tab
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible' && hasAuthenticatedUser()) {
      void fetchAndEmit();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  return () => {
    active = false;
    mutationListeners.delete(localListener);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
}

// ============================================================================
// DIRECT RELATIONAL HELPERS FOR MISTAKE QUEUE (PRACTICE ARENA)
// ============================================================================

export interface MistakeQueueRow {
  questionId: string;
  subjectId: string;
  chapterName: string;
  missedCount: number;
  lastMissedAt: string;
}

export async function fetchMistakeQueueFromSupabase(
  userId: string,
  caLevel: string,
): Promise<Record<string, MistakeQueueRow>> {
  if (!userId || userId === 'guest_user' || !hasAuthenticatedUser()) return {};
  try {
    const res = await authFetch(
      `/api/db/mistake-queue?caLevel=${encodeURIComponent(caLevel || 'final')}`,
    );
    if (!res.ok) return {};
    const payload = await res.json();
    return payload?.entries && typeof payload.entries === 'object' ? payload.entries : {};
  } catch {
    return {};
  }
}

export async function syncMistakeQueueToSupabase(
  userId: string,
  caLevel: string,
  bank: Record<string, MistakeQueueRow>,
): Promise<void> {
  if (!userId || userId === 'guest_user' || !hasAuthenticatedUser()) return;
  try {
    await authFetch('/api/db/mistake-queue', {
      method: 'PUT',
      body: JSON.stringify({ caLevel: caLevel || 'final', bank }),
    });
  } catch (err) {
    console.warn('Mistake queue sync warning:', err);
  }
}
