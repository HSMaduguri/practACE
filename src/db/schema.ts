// src/db/schema.ts
import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. Users & Profiles (keyed by Firebase Auth UID)
export const users = pgTable(
  'users',
  {
    uid: text('uid').primaryKey(),
    email: text('email').notNull().default(''),
    displayName: text('display_name').notNull().default('Student'),
    studentHandle: text('student_handle').notNull().default(''),
    displayHandle: text('display_handle').notNull().default(''),
    role: text('role').notNull().default('student'),
    course: text('course').notNull().default(''),
    caLevel: text('ca_level').notNull().default(''),
    coursePreference: text('course_preference').notNull().default(''),
    courseLevelSelected: boolean('course_level_selected').notNull().default(false),
    examDate: text('exam_date').notNull().default(''),
    dailyGoalMinutes: integer('daily_goal_minutes').notNull().default(240),
    emote: text('emote').notNull().default('👨‍🎓'),
    motto: text('motto').notNull().default(''),
    phone: text('phone').notNull().default(''),
    studyStatus: text('study_status').notNull().default('Online'),
    privacyScope: text('privacy_scope').notNull().default('public'),
    shareHours: boolean('share_hours').notNull().default(true),
    shareAccuracy: boolean('share_accuracy').notNull().default(true),
    shareStreak: boolean('share_streak').notNull().default(true),
    darkMode: boolean('dark_mode').notNull().default(true),
    hydrationSoundEnabled: boolean('hydration_sound_enabled').notNull().default(true),
    todayFocusMinutes: integer('today_focus_minutes').notNull().default(0),
    totalFocusMinutes: integer('total_focus_minutes').notNull().default(0),
    practiceAccuracy: numeric('practice_accuracy', { precision: 5, scale: 2 }).notNull().default('0'),
    practiceQuestionsCount: integer('practice_questions_count').notNull().default(0),
    studyStreakDays: integer('study_streak_days').notNull().default(0),
    lastActiveAt: timestamp('last_active_at', { withTimezone: true }).notNull().defaultNow(),
    photoUrl: text('photo_url').notNull().default(''),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_users_role').on(table.role),
    index('idx_users_privacy_scope').on(table.privacyScope),
    index('idx_users_student_handle').on(table.studentHandle),
  ],
);

// 2. Unique Case-Insensitive Username Registry
export const usernames = pgTable(
  'usernames',
  {
    normalizedHandle: text('normalized_handle').primaryKey(),
    displayHandle: text('display_handle').notNull(),
    userId: text('user_id')
      .notNull()
      .unique()
      .references(() => users.uid, { onDelete: 'cascade' }),
    displayName: text('display_name').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_usernames_user_id').on(table.userId)],
);

// 3. Task Lists & Tasks
export const taskLists = pgTable(
  'task_lists',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    name: text('name').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.id] })],
);

export const tasks = pgTable(
  'tasks',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    title: text('title').notNull().default(''),
    completed: boolean('completed').notNull().default(false),
    dueDate: text('due_date').notNull().default(''),
    priority: text('priority').notNull().default('Medium'),
    subjectId: text('subject_id').notNull().default(''),
    chapterName: text('chapter_name').notNull().default(''),
    listId: text('list_id').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.id] }),
    index('idx_tasks_user_level').on(table.userId, table.caLevel),
    index('idx_tasks_user_due').on(table.userId, table.dueDate),
  ],
);

// 4. Revision Planner & Study Logs
export const revisionPlannerDocs = pgTable(
  'revision_planner_docs',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    docId: text('doc_id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    subjectId: text('subject_id').notNull().default(''),
    revisionsCount: integer('revisions_count').notNull().default(3),
    chapters: jsonb('chapters').$type<Record<string, unknown>>().notNull().default({}),
    logs: jsonb('logs').$type<unknown[]>().notNull().default([]),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.docId] }),
    index('idx_revision_docs_user_level').on(table.userId, table.caLevel),
  ],
);

// 5. Focus / Study Desk Sessions
export const focusSessions = pgTable(
  'focus_sessions',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    subcollection: text('subcollection').notNull().default('focusSessions'),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    subjectId: text('subject_id').notNull().default(''),
    chapterName: text('chapter_name').notNull().default(''),
    sessionType: text('session_type').notNull().default('work'),
    durationMinutes: numeric('duration_minutes', { precision: 8, scale: 2 }).notNull().default('0'),
    description: text('description').notNull().default(''),
    sessionTimestamp: text('session_timestamp').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.subcollection, table.id] }),
    index('idx_focus_sessions_user_subcol').on(table.userId, table.subcollection),
  ],
);

// 6. Practice Arena: MCQ Attempts, Mistake Queue, Flashcards & Bookmarks
export const practiceAttempts = pgTable(
  'practice_attempts',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    subcollection: text('subcollection').notNull().default('practiceAttempts'),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    subjectId: text('subject_id').notNull().default(''),
    chapterName: text('chapter_name').notNull().default(''),
    questionId: text('question_id').notNull().default(''),
    isCorrect: boolean('is_correct').notNull().default(false),
    attemptTimestamp: text('attempt_timestamp').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.subcollection, table.id] }),
    index('idx_practice_attempts_user_subcol').on(table.userId, table.subcollection),
  ],
);

export const mistakeQueue = pgTable(
  'mistake_queue',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    caLevel: text('ca_level').notNull().default('final'),
    questionId: text('question_id').notNull(),
    subjectId: text('subject_id').notNull().default(''),
    chapterName: text('chapter_name').notNull().default(''),
    missedCount: integer('missed_count').notNull().default(1),
    lastMissedAt: timestamp('last_missed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.caLevel, table.questionId] }),
    index('idx_mistake_queue_user_level').on(table.userId, table.caLevel),
  ],
);

export const flashcardRatings = pgTable(
  'flashcard_ratings',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    subcollection: text('subcollection').notNull().default('flashcardRatings'),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    cardId: text('card_id').notNull().default(''),
    rating: text('rating').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.subcollection, table.id] })],
);

export const bookmarkedSections = pgTable(
  'bookmarked_sections',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    subcollection: text('subcollection').notNull().default('bookmarkedSections'),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    subjectId: text('subject_id').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.subcollection, table.id] })],
);

export const bookmarkedQuestions = pgTable(
  'bookmarked_questions',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    subcollection: text('subcollection').notNull().default('bookmarkedQuestions'),
    id: text('id').notNull(),
    caLevel: text('ca_level').notNull().default('final'),
    subjectId: text('subject_id').notNull().default(''),
    questionId: text('question_id').notNull().default(''),
    savedAt: text('saved_at').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.subcollection, table.id] })],
);

// 7. Workspace Preferences (Exam dates, targets, clock slots, LMR, milestones)
export const workspacePreferences = pgTable(
  'workspace_preferences',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    scopeKey: text('scope_key').notNull(),
    caLevel: text('ca_level').notNull().default(''),
    data: jsonb('data').$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.scopeKey] })],
);

// 8. Peer Lounge: Connections, Requests, Study Rooms & Messages
export const peerConnections = pgTable(
  'peer_connections',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    peerUserId: text('peer_user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.peerUserId] })],
);

export const peerRequests = pgTable(
  'peer_requests',
  {
    id: text('id').primaryKey(),
    fromUserId: text('from_user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    toUserId: text('to_user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    status: text('status').notNull().default('pending'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_peer_requests_to_user').on(table.toUserId, table.status),
    index('idx_peer_requests_from_user').on(table.fromUserId, table.status),
  ],
);

export const studyRooms = pgTable('study_rooms', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  subjectId: text('subject_id').notNull().default('General'),
  topic: text('topic').notNull().default(''),
  isPrivate: boolean('is_private').notNull().default(false),
  inviteCode: text('invite_code').notNull().default(''),
  creatorId: text('creator_id').references(() => users.uid, { onDelete: 'set null' }),
  creatorName: text('creator_name').notNull().default(''),
  memberIds: jsonb('member_ids').$type<string[]>().notNull().default([]),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const peerMessages = pgTable(
  'peer_messages',
  {
    chatId: text('chat_id').notNull(),
    id: text('id').notNull(),
    senderId: text('sender_id').references(() => users.uid, { onDelete: 'set null' }),
    receiverId: text('receiver_id').notNull().default(''),
    text: text('text').notNull().default(''),
    msgType: text('msg_type').notNull().default('chat'),
    subjectTag: text('subject_tag').notNull().default(''),
    chapterTag: text('chapter_tag').notNull().default(''),
    isResolved: boolean('is_resolved').notNull().default(false),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.chatId, table.id] }),
    index('idx_peer_messages_chat').on(table.chatId, table.createdAt),
  ],
);

// 9. Study Board Sticky Notes (cross-device sync for signed-in students)
export const studyBoardNotes = pgTable(
  'study_board_notes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    content: text('content').notNull().default(''),
    shape: text('shape').notNull().default('square'),
    sizePreset: text('size_preset').notNull().default('md'),
    x: integer('x').notNull().default(40),
    y: integer('y').notNull().default(40),
    width: integer('width').notNull().default(265),
    height: integer('height').notNull().default(265),
    color: text('color').notNull().default('parchment'),
    fontStyle: text('font_style').notNull().default('kalam'),
    zIndex: integer('z_index').notNull().default(1),
    subjectId: text('subject_id'),
    isPinned: boolean('is_pinned').notNull().default(false),
    pinnedOrder: integer('pinned_order'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.id] }),
    index('idx_study_board_notes_user').on(table.userId),
  ],
);

// Drizzle Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  username: one(usernames, {
    fields: [users.uid],
    references: [usernames.userId],
  }),
  tasks: many(tasks),
  taskLists: many(taskLists),
  revisionPlannerDocs: many(revisionPlannerDocs),
  focusSessions: many(focusSessions),
  practiceAttempts: many(practiceAttempts),
  mistakeQueue: many(mistakeQueue),
  flashcardRatings: many(flashcardRatings),
  bookmarkedSections: many(bookmarkedSections),
  bookmarkedQuestions: many(bookmarkedQuestions),
  workspacePreferences: many(workspacePreferences),
  peerConnections: many(peerConnections),
  studyBoardNotes: many(studyBoardNotes),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.uid],
  }),
}));

export const focusSessionsRelations = relations(focusSessions, ({ one }) => ({
  user: one(users, {
    fields: [focusSessions.userId],
    references: [users.uid],
  }),
}));

export const practiceAttemptsRelations = relations(practiceAttempts, ({ one }) => ({
  user: one(users, {
    fields: [practiceAttempts.userId],
    references: [users.uid],
  }),
}));
