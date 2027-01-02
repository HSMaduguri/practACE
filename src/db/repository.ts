// src/db/repository.ts
import { and, asc, desc, eq, inArray, ne, or } from 'drizzle-orm';
import { db } from './index.ts';
import {
  bookmarkedQuestions,
  bookmarkedSections,
  flashcardRatings,
  focusSessions,
  mistakeQueue,
  peerConnections,
  peerMessages,
  peerRequests,
  practiceAttempts,
  revisionPlannerDocs,
  studyBoardNotes,
  studyRooms,
  taskLists,
  tasks,
  usernames,
  users,
  workspacePreferences,
} from './schema.ts';

export type UserRole = 'student' | 'admin';

export interface VerifiedActor {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: UserRole;
}

export interface StoreConstraint {
  __kind: 'where' | 'limit';
  field?: string;
  op?: '==' | '!=' | 'in' | 'array-contains';
  value?: unknown;
  limitCount?: number;
}

export interface MistakeQueueEntry {
  questionId: string;
  subjectId: string;
  chapterName: string;
  missedCount: number;
  lastMissedAt: string;
}

const KNOWN_PROFILE_FIELDS = new Set([
  'uid',
  'id',
  'email',
  'displayName',
  'studentHandle',
  'displayHandle',
  'role',
  'course',
  'caLevel',
  'coursePreference',
  'courseLevelSelected',
  'examDate',
  'dailyGoalMinutes',
  'emote',
  'motto',
  'phone',
  'studyStatus',
  'privacyScope',
  'shareHours',
  'shareAccuracy',
  'shareStreak',
  'darkMode',
  'hydrationSoundEnabled',
  'todayFocusMinutes',
  'totalFocusMinutes',
  'practiceAccuracy',
  'practiceQuestionsCount',
  'studyStreakDays',
  'lastActiveAt',
  'photoURL',
  'photoUrl',
  'updatedAt',
  'createdAt',
]);

function inferLevelFromSubcollection(sub: string): string {
  const idx = sub.indexOf('_');
  if (idx > 0) return sub.slice(idx + 1);
  return 'final';
}

function wrapDbError(context: string, error: unknown): never {
  console.error(`[Cloud SQL] ${context}:`, error);
  throw new Error('Database query failed. Please try again later.', { cause: error });
}

function formatUserRowForApp(
  row: typeof users.$inferSelect,
  includePrivateFields: boolean,
): Record<string, unknown> {
  const extra = row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
  return {
    ...(includePrivateFields ? extra : {}),
    uid: row.uid,
    id: row.uid,
    email: includePrivateFields ? row.email : '',
    displayName: row.displayName || 'Student',
    studentHandle: row.studentHandle || '',
    displayHandle: row.displayHandle || row.studentHandle || '',
    role: row.role === 'admin' ? 'admin' : 'student',
    course: row.course || (extra.course as string) || '',
    caLevel: row.caLevel || (extra.caLevel as string) || '',
    coursePreference: row.coursePreference || (extra.coursePreference as string) || '',
    courseLevelSelected: Boolean(row.courseLevelSelected),
    examDate: row.examDate || '',
    dailyGoalMinutes: row.dailyGoalMinutes ?? 240,
    emote: row.emote || '👨‍🎓',
    motto: row.motto || '',
    phone: includePrivateFields ? row.phone : '',
    studyStatus: row.studyStatus || 'Online',
    privacyScope: row.privacyScope || 'public',
    shareHours: row.shareHours !== false,
    shareAccuracy: row.shareAccuracy !== false,
    shareStreak: row.shareStreak !== false,
    darkMode: row.darkMode !== false,
    hydrationSoundEnabled: row.hydrationSoundEnabled !== false,
    todayFocusMinutes: row.todayFocusMinutes ?? 0,
    totalFocusMinutes: row.totalFocusMinutes ?? 0,
    practiceAccuracy: Number(row.practiceAccuracy ?? 0),
    practiceQuestionsCount: row.practiceQuestionsCount ?? 0,
    studyStreakDays: row.studyStreakDays ?? 0,
    photoURL: row.photoUrl || '',
    lastActiveAt: row.lastActiveAt ? row.lastActiveAt.toISOString() : '',
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
  };
}

function getInitialAdminEmail(): string {
  return (process.env['INITIAL_ADMIN_EMAIL'] || process.env['SUPABASE_INITIAL_ADMIN_EMAIL'] || '')
    .trim()
    .toLowerCase();
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  photoUrl?: string,
): Promise<VerifiedActor> {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const resolvedName =
      (displayName || '').trim() ||
      (normalizedEmail ? normalizedEmail.split('@')[0] : '') ||
      'Student';
    const resolvedPhoto = (photoUrl || '').trim();
    const initialAdminEmail = getInitialAdminEmail();
    const shouldBootstrapAdmin = Boolean(
      initialAdminEmail && normalizedEmail && normalizedEmail === initialAdminEmail,
    );

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: resolvedName,
        photoUrl: resolvedPhoto,
        role: shouldBootstrapAdmin ? 'admin' : 'student',
        lastActiveAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail || undefined,
          photoUrl: resolvedPhoto || undefined,
          lastActiveAt: new Date(),
          ...(shouldBootstrapAdmin ? { role: 'admin', updatedAt: new Date() } : {}),
        },
      })
      .returning();

    const row = inserted[0];
    return {
      uid: row.uid,
      email: row.email,
      displayName: row.displayName,
      photoUrl: row.photoUrl,
      role: row.role === 'admin' ? 'admin' : 'student',
    };
  } catch (error) {
    wrapDbError('getOrCreateUser failed', error);
  }
}

async function isBuddy(viewerUid: string, targetUid: string): Promise<boolean> {
  const rows = await db
    .select({ peerUserId: peerConnections.peerUserId })
    .from(peerConnections)
    .where(and(eq(peerConnections.userId, viewerUid), eq(peerConnections.peerUserId, targetUid)))
    .limit(1);
  return rows.length > 0;
}

async function canReadPeerMetric(
  actor: VerifiedActor,
  targetUserId: string,
  metric: 'hours' | 'accuracy',
): Promise<boolean> {
  if (actor.uid === targetUserId || actor.role === 'admin') return true;
  const rows = await db
    .select({
      privacyScope: users.privacyScope,
      shareHours: users.shareHours,
      shareAccuracy: users.shareAccuracy,
    })
    .from(users)
    .where(eq(users.uid, targetUserId))
    .limit(1);
  const target = rows[0];
  if (!target) return false;
  if (metric === 'hours' && !target.shareHours) return false;
  if (metric === 'accuracy' && !target.shareAccuracy) return false;
  if (target.privacyScope === 'public') return true;
  if (target.privacyScope === 'buddies') {
    return isBuddy(actor.uid, targetUserId);
  }
  return false;
}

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
    const sub = segments[2] || '';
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

function applyClientConstraints(
  items: Array<{ id: string; data: Record<string, unknown> }>,
  constraints: StoreConstraint[],
): Array<{ id: string; data: Record<string, unknown> }> {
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

export async function getDocumentBySegments(
  actor: VerifiedActor,
  segments: string[],
): Promise<{ exists: boolean; id: string; data?: Record<string, unknown> }> {
  const target = resolveTarget(segments);
  const fallbackId = segments[segments.length - 1] || '';

  try {
    switch (target.kind) {
      case 'profiles': {
        if (!target.id) return { exists: false, id: fallbackId };
        const rows = await db.select().from(users).where(eq(users.uid, target.id)).limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        const isSelfOrAdmin = actor.uid === row.uid || actor.role === 'admin';
        if (!isSelfOrAdmin && row.privacyScope === 'private') {
          return { exists: false, id: target.id };
        }
        if (!isSelfOrAdmin && row.privacyScope === 'buddies') {
          const connected = await isBuddy(actor.uid, row.uid);
          if (!connected) return { exists: false, id: target.id };
        }
        return { exists: true, id: row.uid, data: formatUserRowForApp(row, isSelfOrAdmin) };
      }

      case 'usernames': {
        if (!target.id) return { exists: false, id: fallbackId };
        const rows = await db
          .select()
          .from(usernames)
          .where(eq(usernames.normalizedHandle, target.id.toLowerCase()))
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return {
          exists: true,
          id: row.normalizedHandle,
          data: {
            normalizedHandle: row.normalizedHandle,
            displayHandle: row.displayHandle,
            uid: row.userId,
            displayName: row.displayName,
            updatedAt: row.updatedAt.toISOString(),
          },
        };
      }

      case 'tasks': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(tasks)
          .where(and(eq(tasks.userId, target.userId), eq(tasks.id, target.id)))
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'task_lists': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(taskLists)
          .where(and(eq(taskLists.userId, target.userId), eq(taskLists.id, target.id)))
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'revision_planner_docs': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(revisionPlannerDocs)
          .where(
            and(
              eq(revisionPlannerDocs.userId, target.userId),
              eq(revisionPlannerDocs.docId, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return {
          exists: true,
          id: row.docId,
          data: {
            ...(row.payload || {}),
            subjectId: row.subjectId || (row.payload?.subjectId as string) || '',
            caLevel: row.caLevel,
            revisionsCount: row.revisionsCount,
            chapters: row.chapters || {},
            logs: row.logs || [],
            updatedAt: row.updatedAt.toISOString(),
          },
        };
      }

      case 'focus_sessions': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (!(await canReadPeerMetric(actor, target.userId, 'hours'))) {
          return { exists: false, id: target.id };
        }
        const rows = await db
          .select()
          .from(focusSessions)
          .where(
            and(
              eq(focusSessions.userId, target.userId),
              eq(focusSessions.subcollection, target.subcollection),
              eq(focusSessions.id, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'practice_attempts': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (!(await canReadPeerMetric(actor, target.userId, 'accuracy'))) {
          return { exists: false, id: target.id };
        }
        const rows = await db
          .select()
          .from(practiceAttempts)
          .where(
            and(
              eq(practiceAttempts.userId, target.userId),
              eq(practiceAttempts.subcollection, target.subcollection),
              eq(practiceAttempts.id, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'bookmarked_sections': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(bookmarkedSections)
          .where(
            and(
              eq(bookmarkedSections.userId, target.userId),
              eq(bookmarkedSections.subcollection, target.subcollection),
              eq(bookmarkedSections.id, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'bookmarked_questions': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(bookmarkedQuestions)
          .where(
            and(
              eq(bookmarkedQuestions.userId, target.userId),
              eq(bookmarkedQuestions.subcollection, target.subcollection),
              eq(bookmarkedQuestions.id, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'flashcard_ratings': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(flashcardRatings)
          .where(
            and(
              eq(flashcardRatings.userId, target.userId),
              eq(flashcardRatings.subcollection, target.subcollection),
              eq(flashcardRatings.id, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'workspace_preferences': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && actor.role !== 'admin') return { exists: false, id: target.id };
        const rows = await db
          .select()
          .from(workspacePreferences)
          .where(
            and(
              eq(workspacePreferences.userId, target.userId),
              eq(workspacePreferences.scopeKey, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return {
          exists: true,
          id: row.scopeKey,
          data: { ...(row.data || {}), updatedAt: row.updatedAt.toISOString() },
        };
      }

      case 'peer_connections': {
        if (!target.id) return { exists: false, id: fallbackId };
        if (target.userId !== actor.uid && target.id !== actor.uid && actor.role !== 'admin') {
          return { exists: false, id: target.id };
        }
        const rows = await db
          .select()
          .from(peerConnections)
          .where(
            and(
              eq(peerConnections.userId, target.userId),
              eq(peerConnections.peerUserId, target.id),
            ),
          )
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.peerUserId, data: { ...(row.payload || {}), uid: row.peerUserId } };
      }

      case 'peer_requests': {
        if (!target.id) return { exists: false, id: fallbackId };
        const rows = await db
          .select()
          .from(peerRequests)
          .where(eq(peerRequests.id, target.id))
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        if (row.fromUserId !== actor.uid && row.toUserId !== actor.uid && actor.role !== 'admin') {
          return { exists: false, id: target.id };
        }
        return {
          exists: true,
          id: row.id,
          data: {
            ...(row.payload || {}),
            id: row.id,
            fromUserId: row.fromUserId,
            toUserId: row.toUserId,
            status: row.status,
          },
        };
      }

      case 'study_rooms': {
        if (!target.id) return { exists: false, id: fallbackId };
        const rows = await db.select().from(studyRooms).where(eq(studyRooms.id, target.id)).limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        const members = Array.isArray(row.memberIds) ? row.memberIds : [];
        if (row.isPrivate && row.creatorId !== actor.uid && !members.includes(actor.uid) && actor.role !== 'admin') {
          return { exists: false, id: target.id };
        }
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      case 'peer_messages': {
        if (!target.id) return { exists: false, id: fallbackId };
        const rows = await db
          .select()
          .from(peerMessages)
          .where(and(eq(peerMessages.chatId, target.chatId), eq(peerMessages.id, target.id)))
          .limit(1);
        const row = rows[0];
        if (!row) return { exists: false, id: target.id };
        return { exists: true, id: row.id, data: { ...(row.payload || {}), id: row.id } };
      }

      default:
        return { exists: false, id: fallbackId };
    }
  } catch (error) {
    wrapDbError(`getDocumentBySegments(${segments.join('/')})`, error);
  }
}

export async function listDocumentsBySegments(
  actor: VerifiedActor,
  segments: string[],
  constraints: StoreConstraint[] = [],
): Promise<Array<{ id: string; data: Record<string, unknown> }>> {
  const target = resolveTarget(segments);
  const limitConstraint = constraints.find((c) => c.__kind === 'limit')?.limitCount;

  try {
    let items: Array<{ id: string; data: Record<string, unknown> }> = [];

    switch (target.kind) {
      case 'profiles': {
        const myBuddies = await db
          .select({ peerUserId: peerConnections.peerUserId })
          .from(peerConnections)
          .where(eq(peerConnections.userId, actor.uid));
        const buddySet = new Set(myBuddies.map((b) => b.peerUserId));

        const rows = await db
          .select()
          .from(users)
          .orderBy(desc(users.lastActiveAt))
          .limit(limitConstraint && limitConstraint > 0 ? Math.min(limitConstraint, 250) : 200);

        items = rows
          .filter((row) => {
            if (row.uid === actor.uid || actor.role === 'admin') return true;
            if (row.privacyScope === 'public') return true;
            if (row.privacyScope === 'buddies' && buddySet.has(row.uid)) return true;
            return false;
          })
          .map((row) => ({
            id: row.uid,
            data: formatUserRowForApp(row, row.uid === actor.uid || actor.role === 'admin'),
          }));
        break;
      }

      case 'usernames': {
        const rows = await db
          .select()
          .from(usernames)
          .limit(limitConstraint && limitConstraint > 0 ? Math.min(limitConstraint, 250) : 200);
        items = rows.map((row) => ({
          id: row.normalizedHandle,
          data: {
            normalizedHandle: row.normalizedHandle,
            displayHandle: row.displayHandle,
            uid: row.userId,
            displayName: row.displayName,
            updatedAt: row.updatedAt.toISOString(),
          },
        }));
        break;
      }

      case 'tasks': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db.select().from(tasks).where(eq(tasks.userId, target.userId));
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'task_lists': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db.select().from(taskLists).where(eq(taskLists.userId, target.userId));
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'revision_planner_docs': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(revisionPlannerDocs)
          .where(eq(revisionPlannerDocs.userId, target.userId));
        items = rows.map((row) => ({
          id: row.docId,
          data: {
            ...(row.payload || {}),
            subjectId: row.subjectId || (row.payload?.subjectId as string) || '',
            caLevel: row.caLevel,
            revisionsCount: row.revisionsCount,
            chapters: row.chapters || {},
            logs: row.logs || [],
            updatedAt: row.updatedAt.toISOString(),
          },
        }));
        break;
      }

      case 'focus_sessions': {
        if (!(await canReadPeerMetric(actor, target.userId, 'hours'))) break;
        const rows = await db
          .select()
          .from(focusSessions)
          .where(
            and(
              eq(focusSessions.userId, target.userId),
              eq(focusSessions.subcollection, target.subcollection),
            ),
          );
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'practice_attempts': {
        if (!(await canReadPeerMetric(actor, target.userId, 'accuracy'))) break;
        const rows = await db
          .select()
          .from(practiceAttempts)
          .where(
            and(
              eq(practiceAttempts.userId, target.userId),
              eq(practiceAttempts.subcollection, target.subcollection),
            ),
          );
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'bookmarked_sections': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(bookmarkedSections)
          .where(
            and(
              eq(bookmarkedSections.userId, target.userId),
              eq(bookmarkedSections.subcollection, target.subcollection),
            ),
          );
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'bookmarked_questions': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(bookmarkedQuestions)
          .where(
            and(
              eq(bookmarkedQuestions.userId, target.userId),
              eq(bookmarkedQuestions.subcollection, target.subcollection),
            ),
          );
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'flashcard_ratings': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(flashcardRatings)
          .where(
            and(
              eq(flashcardRatings.userId, target.userId),
              eq(flashcardRatings.subcollection, target.subcollection),
            ),
          );
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'workspace_preferences': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(workspacePreferences)
          .where(eq(workspacePreferences.userId, target.userId));
        items = rows.map((row) => ({
          id: row.scopeKey,
          data: { ...(row.data || {}), updatedAt: row.updatedAt.toISOString() },
        }));
        break;
      }

      case 'peer_connections': {
        if (target.userId !== actor.uid && actor.role !== 'admin') break;
        const rows = await db
          .select()
          .from(peerConnections)
          .where(eq(peerConnections.userId, target.userId));
        items = rows.map((row) => ({
          id: row.peerUserId,
          data: { ...(row.payload || {}), uid: row.peerUserId },
        }));
        break;
      }

      case 'peer_requests': {
        const rows =
          actor.role === 'admin'
            ? await db.select().from(peerRequests).limit(200)
            : await db
                .select()
                .from(peerRequests)
                .where(or(eq(peerRequests.fromUserId, actor.uid), eq(peerRequests.toUserId, actor.uid)))
                .limit(200);
        items = rows.map((row) => ({
          id: row.id,
          data: {
            ...(row.payload || {}),
            id: row.id,
            fromUserId: row.fromUserId,
            toUserId: row.toUserId,
            status: row.status,
          },
        }));
        break;
      }

      case 'study_rooms': {
        const rows = await db
          .select()
          .from(studyRooms)
          .orderBy(desc(studyRooms.createdAt))
          .limit(limitConstraint && limitConstraint > 0 ? Math.min(limitConstraint, 200) : 100);
        items = rows
          .filter((row) => {
            const members = Array.isArray(row.memberIds) ? row.memberIds : [];
            return (
              !row.isPrivate ||
              row.creatorId === actor.uid ||
              members.includes(actor.uid) ||
              actor.role === 'admin'
            );
          })
          .map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      case 'peer_messages': {
        const allowedChat =
          actor.role === 'admin' ||
          target.chatId.includes(actor.uid) ||
          target.chatId.startsWith('circle_') ||
          target.chatId.startsWith('room_');
        if (!allowedChat) break;
        const rows = await db
          .select()
          .from(peerMessages)
          .where(eq(peerMessages.chatId, target.chatId))
          .orderBy(asc(peerMessages.createdAt))
          .limit(limitConstraint && limitConstraint > 0 ? Math.min(limitConstraint, 300) : 200);
        items = rows.map((row) => ({ id: row.id, data: { ...(row.payload || {}), id: row.id } }));
        break;
      }

      default:
        break;
    }

    return applyClientConstraints(items, constraints);
  } catch (error) {
    wrapDbError(`listDocumentsBySegments(${segments.join('/')})`, error);
  }
}

export async function upsertDocumentBySegments(
  actor: VerifiedActor,
  segments: string[],
  payload: Record<string, unknown>,
  merge = false,
): Promise<void> {
  const target = resolveTarget(segments);
  const now = new Date();
  const nowIso = now.toISOString();

  try {
    switch (target.kind) {
      case 'profiles': {
        if (!target.id) return;
        if (target.id !== actor.uid && actor.role !== 'admin') {
          throw new Error('Forbidden');
        }
        const existingRows = await db.select().from(users).where(eq(users.uid, target.id)).limit(1);
        const existing = existingRows[0];
        const existingMeta =
          merge && existing?.metadata && typeof existing.metadata === 'object'
            ? { ...existing.metadata }
            : {};

        const mergedMeta: Record<string, unknown> = { ...existingMeta };
        for (const [k, v] of Object.entries(payload)) {
          if (!KNOWN_PROFILE_FIELDS.has(k) && v !== undefined) {
            mergedMeta[k] = v;
          }
        }

        const updateFields: Partial<typeof users.$inferInsert> = {
          updatedAt: now,
          metadata: mergedMeta,
        };
        if (payload.email !== undefined) updateFields.email = String(payload.email || '');
        if (payload.displayName !== undefined) updateFields.displayName = String(payload.displayName || 'Student');
        if (payload.studentHandle !== undefined) updateFields.studentHandle = String(payload.studentHandle || '');
        if (payload.displayHandle !== undefined) updateFields.displayHandle = String(payload.displayHandle || '');
        if (payload.course !== undefined) updateFields.course = String(payload.course || '');
        if (payload.caLevel !== undefined) updateFields.caLevel = String(payload.caLevel || '');
        if (payload.coursePreference !== undefined) updateFields.coursePreference = String(payload.coursePreference || '');
        if (payload.courseLevelSelected !== undefined) updateFields.courseLevelSelected = Boolean(payload.courseLevelSelected);
        if (payload.examDate !== undefined) updateFields.examDate = String(payload.examDate || '');
        if (payload.dailyGoalMinutes !== undefined) updateFields.dailyGoalMinutes = Number(payload.dailyGoalMinutes) || 240;
        if (payload.emote !== undefined) updateFields.emote = String(payload.emote || '👨‍🎓');
        if (payload.motto !== undefined) updateFields.motto = String(payload.motto || '');
        if (payload.phone !== undefined) updateFields.phone = String(payload.phone || '');
        if (payload.studyStatus !== undefined) updateFields.studyStatus = String(payload.studyStatus || 'Online');
        if (payload.privacyScope === 'public' || payload.privacyScope === 'buddies' || payload.privacyScope === 'private') {
          updateFields.privacyScope = payload.privacyScope;
        }
        if (payload.shareHours !== undefined) updateFields.shareHours = Boolean(payload.shareHours);
        if (payload.shareAccuracy !== undefined) updateFields.shareAccuracy = Boolean(payload.shareAccuracy);
        if (payload.shareStreak !== undefined) updateFields.shareStreak = Boolean(payload.shareStreak);
        if (payload.darkMode !== undefined) updateFields.darkMode = Boolean(payload.darkMode);
        if (payload.hydrationSoundEnabled !== undefined) updateFields.hydrationSoundEnabled = Boolean(payload.hydrationSoundEnabled);
        if (payload.todayFocusMinutes !== undefined) updateFields.todayFocusMinutes = Math.round(Number(payload.todayFocusMinutes) || 0);
        if (payload.totalFocusMinutes !== undefined) updateFields.totalFocusMinutes = Math.round(Number(payload.totalFocusMinutes) || 0);
        if (payload.practiceAccuracy !== undefined) updateFields.practiceAccuracy = String(Number(payload.practiceAccuracy) || 0);
        if (payload.practiceQuestionsCount !== undefined) updateFields.practiceQuestionsCount = Math.round(Number(payload.practiceQuestionsCount) || 0);
        if (payload.studyStreakDays !== undefined) updateFields.studyStreakDays = Math.round(Number(payload.studyStreakDays) || 0);
        if (payload.photoURL !== undefined || payload.photoUrl !== undefined) {
          updateFields.photoUrl = String(payload.photoURL ?? payload.photoUrl ?? '');
        }
        if (payload.lastActiveAt !== undefined) {
          const parsed = new Date(String(payload.lastActiveAt));
          updateFields.lastActiveAt = Number.isNaN(parsed.getTime()) ? now : parsed;
        }

        await db
          .insert(users)
          .values({
            uid: target.id,
            email: updateFields.email ?? existing?.email ?? actor.email,
            displayName: updateFields.displayName ?? existing?.displayName ?? actor.displayName,
            role: existing?.role ?? 'student',
            ...updateFields,
          })
          .onConflictDoUpdate({
            target: users.uid,
            set: updateFields,
          });
        break;
      }

      case 'usernames': {
        if (!target.id) return;
        const normalized = target.id.toLowerCase();
        const ownerUid = actor.role === 'admin' && typeof payload.uid === 'string' ? payload.uid : actor.uid;
        await db
          .insert(usernames)
          .values({
            normalizedHandle: normalized,
            displayHandle: String(payload.displayHandle || normalized),
            userId: ownerUid,
            displayName: String(payload.displayName || actor.displayName || ''),
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: usernames.normalizedHandle,
            set: {
              displayHandle: String(payload.displayHandle || normalized),
              displayName: String(payload.displayName || actor.displayName || ''),
              updatedAt: now,
            },
          });
        break;
      }

      case 'tasks': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedPayload = { ...prev.data, ...mergedPayload };
        }
        const values = {
          userId: target.userId,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || 'final'),
          title: String(mergedPayload.title || ''),
          completed: Boolean(mergedPayload.completed),
          dueDate: String(mergedPayload.dueDate || ''),
          priority: String(mergedPayload.priority || 'Medium'),
          subjectId: String(mergedPayload.subjectId || mergedPayload.subjectCode || ''),
          chapterName: String(mergedPayload.chapterName || ''),
          listId: String(mergedPayload.listId || ''),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(tasks)
          .values(values)
          .onConflictDoUpdate({
            target: [tasks.userId, tasks.id],
            set: values,
          });
        break;
      }

      case 'task_lists': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedPayload = { ...prev.data, ...mergedPayload };
        }
        const values = {
          userId: target.userId,
          id: target.id,
          name: String(mergedPayload.name || mergedPayload.title || ''),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(taskLists)
          .values(values)
          .onConflictDoUpdate({
            target: [taskLists.userId, taskLists.id],
            set: values,
          });
        break;
      }

      case 'revision_planner_docs': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedPayload: Record<string, unknown> = { ...payload };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedPayload = { ...prev.data, ...mergedPayload };
        }
        const values = {
          userId: target.userId,
          docId: target.id,
          caLevel: String(mergedPayload.caLevel || 'final'),
          subjectId: String(mergedPayload.subjectId || ''),
          revisionsCount: Number(mergedPayload.revisionsCount) || 3,
          chapters:
            mergedPayload.chapters && typeof mergedPayload.chapters === 'object'
              ? (mergedPayload.chapters as Record<string, unknown>)
              : {},
          logs: Array.isArray(mergedPayload.logs) ? mergedPayload.logs : [],
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(revisionPlannerDocs)
          .values(values)
          .onConflictDoUpdate({
            target: [revisionPlannerDocs.userId, revisionPlannerDocs.docId],
            set: values,
          });
        break;
      }

      case 'focus_sessions': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedPayload = { ...prev.data, ...mergedPayload };
        }
        const values = {
          userId: target.userId,
          subcollection: target.subcollection,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
          subjectId: String(mergedPayload.subjectId || ''),
          chapterName: String(mergedPayload.chapterName || ''),
          sessionType: String(mergedPayload.sessionType || 'work'),
          durationMinutes: String(Number(mergedPayload.duration) || 0),
          description: String(mergedPayload.description || ''),
          sessionTimestamp: String(mergedPayload.timestamp || nowIso),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(focusSessions)
          .values(values)
          .onConflictDoUpdate({
            target: [focusSessions.userId, focusSessions.subcollection, focusSessions.id],
            set: values,
          });
        break;
      }

      case 'practice_attempts': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedPayload = { ...prev.data, ...mergedPayload };
        }
        const values = {
          userId: target.userId,
          subcollection: target.subcollection,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
          subjectId: String(mergedPayload.subjectId || ''),
          chapterName: String(mergedPayload.chapterName || ''),
          questionId: String(mergedPayload.questionId || ''),
          isCorrect: Boolean(mergedPayload.isCorrect),
          attemptTimestamp: String(mergedPayload.timestamp || nowIso),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(practiceAttempts)
          .values(values)
          .onConflictDoUpdate({
            target: [practiceAttempts.userId, practiceAttempts.subcollection, practiceAttempts.id],
            set: values,
          });
        break;
      }

      case 'bookmarked_sections': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        const mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        const values = {
          userId: target.userId,
          subcollection: target.subcollection,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
          subjectId: String(mergedPayload.subjectId || ''),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(bookmarkedSections)
          .values(values)
          .onConflictDoUpdate({
            target: [bookmarkedSections.userId, bookmarkedSections.subcollection, bookmarkedSections.id],
            set: values,
          });
        break;
      }

      case 'bookmarked_questions': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        const mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        const values = {
          userId: target.userId,
          subcollection: target.subcollection,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
          subjectId: String(mergedPayload.subjectId || ''),
          questionId: String(mergedPayload.questionId || target.id),
          savedAt: String(mergedPayload.savedAt || nowIso),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(bookmarkedQuestions)
          .values(values)
          .onConflictDoUpdate({
            target: [bookmarkedQuestions.userId, bookmarkedQuestions.subcollection, bookmarkedQuestions.id],
            set: values,
          });
        break;
      }

      case 'flashcard_ratings': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        const mergedPayload: Record<string, unknown> = { ...payload, id: target.id };
        const values = {
          userId: target.userId,
          subcollection: target.subcollection,
          id: target.id,
          caLevel: String(mergedPayload.caLevel || inferLevelFromSubcollection(target.subcollection)),
          cardId: String(mergedPayload.cardId || target.id),
          rating: String(mergedPayload.rating || ''),
          payload: mergedPayload,
          updatedAt: now,
        };
        await db
          .insert(flashcardRatings)
          .values(values)
          .onConflictDoUpdate({
            target: [flashcardRatings.userId, flashcardRatings.subcollection, flashcardRatings.id],
            set: values,
          });
        break;
      }

      case 'workspace_preferences': {
        if (!target.id || (target.userId !== actor.uid && actor.role !== 'admin')) return;
        let mergedData: Record<string, unknown> = { ...payload };
        if (merge) {
          const prev = await getDocumentBySegments(actor, segments);
          if (prev.exists && prev.data) mergedData = { ...prev.data, ...mergedData };
        }
        const values = {
          userId: target.userId,
          scopeKey: target.id,
          caLevel: String(mergedData.caLevel || ''),
          data: mergedData,
          updatedAt: now,
        };
        await db
          .insert(workspacePreferences)
          .values(values)
          .onConflictDoUpdate({
            target: [workspacePreferences.userId, workspacePreferences.scopeKey],
            set: values,
          });
        break;
      }

      case 'peer_connections': {
        if (!target.id) return;
        if (target.userId !== actor.uid && target.id !== actor.uid && actor.role !== 'admin') return;
        await db
          .insert(peerConnections)
          .values({
            userId: target.userId,
            peerUserId: target.id,
            payload: { ...payload, uid: target.id },
          })
          .onConflictDoUpdate({
            target: [peerConnections.userId, peerConnections.peerUserId],
            set: { payload: { ...payload, uid: target.id } },
          });
        break;
      }

      case 'peer_requests': {
        if (!target.id) return;
        const fromId = String(payload.fromUserId || actor.uid);
        const toId = String(payload.toUserId || '');
        if (!toId) return;
        if (fromId !== actor.uid && toId !== actor.uid && actor.role !== 'admin') return;
        const status =
          payload.status === 'accepted' || payload.status === 'declined' ? payload.status : 'pending';
        await db
          .insert(peerRequests)
          .values({
            id: target.id,
            fromUserId: fromId,
            toUserId: toId,
            status,
            payload: { ...payload, id: target.id },
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: peerRequests.id,
            set: {
              status,
              payload: { ...payload, id: target.id },
              updatedAt: now,
            },
          });
        break;
      }

      case 'study_rooms': {
        if (!target.id) return;
        const existingRoom = await db
          .select()
          .from(studyRooms)
          .where(eq(studyRooms.id, target.id))
          .limit(1);
        const prevRoom = existingRoom[0];
        const mergedPayload: Record<string, unknown> =
          merge && prevRoom?.payload
            ? { ...prevRoom.payload, ...payload, id: target.id }
            : { ...payload, id: target.id };
        const memberIds = Array.isArray(mergedPayload.memberIds)
          ? mergedPayload.memberIds.map(String)
          : prevRoom?.memberIds ?? [actor.uid];

        await db
          .insert(studyRooms)
          .values({
            id: target.id,
            name: String(mergedPayload.name || prevRoom?.name || 'Study Room'),
            subjectId: String(mergedPayload.subjectId || prevRoom?.subjectId || 'General'),
            topic: String(mergedPayload.topic || prevRoom?.topic || ''),
            isPrivate: Boolean(mergedPayload.isPrivate ?? prevRoom?.isPrivate ?? false),
            inviteCode: String(mergedPayload.inviteCode || prevRoom?.inviteCode || ''),
            creatorId: prevRoom?.creatorId ?? actor.uid,
            creatorName: String(mergedPayload.creatorName || prevRoom?.creatorName || actor.displayName),
            memberIds,
            payload: mergedPayload,
          })
          .onConflictDoUpdate({
            target: studyRooms.id,
            set: {
              name: String(mergedPayload.name || prevRoom?.name || 'Study Room'),
              subjectId: String(mergedPayload.subjectId || prevRoom?.subjectId || 'General'),
              topic: String(mergedPayload.topic || prevRoom?.topic || ''),
              isPrivate: Boolean(mergedPayload.isPrivate ?? prevRoom?.isPrivate ?? false),
              inviteCode: String(mergedPayload.inviteCode || prevRoom?.inviteCode || ''),
              memberIds,
              payload: mergedPayload,
            },
          });
        break;
      }

      case 'peer_messages': {
        if (!target.id) return;
        const mergedPayload: Record<string, unknown> = {
          ...payload,
          id: target.id,
          senderId: String(payload.senderId || actor.uid),
        };
        await db
          .insert(peerMessages)
          .values({
            chatId: target.chatId,
            id: target.id,
            senderId: actor.uid,
            receiverId: String(mergedPayload.receiverId || ''),
            text: String(mergedPayload.text || ''),
            msgType: String(mergedPayload.msgType || 'chat'),
            subjectTag: String(mergedPayload.subjectTag || ''),
            chapterTag: String(mergedPayload.chapterTag || ''),
            isResolved: Boolean(mergedPayload.isResolved),
            payload: mergedPayload,
          })
          .onConflictDoUpdate({
            target: [peerMessages.chatId, peerMessages.id],
            set: {
              text: String(mergedPayload.text || ''),
              isResolved: Boolean(mergedPayload.isResolved),
              payload: mergedPayload,
            },
          });
        break;
      }

      default:
        break;
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') throw error;
    wrapDbError(`upsertDocumentBySegments(${segments.join('/')})`, error);
  }
}

export async function deleteDocumentBySegments(
  actor: VerifiedActor,
  segments: string[],
): Promise<void> {
  const target = resolveTarget(segments);

  try {
    switch (target.kind) {
      case 'profiles':
        if (target.id && (target.id === actor.uid || actor.role === 'admin')) {
          await db.delete(users).where(eq(users.uid, target.id));
        }
        break;
      case 'usernames':
        if (target.id) {
          const cond =
            actor.role === 'admin'
              ? eq(usernames.normalizedHandle, target.id.toLowerCase())
              : and(
                  eq(usernames.normalizedHandle, target.id.toLowerCase()),
                  eq(usernames.userId, actor.uid),
                );
          await db.delete(usernames).where(cond);
        }
        break;
      case 'tasks':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db.delete(tasks).where(and(eq(tasks.userId, target.userId), eq(tasks.id, target.id)));
        }
        break;
      case 'task_lists':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(taskLists)
            .where(and(eq(taskLists.userId, target.userId), eq(taskLists.id, target.id)));
        }
        break;
      case 'revision_planner_docs':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(revisionPlannerDocs)
            .where(
              and(
                eq(revisionPlannerDocs.userId, target.userId),
                eq(revisionPlannerDocs.docId, target.id),
              ),
            );
        }
        break;
      case 'focus_sessions':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(focusSessions)
            .where(
              and(
                eq(focusSessions.userId, target.userId),
                eq(focusSessions.subcollection, target.subcollection),
                eq(focusSessions.id, target.id),
              ),
            );
        }
        break;
      case 'practice_attempts':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(practiceAttempts)
            .where(
              and(
                eq(practiceAttempts.userId, target.userId),
                eq(practiceAttempts.subcollection, target.subcollection),
                eq(practiceAttempts.id, target.id),
              ),
            );
        }
        break;
      case 'bookmarked_sections':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(bookmarkedSections)
            .where(
              and(
                eq(bookmarkedSections.userId, target.userId),
                eq(bookmarkedSections.subcollection, target.subcollection),
                eq(bookmarkedSections.id, target.id),
              ),
            );
        }
        break;
      case 'bookmarked_questions':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(bookmarkedQuestions)
            .where(
              and(
                eq(bookmarkedQuestions.userId, target.userId),
                eq(bookmarkedQuestions.subcollection, target.subcollection),
                eq(bookmarkedQuestions.id, target.id),
              ),
            );
        }
        break;
      case 'flashcard_ratings':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(flashcardRatings)
            .where(
              and(
                eq(flashcardRatings.userId, target.userId),
                eq(flashcardRatings.subcollection, target.subcollection),
                eq(flashcardRatings.id, target.id),
              ),
            );
        }
        break;
      case 'workspace_preferences':
        if (target.id && (target.userId === actor.uid || actor.role === 'admin')) {
          await db
            .delete(workspacePreferences)
            .where(
              and(
                eq(workspacePreferences.userId, target.userId),
                eq(workspacePreferences.scopeKey, target.id),
              ),
            );
        }
        break;
      case 'peer_connections':
        if (target.id && (target.userId === actor.uid || target.id === actor.uid || actor.role === 'admin')) {
          await db
            .delete(peerConnections)
            .where(
              and(
                eq(peerConnections.userId, target.userId),
                eq(peerConnections.peerUserId, target.id),
              ),
            );
        }
        break;
      case 'peer_requests':
        if (target.id) {
          const cond =
            actor.role === 'admin'
              ? eq(peerRequests.id, target.id)
              : and(
                  eq(peerRequests.id, target.id),
                  or(eq(peerRequests.fromUserId, actor.uid), eq(peerRequests.toUserId, actor.uid)),
                );
          await db.delete(peerRequests).where(cond);
        }
        break;
      case 'study_rooms':
        if (target.id) {
          const cond =
            actor.role === 'admin'
              ? eq(studyRooms.id, target.id)
              : and(eq(studyRooms.id, target.id), eq(studyRooms.creatorId, actor.uid));
          await db.delete(studyRooms).where(cond);
        }
        break;
      case 'peer_messages':
        if (target.id) {
          const cond =
            actor.role === 'admin'
              ? and(eq(peerMessages.chatId, target.chatId), eq(peerMessages.id, target.id))
              : and(
                  eq(peerMessages.chatId, target.chatId),
                  eq(peerMessages.id, target.id),
                  eq(peerMessages.senderId, actor.uid),
                );
          await db.delete(peerMessages).where(cond);
        }
        break;
      default:
        break;
    }
  } catch (error) {
    wrapDbError(`deleteDocumentBySegments(${segments.join('/')})`, error);
  }
}

// ============================================================================
// USERNAME REGISTRY HELPERS
// ============================================================================

export async function checkUsernameAvailabilityDb(normalizedHandle: string, currentUid: string) {
  try {
    const rows = await db
      .select({
        normalizedHandle: usernames.normalizedHandle,
        userId: usernames.userId,
      })
      .from(usernames)
      .where(eq(usernames.normalizedHandle, normalizedHandle.toLowerCase()))
      .limit(1);
    const existing = rows[0];
    if (!existing) {
      return { available: true, isCurrentUsers: false };
    }
    if (existing.userId === currentUid) {
      return { available: true, ownerUid: currentUid, isCurrentUsers: true };
    }
    return { available: false, ownerUid: existing.userId, isCurrentUsers: false };
  } catch (error) {
    wrapDbError('checkUsernameAvailabilityDb', error);
  }
}

export async function claimUsernameDb(
  actor: VerifiedActor,
  normalized: string,
  display: string,
  displayName?: string,
) {
  try {
    const existing = await db
      .select({ normalizedHandle: usernames.normalizedHandle, userId: usernames.userId })
      .from(usernames)
      .where(eq(usernames.normalizedHandle, normalized))
      .limit(1);

    if (existing[0] && existing[0].userId !== actor.uid) {
      return {
        success: false,
        normalizedHandle: normalized,
        displayHandle: display,
        error: `@${display} is already taken. Try another handle.`,
      };
    }

    const now = new Date();
    await db
      .delete(usernames)
      .where(and(eq(usernames.userId, actor.uid), ne(usernames.normalizedHandle, normalized)));

    await db
      .insert(usernames)
      .values({
        normalizedHandle: normalized,
        displayHandle: display,
        userId: actor.uid,
        displayName: displayName || actor.displayName || 'Student',
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: usernames.normalizedHandle,
        set: {
          displayHandle: display,
          displayName: displayName || actor.displayName || 'Student',
          updatedAt: now,
        },
      });

    await db
      .update(users)
      .set({
        studentHandle: normalized,
        displayHandle: display,
        updatedAt: now,
      })
      .where(eq(users.uid, actor.uid));

    return {
      success: true,
      normalizedHandle: normalized,
      displayHandle: display,
    };
  } catch (error) {
    wrapDbError('claimUsernameDb', error);
  }
}

export async function releaseUsernameDb(uid: string) {
  try {
    await db.delete(usernames).where(eq(usernames.userId, uid));
  } catch (error) {
    wrapDbError('releaseUsernameDb', error);
  }
}

export async function getOwnUsernameDb(uid: string): Promise<string | null> {
  try {
    const rows = await db
      .select({ displayHandle: usernames.displayHandle })
      .from(usernames)
      .where(eq(usernames.userId, uid))
      .limit(1);
    return rows[0]?.displayHandle ?? null;
  } catch (error) {
    wrapDbError('getOwnUsernameDb', error);
  }
}

export async function listUsernamesDb() {
  try {
    const rows = await db.select().from(usernames).limit(200);
    return rows.map((row) => ({
      normalizedHandle: row.normalizedHandle,
      displayHandle: row.displayHandle,
      uid: row.userId,
      displayName: row.displayName,
      updatedAt: row.updatedAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('listUsernamesDb', error);
  }
}

// ============================================================================
// MISTAKE QUEUE HELPERS
// ============================================================================

export async function fetchMistakeQueueDb(
  uid: string,
  caLevel: string,
): Promise<Record<string, MistakeQueueEntry>> {
  try {
    const rows = await db
      .select()
      .from(mistakeQueue)
      .where(and(eq(mistakeQueue.userId, uid), eq(mistakeQueue.caLevel, caLevel)));
    const out: Record<string, MistakeQueueEntry> = {};
    for (const r of rows) {
      out[r.questionId] = {
        questionId: r.questionId,
        subjectId: r.subjectId,
        chapterName: r.chapterName,
        missedCount: r.missedCount,
        lastMissedAt: r.lastMissedAt.toISOString(),
      };
    }
    return out;
  } catch (error) {
    wrapDbError('fetchMistakeQueueDb', error);
  }
}

export async function syncMistakeQueueDb(
  uid: string,
  caLevel: string,
  bank: Record<string, MistakeQueueEntry>,
): Promise<void> {
  try {
    const entries = Object.values(bank || {});
    for (const entry of entries) {
      const parsedDate = entry.lastMissedAt ? new Date(entry.lastMissedAt) : new Date();
      const lastMissedAt = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
      await db
        .insert(mistakeQueue)
        .values({
          userId: uid,
          caLevel,
          questionId: entry.questionId,
          subjectId: entry.subjectId || '',
          chapterName: entry.chapterName || '',
          missedCount: Math.max(1, Number(entry.missedCount) || 1),
          lastMissedAt,
        })
        .onConflictDoUpdate({
          target: [mistakeQueue.userId, mistakeQueue.caLevel, mistakeQueue.questionId],
          set: {
            subjectId: entry.subjectId || '',
            chapterName: entry.chapterName || '',
            missedCount: Math.max(1, Number(entry.missedCount) || 1),
            lastMissedAt,
          },
        });
    }

    const activeIds = new Set(entries.map((e) => e.questionId));
    const existing = await db
      .select({ questionId: mistakeQueue.questionId })
      .from(mistakeQueue)
      .where(and(eq(mistakeQueue.userId, uid), eq(mistakeQueue.caLevel, caLevel)));
    const toDelete = existing.map((e) => e.questionId).filter((id) => !activeIds.has(id));
    if (toDelete.length > 0) {
      await db
        .delete(mistakeQueue)
        .where(
          and(
            eq(mistakeQueue.userId, uid),
            eq(mistakeQueue.caLevel, caLevel),
            inArray(mistakeQueue.questionId, toDelete),
          ),
        );
    }
  } catch (error) {
    wrapDbError('syncMistakeQueueDb', error);
  }
}

// ============================================================================
// ACCOUNT & ADMIN OPERATIONS
// ============================================================================

export async function deleteAccountDataDb(uid: string): Promise<void> {
  try {
    await db.delete(usernames).where(eq(usernames.userId, uid));
    await db.delete(users).where(eq(users.uid, uid));
  } catch (error) {
    wrapDbError('deleteAccountDataDb', error);
  }
}

export async function listAdminUsersDb(search: string) {
  try {
    const rows = await db
      .select({
        id: users.uid,
        email: users.email,
        display_name: users.displayName,
        student_handle: users.studentHandle,
        display_handle: users.displayHandle,
        role: users.role,
        course: users.course,
        ca_level: users.caLevel,
        course_preference: users.coursePreference,
        study_status: users.studyStatus,
        created_at: users.createdAt,
        last_active_at: users.lastActiveAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(200);

    const q = search.trim().toLowerCase();
    return rows
      .filter((u) => {
        if (!q) return true;
        return (
          u.email.toLowerCase().includes(q) ||
          u.display_name.toLowerCase().includes(q) ||
          u.student_handle.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
        );
      })
      .map((u) => ({
        ...u,
        created_at: u.created_at.toISOString(),
        last_active_at: u.last_active_at.toISOString(),
      }));
  } catch (error) {
    wrapDbError('listAdminUsersDb', error);
  }
}

export async function updateUserRoleDb(
  targetUserId: string,
  nextRole: UserRole,
): Promise<
  | { ok: true; user: { id: string; email: string; display_name: string; student_handle: string; role: string } }
  | { ok: false; status: number; error: string }
> {
  try {
    if (nextRole === 'student') {
      const admins = await db
        .select({ uid: users.uid })
        .from(users)
        .where(eq(users.role, 'admin'));
      if (admins.length <= 1 && admins.some((a) => a.uid === targetUserId)) {
        return {
          ok: false,
          status: 400,
          error: 'Cannot demote the last remaining admin account.',
        };
      }
    }

    const updated = await db
      .update(users)
      .set({ role: nextRole, updatedAt: new Date() })
      .where(eq(users.uid, targetUserId))
      .returning({
        id: users.uid,
        email: users.email,
        display_name: users.displayName,
        student_handle: users.studentHandle,
        role: users.role,
      });

    if (!updated[0]) {
      return { ok: false, status: 404, error: 'User profile not found.' };
    }
    return { ok: true, user: updated[0] };
  } catch (error) {
    wrapDbError('updateUserRoleDb', error);
  }
}

export interface StudyBoardNoteRow {
  id: string;
  content: string;
  shape: string;
  sizePreset: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fontStyle: string;
  zIndex: number;
  subjectId: string | null;
  isPinned: boolean;
  pinnedOrder: number | null;
  createdAt: number;
  updatedAt: number;
}

const VALID_BOARD_SHAPES = new Set(['square', 'rectangle', 'circle', 'speech']);
const VALID_BOARD_SIZES = new Set(['sm', 'md', 'lg']);
const VALID_BOARD_COLORS = new Set(['parchment', 'gold', 'sage', 'sky', 'rose', 'lavender']);
const VALID_BOARD_FONTS = new Set(['kalam', 'caveat', 'patrick']);

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export async function fetchStudyBoardNotesDb(userId: string): Promise<StudyBoardNoteRow[]> {
  try {
    const rows = await db
      .select()
      .from(studyBoardNotes)
      .where(eq(studyBoardNotes.userId, userId))
      .orderBy(asc(studyBoardNotes.zIndex), asc(studyBoardNotes.createdAt));

    return rows.map((row) => ({
      id: row.id,
      content: row.content,
      shape: row.shape,
      sizePreset: row.sizePreset,
      x: row.x,
      y: row.y,
      width: row.width,
      height: row.height,
      color: row.color,
      fontStyle: row.fontStyle || 'kalam',
      zIndex: row.zIndex,
      subjectId: row.subjectId ?? null,
      isPinned: row.isPinned,
      pinnedOrder: row.pinnedOrder ?? null,
      createdAt: row.createdAt.getTime(),
      updatedAt: row.updatedAt.getTime(),
    }));
  } catch (error) {
    wrapDbError('fetchStudyBoardNotesDb', error);
  }
}

export async function syncStudyBoardNotesDb(
  userId: string,
  rawNotes: unknown[],
): Promise<StudyBoardNoteRow[]> {
  try {
    const sanitized: Array<{
      id: string;
      content: string;
      shape: string;
      sizePreset: string;
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
      fontStyle: string;
      zIndex: number;
      subjectId: string | null;
      isPinned: boolean;
      pinnedOrder: number | null;
      createdAt: Date;
      updatedAt: Date;
    }> = [];

    const seenIds = new Set<string>();
    let pinnedCount = 0;

    for (const item of rawNotes.slice(0, 200)) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 120) : '';
      if (!id || seenIds.has(id)) continue;
      seenIds.add(id);

      const shape = typeof obj.shape === 'string' && VALID_BOARD_SHAPES.has(obj.shape) ? obj.shape : 'square';
      const sizePreset =
        typeof obj.sizePreset === 'string' && VALID_BOARD_SIZES.has(obj.sizePreset) ? obj.sizePreset : 'md';
      const color = typeof obj.color === 'string' && VALID_BOARD_COLORS.has(obj.color) ? obj.color : 'parchment';
      const fontStyle =
        typeof obj.fontStyle === 'string' && VALID_BOARD_FONTS.has(obj.fontStyle) ? obj.fontStyle : 'kalam';
      const content = typeof obj.content === 'string' ? obj.content.slice(0, 8000) : '';
      const subjectId =
        typeof obj.subjectId === 'string' && obj.subjectId.trim()
          ? obj.subjectId.trim().slice(0, 64)
          : null;

      let isPinned = Boolean(obj.isPinned);
      let pinnedOrder: number | null = null;
      if (isPinned) {
        if (pinnedCount < 3) {
          pinnedOrder = clampInt(obj.pinnedOrder, 0, 2, pinnedCount);
          pinnedCount += 1;
        } else {
          isPinned = false;
        }
      }

      const createdMs = Number(obj.createdAt);
      const updatedMs = Number(obj.updatedAt);
      const createdAt = Number.isFinite(createdMs) && createdMs > 0 ? new Date(createdMs) : new Date();
      const updatedAt = Number.isFinite(updatedMs) && updatedMs > 0 ? new Date(updatedMs) : new Date();

      sanitized.push({
        id,
        content,
        shape,
        sizePreset,
        x: clampInt(obj.x, 0, 4000, 40),
        y: clampInt(obj.y, 0, 4000, 40),
        width: clampInt(obj.width, 160, 600, 265),
        height: clampInt(obj.height, 140, 560, 265),
        color,
        fontStyle,
        zIndex: clampInt(obj.zIndex, 1, 100000, 1),
        subjectId,
        isPinned,
        pinnedOrder,
        createdAt,
        updatedAt,
      });
    }

    await db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ id: studyBoardNotes.id })
        .from(studyBoardNotes)
        .where(eq(studyBoardNotes.userId, userId));

      const incomingIds = new Set(sanitized.map((n) => n.id));
      const idsToDelete = existingRows
        .map((r) => r.id)
        .filter((existingId) => !incomingIds.has(existingId));

      if (idsToDelete.length > 0) {
        await tx
          .delete(studyBoardNotes)
          .where(and(eq(studyBoardNotes.userId, userId), inArray(studyBoardNotes.id, idsToDelete)));
      }

      for (const note of sanitized) {
        await tx
          .insert(studyBoardNotes)
          .values({
            userId,
            id: note.id,
            content: note.content,
            shape: note.shape,
            sizePreset: note.sizePreset,
            x: note.x,
            y: note.y,
            width: note.width,
            height: note.height,
            color: note.color,
            fontStyle: note.fontStyle,
            zIndex: note.zIndex,
            subjectId: note.subjectId,
            isPinned: note.isPinned,
            pinnedOrder: note.pinnedOrder,
            createdAt: note.createdAt,
            updatedAt: note.updatedAt,
          })
          .onConflictDoUpdate({
            target: [studyBoardNotes.userId, studyBoardNotes.id],
            set: {
              content: note.content,
              shape: note.shape,
              sizePreset: note.sizePreset,
              x: note.x,
              y: note.y,
              width: note.width,
              height: note.height,
              color: note.color,
              fontStyle: note.fontStyle,
              zIndex: note.zIndex,
              subjectId: note.subjectId,
              isPinned: note.isPinned,
              pinnedOrder: note.pinnedOrder,
              updatedAt: note.updatedAt,
            },
          });
      }
    });

    return fetchStudyBoardNotesDb(userId);
  } catch (error) {
    wrapDbError('syncStudyBoardNotesDb', error);
  }
}

