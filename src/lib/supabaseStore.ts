/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Unified Supabase PostgreSQL Data Access Layer
 * Maps all practACE workspace collections and documents cleanly to normalized
 * PostgreSQL tables with Row-Level Security and real-time reactive updates.
 */

import { supabase, auth, isSupabaseConfigured } from './supabase';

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

export function where(field: string, op: '==' | '!=' | 'in' | 'array-contains', value: any): QueryConstraint {
  return { __kind: 'where', field, op, value };
}

export function limit(limitCount: number): QueryConstraint {
  return { __kind: 'limit', limitCount };
}

export function query(collectionRef: CollectionRef, ...constraints: QueryConstraint[]): QueryRef {
  return {
    __kind: 'query',
    collectionRef,
    constraints,
    path: collectionRef.path,
  };
}

// ============================================================================
// TABLE ROUTING & ROW SERIALIZATION
// ============================================================================

type TargetTableInfo =
  | { kind: 'profiles'; id?: string }
  | { kind: 'usernames'; id?: string }
  | { kind: 'tasks'; userId: string; id?: string }
  | { kind: 'task_lists'; userId: string; id?: string }
  | { kind: 'revision_planner_docs'; userId: string; id?: string }
  | { kind: 'focus_sessions'; userId: string; subcollection: string; id?: string }
  | { kind: 'practice_attempts'; userId: string; subcollection: string; id?: string }
  | { kind: 'bookmarked_sections'; userId: string; subcollection: string; id?: string }
  | { kind: 'bookmarked_questions'; userId: string; subcollection: string; id?: string }
  | { kind: 'flashcard_ratings'; userId: string; subcollection: string; id?: string }
  | { kind: 'workspace_preferences'; userId: string; id?: string }
  | { kind: 'peer_connections'; userId: string; id?: string }
  | { kind: 'peer_requests'; id?: string }
  | { kind: 'study_rooms'; id?: string }
  | { kind: 'peer_messages'; chatId: string; id?: string }
  | { kind: 'unknown' };

function resolveTarget(segments: string[]): TargetTableInfo {
  if (segments[0] === 'users') {
    const userId = segments[1];
    if (segments.length <= 2) {
      return { kind: 'profiles', id: userId };
    }
    const sub = segments[2];
    const docId = segments[3];
    if (sub === 'tasks') return { kind: 'tasks', userId, id: docId };
    if (sub === 'taskLists') return { kind: 'task_lists', userId, id: docId };
    if (sub === 'revisionPlanner') return { kind: 'revision_planner_docs', userId, id: docId };
    if (sub === 'userData') return { kind: 'workspace_preferences', userId, id: docId };
    if (sub === 'peers') return { kind: 'peer_connections', userId, id: docId };
    if (sub.startsWith('focusSessions')) return { kind: 'focus_sessions', userId, subcollection: sub, id: docId };
    if (sub.startsWith('practiceAttempts')) return { kind: 'practice_attempts', userId, subcollection: sub, id: docId };
    if (sub.startsWith('bookmarkedSections')) return { kind: 'bookmarked_sections', userId, subcollection: sub, id: docId };
    if (sub.startsWith('bookmarkedQuestions')) return { kind: 'bookmarked_questions', userId, subcollection: sub, id: docId };
    if (sub.startsWith('flashcardRatings')) return { kind: 'flashcard_ratings', userId, subcollection: sub, id: docId };
  }
  if (segments[0] === 'usernames') {
    return { kind: 'usernames', id: segments[1] };
  }
  if (segments[0] === 'peerRequests') {
    return { kind: 'peer_requests', id: segments[1] };
  }
  if (segments[0] === 'studyRooms') {
    return { kind: 'study_rooms', id: segments[1] };
  }
  if (segments[0] === 'peerChats' && segments[2] === 'messages') {
    return { kind: 'peer_messages', chatId: segments[1], id: segments[3] };
  }
  return { kind: 'unknown' };
}

function inferLevelFromSubcollection(sub: string): string {
  const idx = sub.indexOf('_');
  if (idx > 0) return sub.slice(idx + 1);
  return 'final';
}

function isUuid(val?: string | null): boolean {
  return Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));
}

// Convert PostgreSQL profiles row -> app user profile object
function profileRowToApp(row: any): Record<string, any> {
  const extra = row?.metadata && typeof row.metadata === 'object' ? row.metadata : {};
  return {
    ...extra,
    uid: row.id,
    id: row.id,
    email: row.email || '',
    displayName: row.display_name || 'Student',
    studentHandle: row.student_handle || '',
    displayHandle: row.display_handle || row.student_handle || '',
    role: row.role === 'admin' ? 'admin' : 'student',
    course: row.course || extra.course || '',
    caLevel: row.ca_level || extra.caLevel || '',
    coursePreference: row.course_preference || extra.coursePreference || '',
    courseLevelSelected: Boolean(row.course_level_selected),
    examDate: row.exam_date || '',
    dailyGoalMinutes: typeof row.daily_goal_minutes === 'number' ? row.daily_goal_minutes : 240,
    emote: row.emote || '👨‍🎓',
    motto: row.motto || '',
    phone: row.phone || '',
    studyStatus: row.study_status || 'Online',
    privacyScope: row.privacy_scope || 'public',
    shareHours: row.share_hours !== false,
    shareAccuracy: row.share_accuracy !== false,
    shareStreak: row.share_streak !== false,
    darkMode: row.dark_mode !== false,
    hydrationSoundEnabled: row.hydration_sound_enabled !== false,
    todayFocusMinutes: row.today_focus_minutes ?? 0,
    totalFocusMinutes: row.total_focus_minutes ?? 0,
    practiceAccuracy: Number(row.practice_accuracy ?? 0),
    practiceQuestionsCount: row.practice_questions_count ?? 0,
    studyStreakDays: row.study_streak_days ?? 0,
    lastActiveAt: row.last_active_at || row.updated_at || '',
    updatedAt: row.updated_at || '',
  };
}

const KNOWN_PROFILE_FIELDS = new Set([
  'uid', 'id', 'email', 'displayName', 'studentHandle', 'displayHandle', 'role',
  'course', 'caLevel', 'coursePreference', 'courseLevelSelected', 'examDate',
  'dailyGoalMinutes', 'emote', 'motto', 'phone', 'studyStatus', 'privacyScope',
  'shareHours', 'shareAccuracy', 'shareStreak', 'darkMode', 'hydrationSoundEnabled',
  'todayFocusMinutes', 'totalFocusMinutes', 'practiceAccuracy', 'practiceQuestionsCount',
  'studyStreakDays', 'lastActiveAt', 'updatedAt', 'createdAt',
]);

function appToProfileRow(uid: string, payload: Record<string, any>, existingMetadata: Record<string, any> = {}): Record<string, any> {
  const row: Record<string, any> = {
    id: uid,
    updated_at: new Date().toISOString(),
  };

  if (payload.email !== undefined) row.email = String(payload.email || '');
  if (payload.displayName !== undefined) row.display_name = String(payload.displayName || 'Student');
  if (payload.studentHandle !== undefined) row.student_handle = String(payload.studentHandle || '');
  if (payload.displayHandle !== undefined) row.display_handle = String(payload.displayHandle || '');
  if (payload.course !== undefined) row.course = String(payload.course || '');
  if (payload.caLevel !== undefined) row.ca_level = String(payload.caLevel || '');
  if (payload.coursePreference !== undefined) row.course_preference = String(payload.coursePreference || '');
  if (payload.courseLevelSelected !== undefined) row.course_level_selected = Boolean(payload.courseLevelSelected);
  if (payload.examDate !== undefined) row.exam_date = String(payload.examDate || '');
  if (payload.dailyGoalMinutes !== undefined) row.daily_goal_minutes = Number(payload.dailyGoalMinutes) || 240;
  if (payload.emote !== undefined) row.emote = String(payload.emote || '👨‍🎓');
  if (payload.motto !== undefined) row.motto = String(payload.motto || '');
  if (payload.phone !== undefined) row.phone = String(payload.phone || '');
  if (payload.studyStatus !== undefined) row.study_status = String(payload.studyStatus || 'Online');
  if (payload.privacyScope === 'public' || payload.privacyScope === 'buddies' || payload.privacyScope === 'private') {
    row.privacy_scope = payload.privacyScope;
  }
  if (payload.shareHours !== undefined) row.share_hours = Boolean(payload.shareHours);
  if (payload.shareAccuracy !== undefined) row.share_accuracy = Boolean(payload.shareAccuracy);
  if (payload.shareStreak !== undefined) row.share_streak = Boolean(payload.shareStreak);
  if (payload.darkMode !== undefined) row.dark_mode = Boolean(payload.darkMode);
  if (payload.hydrationSoundEnabled !== undefined) row.hydration_sound_enabled = Boolean(payload.hydrationSoundEnabled);
  if (payload.todayFocusMinutes !== undefined) row.today_focus_minutes = Math.round(Number(payload.todayFocusMinutes) || 0);
  if (payload.totalFocusMinutes !== undefined) row.total_focus_minutes = Math.round(Number(payload.totalFocusMinutes) || 0);
  if (payload.practiceAccuracy !== undefined) row.practice_accuracy = Number(payload.practiceAccuracy) || 0;
  if (payload.practiceQuestionsCount !== undefined) row.practice_questions_count = Math.round(Number(payload.practiceQuestionsCount) || 0);
  if (payload.studyStreakDays !== undefined) row.study_streak_days = Math.round(Number(payload.studyStreakDays) || 0);
  if (payload.lastActiveAt !== undefined) row.last_active_at = payload.lastActiveAt || new Date().toISOString();

  // Preserve any extra keys (like level-specific examDate_inter, dailyGoalMinutes_cma_inter, scheduledPracticeSlots, etc.) in metadata JSONB
  const mergedMeta: Record<string, any> = { ...existingMetadata };
  let metaChanged = false;
  for (const [k, v] of Object.entries(payload)) {
    if (!KNOWN_PROFILE_FIELDS.has(k) && v !== undefined) {
      mergedMeta[k] = v;
      metaChanged = true;
    }
  }
  if (metaChanged || Object.keys(existingMetadata).length > 0) {
    row.metadata = mergedMeta;
  }

  return row;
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

function makeDocSnapshot(id: string, data: Record<string, any> | undefined): DocSnapshot {
  return {
    id,
    exists: () => data !== undefined,
    data: () => data,
  };
}

function makeQuerySnapshot(
  items: Array<{ id: string; data: Record<string, any> }>,
  baseSegments: string[] = []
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

function applyClientConstraints(
  items: Array<{ id: string; data: Record<string, any> }>,
  constraints: QueryConstraint[]
): Array<{ id: string; data: Record<string, any> }> {
  let out = items;
  for (const c of constraints) {
    if (c.__kind === 'where' && c.field) {
      out = out.filter(({ data }) => {
        const val = data[c.field!];
        if (c.op === '==') return val === c.value;
        if (c.op === '!=') return val !== c.value;
        if (c.op === 'in' && Array.isArray(c.value)) return c.value.includes(val);
        if (c.op === 'array-contains' && Array.isArray(val)) return val.includes(c.value);
        return true;
      });
    }
  }
  for (const c of constraints) {
    if (c.__kind === 'limit' && typeof c.limitCount === 'number' && c.limitCount > 0) {
      out = out.slice(0, c.limitCount);
    }
  }
  return out;
}

// ============================================================================
// CORE CRUD OPERATIONS
// ============================================================================

export async function getDoc(docRef: DocRef): Promise<DocSnapshot> {
  if (!supabase || !isSupabaseConfigured || !auth.currentUser) {
    return makeDocSnapshot(docRef.id, undefined);
  }
  const target = resolveTarget(docRef.segments);
  try {
    switch (target.kind) {
      case 'profiles': {
        if (!target.id || !isUuid(target.id)) return makeDocSnapshot(docRef.id, undefined);
        const { data, error } = await supabase.from('profiles').select('*').eq('id', target.id).maybeSingle();
        if (error || !data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, profileRowToApp(data));
      }
      case 'usernames': {
        if (!target.id) return makeDocSnapshot(docRef.id, undefined);
        const { data, error } = await supabase
          .from('usernames')
          .select('*')
          .eq('normalized_handle', target.id.toLowerCase())
          .maybeSingle();
        if (error || !data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.normalized_handle, {
          normalizedHandle: data.normalized_handle,
          displayHandle: data.display_handle,
          uid: data.user_id,
          displayName: data.display_name,
          updatedAt: data.updated_at,
        });
      }
      case 'tasks': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', target.userId)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'task_lists': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('task_lists')
          .select('*')
          .eq('user_id', target.userId)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'revision_planner_docs': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('revision_planner_docs')
          .select('*')
          .eq('user_id', target.userId)
          .eq('doc_id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.doc_id, {
          ...(data.payload || {}),
          subjectId: data.subject_id || data.payload?.subjectId,
          caLevel: data.ca_level,
          revisionsCount: data.revisions_count,
          chapters: data.chapters || {},
          logs: data.logs || [],
          updatedAt: data.updated_at,
        });
      }
      case 'focus_sessions': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('focus_sessions')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'practice_attempts': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('practice_attempts')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'bookmarked_sections': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('bookmarked_sections')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'bookmarked_questions': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('bookmarked_questions')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'flashcard_ratings': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('flashcard_ratings')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'workspace_preferences': {
        if (!target.id || !isUuid(target.userId)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('workspace_preferences')
          .select('*')
          .eq('user_id', target.userId)
          .eq('scope_key', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.scope_key, { ...(data.data || {}), updatedAt: data.updated_at });
      }
      case 'peer_connections': {
        if (!target.id || !isUuid(target.userId) || !isUuid(target.id)) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('peer_connections')
          .select('*')
          .eq('user_id', target.userId)
          .eq('peer_user_id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.peer_user_id, { ...(data.payload || {}), uid: data.peer_user_id });
      }
      case 'peer_requests': {
        if (!target.id) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase.from('peer_requests').select('*').eq('id', target.id).maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, {
          ...(data.payload || {}),
          id: data.id,
          fromUserId: data.from_user_id,
          toUserId: data.to_user_id,
          status: data.status,
        });
      }
      case 'study_rooms': {
        if (!target.id) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase.from('study_rooms').select('*').eq('id', target.id).maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      case 'peer_messages': {
        if (!target.id) return makeDocSnapshot(docRef.id, undefined);
        const { data } = await supabase
          .from('peer_messages')
          .select('*')
          .eq('chat_id', target.chatId)
          .eq('id', target.id)
          .maybeSingle();
        if (!data) return makeDocSnapshot(docRef.id, undefined);
        return makeDocSnapshot(data.id, { ...(data.payload || {}), id: data.id });
      }
      default:
        return makeDocSnapshot(docRef.id, undefined);
    }
  } catch (err) {
    console.warn(`Supabase getDoc error (${docRef.path}):`, err);
    return makeDocSnapshot(docRef.id, undefined);
  }
}

export async function getDocs(refOrQuery: CollectionRef | QueryRef): Promise<QuerySnapshot> {
  if (!supabase || !isSupabaseConfigured || !auth.currentUser) {
    return makeQuerySnapshot([]);
  }
  const colRef = refOrQuery.__kind === 'query' ? refOrQuery.collectionRef : refOrQuery;
  const constraints = refOrQuery.__kind === 'query' ? refOrQuery.constraints : [];
  const target = resolveTarget(colRef.segments);
  const limitConstraint = constraints.find((c) => c.__kind === 'limit')?.limitCount;

  try {
    let items: Array<{ id: string; data: Record<string, any> }> = [];

    switch (target.kind) {
      case 'profiles': {
        let q = supabase.from('profiles').select('*');
        if (limitConstraint) q = q.limit(limitConstraint);
        const { data } = await q;
        items = (data || []).map((row: any) => ({ id: row.id, data: profileRowToApp(row) }));
        break;
      }
      case 'usernames': {
        let q = supabase.from('usernames').select('*');
        if (limitConstraint) q = q.limit(limitConstraint);
        const { data } = await q;
        items = (data || []).map((row: any) => ({
          id: row.normalized_handle,
          data: {
            normalizedHandle: row.normalized_handle,
            displayHandle: row.display_handle,
            uid: row.user_id,
            displayName: row.display_name,
            updatedAt: row.updated_at,
          },
        }));
        break;
      }
      case 'tasks': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase.from('tasks').select('*').eq('user_id', target.userId);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'task_lists': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase.from('task_lists').select('*').eq('user_id', target.userId);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'revision_planner_docs': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase.from('revision_planner_docs').select('*').eq('user_id', target.userId);
        items = (data || []).map((row: any) => ({
          id: row.doc_id,
          data: {
            ...(row.payload || {}),
            subjectId: row.subject_id || row.payload?.subjectId,
            caLevel: row.ca_level,
            revisionsCount: row.revisions_count,
            chapters: row.chapters || {},
            logs: row.logs || [],
            updatedAt: row.updated_at,
          },
        }));
        break;
      }
      case 'focus_sessions': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase
          .from('focus_sessions')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'practice_attempts': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase
          .from('practice_attempts')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'bookmarked_sections': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase
          .from('bookmarked_sections')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'bookmarked_questions': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase
          .from('bookmarked_questions')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'flashcard_ratings': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase
          .from('flashcard_ratings')
          .select('*')
          .eq('user_id', target.userId)
          .eq('subcollection', target.subcollection);
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'workspace_preferences': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase.from('workspace_preferences').select('*').eq('user_id', target.userId);
        items = (data || []).map((row: any) => ({
          id: row.scope_key,
          data: { ...(row.data || {}), updatedAt: row.updated_at },
        }));
        break;
      }
      case 'peer_connections': {
        if (!isUuid(target.userId)) break;
        const { data } = await supabase.from('peer_connections').select('*').eq('user_id', target.userId);
        items = (data || []).map((row: any) => ({
          id: row.peer_user_id,
          data: { ...(row.payload || {}), uid: row.peer_user_id },
        }));
        break;
      }
      case 'peer_requests': {
        let q = supabase.from('peer_requests').select('*');
        for (const c of constraints) {
          if (c.__kind === 'where' && c.op === '==') {
            if (c.field === 'toUserId') q = q.eq('to_user_id', c.value);
            if (c.field === 'fromUserId') q = q.eq('from_user_id', c.value);
            if (c.field === 'status') q = q.eq('status', c.value);
          }
        }
        if (limitConstraint) q = q.limit(limitConstraint);
        const { data } = await q;
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: {
            ...(row.payload || {}),
            id: row.id,
            fromUserId: row.from_user_id,
            toUserId: row.to_user_id,
            status: row.status,
          },
        }));
        break;
      }
      case 'study_rooms': {
        let q = supabase.from('study_rooms').select('*').order('created_at', { ascending: false });
        if (limitConstraint) q = q.limit(limitConstraint);
        const { data } = await q;
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      case 'peer_messages': {
        let q = supabase
          .from('peer_messages')
          .select('*')
          .eq('chat_id', target.chatId)
          .order('created_at', { ascending: true });
        if (limitConstraint) q = q.limit(limitConstraint);
        const { data } = await q;
        items = (data || []).map((row: any) => ({
          id: row.id,
          data: { ...(row.payload || {}), id: row.id },
        }));
        break;
      }
      default:
        break;
    }

    return makeQuerySnapshot(applyClientConstraints(items, constraints), colRef.segments);
  } catch (err) {
    console.warn(`Supabase getDocs error (${colRef.path}):`, err);
    return makeQuerySnapshot([], colRef.segments);
  }
}

export async function setDoc(
  docRef: DocRef,
  data: Record<string, any>,
  options?: { merge?: boolean }
): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !auth.currentUser) return;
  const target = resolveTarget(docRef.segments);
  const nowIso = new Date().toISOString();

  try {
    switch (target.kind) {
      case 'profiles': {
        if (!target.id || !isUuid(target.id)) return;
        let existingMeta: Record<string, any> = {};
        if (options?.merge) {
          const { data: existingRow } = await supabase
            .from('profiles')
            .select('metadata')
            .eq('id', target.id)
            .maybeSingle();
          if (existingRow?.metadata && typeof existingRow.metadata === 'object') {
            existingMeta = existingRow.metadata;
          }
        }
        const row = appToProfileRow(target.id, data, existingMeta);
        const { error } = await supabase.from('profiles').upsert(row, { onConflict: 'id' });
        if (error) throw error;
        break;
      }
      case 'usernames': {
        if (!target.id) return;
        const normalized = target.id.toLowerCase();
        const uid = data.uid || auth.currentUser.uid;
        if (!isUuid(uid)) return;
        const { error } = await supabase.from('usernames').upsert(
          {
            normalized_handle: normalized,
            display_handle: data.displayHandle || normalized,
            user_id: uid,
            display_name: data.displayName || '',
            updated_at: nowIso,
          },
          { onConflict: 'normalized_handle' }
        );
        if (error) throw error;
        break;
      }
      case 'tasks': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedPayload: Record<string, any> = { ...data, id: target.id };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedPayload = { ...(prev.data() || {}), ...mergedPayload };
        }
        const { error } = await supabase.from('tasks').upsert(
          {
            user_id: target.userId,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || 'final'),
            title: String(mergedPayload.title || ''),
            completed: Boolean(mergedPayload.completed),
            due_date: String(mergedPayload.dueDate || ''),
            priority: String(mergedPayload.priority || 'Medium'),
            subject_id: String(mergedPayload.subjectId || mergedPayload.subjectCode || ''),
            chapter_name: String(mergedPayload.chapterName || ''),
            list_id: String(mergedPayload.listId || ''),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,id' }
        );
        if (error) throw error;
        break;
      }
      case 'task_lists': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedPayload: Record<string, any> = { ...data, id: target.id };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedPayload = { ...(prev.data() || {}), ...mergedPayload };
        }
        const { error } = await supabase.from('task_lists').upsert(
          {
            user_id: target.userId,
            id: target.id,
            name: String(mergedPayload.name || mergedPayload.title || ''),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,id' }
        );
        if (error) throw error;
        break;
      }
      case 'revision_planner_docs': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedPayload: Record<string, any> = { ...data };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedPayload = { ...(prev.data() || {}), ...mergedPayload };
        }
        const { error } = await supabase.from('revision_planner_docs').upsert(
          {
            user_id: target.userId,
            doc_id: target.id,
            ca_level: String(mergedPayload.caLevel || 'final'),
            subject_id: String(mergedPayload.subjectId || ''),
            revisions_count: Number(mergedPayload.revisionsCount) || 3,
            chapters: mergedPayload.chapters && typeof mergedPayload.chapters === 'object' ? mergedPayload.chapters : {},
            logs: Array.isArray(mergedPayload.logs) ? mergedPayload.logs : [],
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,doc_id' }
        );
        if (error) throw error;
        break;
      }
      case 'focus_sessions': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedPayload: Record<string, any> = { ...data, id: target.id };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedPayload = { ...(prev.data() || {}), ...mergedPayload };
        }
        const { error } = await supabase.from('focus_sessions').upsert(
          {
            user_id: target.userId,
            subcollection: target.subcollection,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
            subject_id: String(mergedPayload.subjectId || ''),
            chapter_name: String(mergedPayload.chapterName || ''),
            session_type: String(mergedPayload.sessionType || 'work'),
            duration_minutes: Number(mergedPayload.duration) || 0,
            description: String(mergedPayload.description || ''),
            session_timestamp: String(mergedPayload.timestamp || nowIso),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,subcollection,id' }
        );
        if (error) throw error;
        break;
      }
      case 'practice_attempts': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedPayload: Record<string, any> = { ...data, id: target.id };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedPayload = { ...(prev.data() || {}), ...mergedPayload };
        }
        const { error } = await supabase.from('practice_attempts').upsert(
          {
            user_id: target.userId,
            subcollection: target.subcollection,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
            subject_id: String(mergedPayload.subjectId || ''),
            chapter_name: String(mergedPayload.chapterName || ''),
            question_id: String(mergedPayload.questionId || ''),
            is_correct: Boolean(mergedPayload.isCorrect),
            attempt_timestamp: String(mergedPayload.timestamp || nowIso),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,subcollection,id' }
        );
        if (error) throw error;
        break;
      }
      case 'bookmarked_sections': {
        if (!target.id || !isUuid(target.userId)) return;
        const mergedPayload: Record<string, any> = { ...data, id: target.id };
        const { error } = await supabase.from('bookmarked_sections').upsert(
          {
            user_id: target.userId,
            subcollection: target.subcollection,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
            subject_id: String(mergedPayload.subjectId || ''),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,subcollection,id' }
        );
        if (error) throw error;
        break;
      }
      case 'bookmarked_questions': {
        if (!target.id || !isUuid(target.userId)) return;
        const mergedPayload: Record<string, any> = { ...data, id: target.id };
        const { error } = await supabase.from('bookmarked_questions').upsert(
          {
            user_id: target.userId,
            subcollection: target.subcollection,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
            subject_id: String(mergedPayload.subjectId || ''),
            question_id: String(mergedPayload.questionId || target.id),
            saved_at: String(mergedPayload.savedAt || nowIso),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,subcollection,id' }
        );
        if (error) throw error;
        break;
      }
      case 'flashcard_ratings': {
        if (!target.id || !isUuid(target.userId)) return;
        const mergedPayload: Record<string, any> = { ...data, id: target.id };
        const { error } = await supabase.from('flashcard_ratings').upsert(
          {
            user_id: target.userId,
            subcollection: target.subcollection,
            id: target.id,
            ca_level: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
            card_id: String(mergedPayload.cardId || target.id),
            rating: String(mergedPayload.rating || ''),
            payload: mergedPayload,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,subcollection,id' }
        );
        if (error) throw error;
        break;
      }
      case 'workspace_preferences': {
        if (!target.id || !isUuid(target.userId)) return;
        let mergedData = { ...data };
        if (options?.merge) {
          const prev = await getDoc(docRef);
          if (prev.exists()) mergedData = { ...(prev.data() || {}), ...mergedData };
        }
        const { error } = await supabase.from('workspace_preferences').upsert(
          {
            user_id: target.userId,
            scope_key: target.id,
            ca_level: String(mergedData.caLevel || ''),
            data: mergedData,
            updated_at: nowIso,
          },
          { onConflict: 'user_id,scope_key' }
        );
        if (error) throw error;
        break;
      }
      case 'peer_connections': {
        if (!target.id || !isUuid(target.userId) || !isUuid(target.id)) return;
        const { error } = await supabase.from('peer_connections').upsert(
          {
            user_id: target.userId,
            peer_user_id: target.id,
            payload: { ...data, uid: target.id },
          },
          { onConflict: 'user_id,peer_user_id' }
        );
        if (error) throw error;
        break;
      }
      case 'peer_requests': {
        if (!target.id) return;
        const fromId = data.fromUserId || auth.currentUser.uid;
        const toId = data.toUserId;
        if (!isUuid(fromId) || !isUuid(toId)) return;
        const { error } = await supabase.from('peer_requests').upsert(
          {
            id: target.id,
            from_user_id: fromId,
            to_user_id: toId,
            status: data.status || 'pending',
            payload: { ...data, id: target.id },
            updated_at: nowIso,
          },
          { onConflict: 'id' }
        );
        if (error) throw error;
        break;
      }
      case 'study_rooms': {
        if (!target.id) return;
        const { error } = await supabase.from('study_rooms').upsert(
          {
            id: target.id,
            name: String(data.name || 'Study Room'),
            subject_id: String(data.subjectId || 'General'),
            topic: String(data.topic || ''),
            is_private: Boolean(data.isPrivate),
            invite_code: String(data.inviteCode || ''),
            creator_id: isUuid(data.creatorId) ? data.creatorId : auth.currentUser.uid,
            creator_name: String(data.creatorName || ''),
            member_ids: Array.isArray(data.memberIds) ? data.memberIds : [],
            payload: { ...data, id: target.id },
          },
          { onConflict: 'id' }
        );
        if (error) throw error;
        break;
      }
      case 'peer_messages': {
        if (!target.id) return;
        const { error } = await supabase.from('peer_messages').upsert(
          {
            chat_id: target.chatId,
            id: target.id,
            sender_id: isUuid(data.senderId) ? data.senderId : auth.currentUser.uid,
            receiver_id: String(data.receiverId || ''),
            text: String(data.text || ''),
            msg_type: String(data.msgType || 'chat'),
            subject_tag: String(data.subjectTag || ''),
            chapter_tag: String(data.chapterTag || ''),
            is_resolved: Boolean(data.isResolved),
            payload: { ...data, id: target.id },
          },
          { onConflict: 'chat_id,id' }
        );
        if (error) throw error;
        break;
      }
      default:
        return;
    }

    emitLocalMutation(docRef.path);
  } catch (err) {
    console.warn(`Supabase setDoc error (${docRef.path}):`, err);
    throw err;
  }
}

export async function updateDoc(docRef: DocRef, partialData: Record<string, any>): Promise<void> {
  return setDoc(docRef, partialData, { merge: true });
}

export async function deleteDoc(docRef: DocRef): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !auth.currentUser) return;
  const target = resolveTarget(docRef.segments);
  try {
    switch (target.kind) {
      case 'profiles':
        if (target.id && isUuid(target.id)) await supabase.from('profiles').delete().eq('id', target.id);
        break;
      case 'usernames':
        if (target.id) await supabase.from('usernames').delete().eq('normalized_handle', target.id.toLowerCase());
        break;
      case 'tasks':
        if (target.id && isUuid(target.userId)) {
          await supabase.from('tasks').delete().eq('user_id', target.userId).eq('id', target.id);
        }
        break;
      case 'task_lists':
        if (target.id && isUuid(target.userId)) {
          await supabase.from('task_lists').delete().eq('user_id', target.userId).eq('id', target.id);
        }
        break;
      case 'revision_planner_docs':
        if (target.id && isUuid(target.userId)) {
          await supabase.from('revision_planner_docs').delete().eq('user_id', target.userId).eq('doc_id', target.id);
        }
        break;
      case 'focus_sessions':
        if (target.id && isUuid(target.userId)) {
          await supabase
            .from('focus_sessions')
            .delete()
            .eq('user_id', target.userId)
            .eq('subcollection', target.subcollection)
            .eq('id', target.id);
        }
        break;
      case 'practice_attempts':
        if (target.id && isUuid(target.userId)) {
          await supabase
            .from('practice_attempts')
            .delete()
            .eq('user_id', target.userId)
            .eq('subcollection', target.subcollection)
            .eq('id', target.id);
        }
        break;
      case 'bookmarked_sections':
        if (target.id && isUuid(target.userId)) {
          await supabase
            .from('bookmarked_sections')
            .delete()
            .eq('user_id', target.userId)
            .eq('subcollection', target.subcollection)
            .eq('id', target.id);
        }
        break;
      case 'bookmarked_questions':
        if (target.id && isUuid(target.userId)) {
          await supabase
            .from('bookmarked_questions')
            .delete()
            .eq('user_id', target.userId)
            .eq('subcollection', target.subcollection)
            .eq('id', target.id);
        }
        break;
      case 'flashcard_ratings':
        if (target.id && isUuid(target.userId)) {
          await supabase
            .from('flashcard_ratings')
            .delete()
            .eq('user_id', target.userId)
            .eq('subcollection', target.subcollection)
            .eq('id', target.id);
        }
        break;
      case 'workspace_preferences':
        if (target.id && isUuid(target.userId)) {
          await supabase.from('workspace_preferences').delete().eq('user_id', target.userId).eq('scope_key', target.id);
        }
        break;
      case 'peer_connections':
        if (target.id && isUuid(target.userId) && isUuid(target.id)) {
          await supabase.from('peer_connections').delete().eq('user_id', target.userId).eq('peer_user_id', target.id);
        }
        break;
      case 'peer_requests':
        if (target.id) await supabase.from('peer_requests').delete().eq('id', target.id);
        break;
      case 'study_rooms':
        if (target.id) await supabase.from('study_rooms').delete().eq('id', target.id);
        break;
      case 'peer_messages':
        if (target.id) {
          await supabase.from('peer_messages').delete().eq('chat_id', target.chatId).eq('id', target.id);
        }
        break;
      default:
        break;
    }
    emitLocalMutation(docRef.path);
  } catch (err) {
    console.warn(`Supabase deleteDoc error (${docRef.path}):`, err);
  }
}

// ============================================================================
// REALTIME SUBSCRIPTIONS (onSnapshot COMPATIBLE)
// ============================================================================

function tableNameForKind(kind: TargetTableInfo['kind']): string | null {
  if (kind === 'unknown') return null;
  return kind;
}

export function onSnapshot(
  targetRef: DocRef | CollectionRef | QueryRef,
  onNext: (snapshot: any) => void,
  onError?: (error: Error) => void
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

  // Listen to same-tab local writes immediately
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

  // Subscribe to Supabase Realtime PostgreSQL changes when configured
  const segments =
    targetRef.__kind === 'query' ? targetRef.collectionRef.segments : targetRef.segments;
  const resolved = resolveTarget(segments);
  const pgTable = tableNameForKind(resolved.kind);

  let channel: any = null;
  if (supabase && isSupabaseConfigured && pgTable && auth.currentUser) {
    const channelId = `rt_${pgTable}_${Math.random().toString(36).slice(2, 9)}`;
    channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: pgTable },
        () => {
          void fetchAndEmit();
        }
      )
      .subscribe();
  }

  return () => {
    active = false;
    mutationListeners.delete(localListener);
    if (channel && supabase) {
      try {
        void supabase.removeChannel(channel);
      } catch {}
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
  caLevel: string
): Promise<Record<string, MistakeQueueRow>> {
  if (!supabase || !isSupabaseConfigured || !isUuid(userId)) return {};
  try {
    const { data, error } = await supabase
      .from('mistake_queue')
      .select('question_id, subject_id, chapter_name, missed_count, last_missed_at')
      .eq('user_id', userId)
      .eq('ca_level', caLevel);
    if (error || !data) return {};
    const out: Record<string, MistakeQueueRow> = {};
    for (const r of data) {
      out[r.question_id] = {
        questionId: r.question_id,
        subjectId: r.subject_id,
        chapterName: r.chapter_name,
        missedCount: r.missed_count,
        lastMissedAt: r.last_missed_at,
      };
    }
    return out;
  } catch {
    return {};
  }
}

export async function syncMistakeQueueToSupabase(
  userId: string,
  caLevel: string,
  bank: Record<string, MistakeQueueRow>
): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !isUuid(userId)) return;
  try {
    const rows = Object.values(bank).map((entry) => ({
      user_id: userId,
      ca_level: caLevel,
      question_id: entry.questionId,
      subject_id: entry.subjectId,
      chapter_name: entry.chapterName,
      missed_count: entry.missedCount,
      last_missed_at: entry.lastMissedAt || new Date().toISOString(),
    }));

    if (rows.length > 0) {
      await supabase.from('mistake_queue').upsert(rows, {
        onConflict: 'user_id,ca_level,question_id',
      });
    }

    // Remove resolved entries that are no longer in local bank
    const activeIds = new Set(rows.map((r) => r.question_id));
    const { data: existing } = await supabase
      .from('mistake_queue')
      .select('question_id')
      .eq('user_id', userId)
      .eq('ca_level', caLevel);

    const toDelete = (existing || [])
      .map((e: any) => e.question_id as string)
      .filter((id) => !activeIds.has(id));

    if (toDelete.length > 0) {
      await supabase
        .from('mistake_queue')
        .delete()
        .eq('user_id', userId)
        .eq('ca_level', caLevel)
        .in('question_id', toDelete);
    }
  } catch (err) {
    console.warn('Mistake queue sync warning:', err);
  }
}
