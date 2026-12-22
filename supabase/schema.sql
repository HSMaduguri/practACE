-- ============================================================================
-- practACE — External Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- ============================================================================
-- Run this idempotent script once in your Supabase Dashboard -> SQL Editor.
-- It creates all relational workspace tables, indexes, auth triggers,
-- role-based access controls (student / admin), and privacy-aware RLS policies.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES & ROLE-BASED ACCESS CONTROL (RBAC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT DEFAULT '',
  display_name TEXT DEFAULT 'Student',
  student_handle TEXT DEFAULT '',
  display_handle TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  course TEXT DEFAULT '',
  ca_level TEXT DEFAULT '',
  course_preference TEXT DEFAULT '',
  course_level_selected BOOLEAN NOT NULL DEFAULT FALSE,
  exam_date TEXT DEFAULT '',
  daily_goal_minutes INTEGER NOT NULL DEFAULT 240,
  emote TEXT DEFAULT '👨‍🎓',
  motto TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  study_status TEXT DEFAULT 'Online',
  privacy_scope TEXT NOT NULL DEFAULT 'public' CHECK (privacy_scope IN ('public', 'buddies', 'private')),
  share_hours BOOLEAN NOT NULL DEFAULT TRUE,
  share_accuracy BOOLEAN NOT NULL DEFAULT TRUE,
  share_streak BOOLEAN NOT NULL DEFAULT TRUE,
  dark_mode BOOLEAN NOT NULL DEFAULT TRUE,
  hydration_sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  today_focus_minutes INTEGER NOT NULL DEFAULT 0,
  total_focus_minutes INTEGER NOT NULL DEFAULT 0,
  practice_accuracy NUMERIC(5,2) NOT NULL DEFAULT 0,
  practice_questions_count INTEGER NOT NULL DEFAULT 0,
  study_streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  photo_url TEXT DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upgrade pre-existing public.profiles tables cleanly without dropping existing rows or columns
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT 'Student';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS photo_url TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS student_handle TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS display_handle TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS course TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ca_level TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS course_preference TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS course_level_selected BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exam_date TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS daily_goal_minutes INTEGER NOT NULL DEFAULT 240;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS emote TEXT DEFAULT '👨‍🎓';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS motto TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS study_status TEXT DEFAULT 'Online';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS privacy_scope TEXT NOT NULL DEFAULT 'public';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS share_hours BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS share_accuracy BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS share_streak BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS dark_mode BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hydration_sound_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS today_focus_minutes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_focus_minutes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS practice_accuracy NUMERIC(5,2) NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS practice_questions_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS study_streak_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$
BEGIN
  UPDATE public.profiles SET role = 'student' WHERE role IS NULL OR role NOT IN ('student', 'admin');
  UPDATE public.profiles SET privacy_scope = 'public' WHERE privacy_scope IS NULL OR privacy_scope NOT IN ('public', 'buddies', 'private');

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass AND conname = 'profiles_role_check'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('student', 'admin'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass AND conname = 'profiles_privacy_scope_check'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_privacy_scope_check CHECK (privacy_scope IN ('public', 'buddies', 'private'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_student_handle ON public.profiles (LOWER(student_handle));
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_privacy_scope ON public.profiles (privacy_scope);

-- Helper function to check whether the current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Prevent students from self-promoting to admin via direct browser API updates
CREATE OR REPLACE FUNCTION public.guard_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role'
       AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Insufficient privileges to change account role.';
    END IF;
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role_change ON public.profiles;
CREATE TRIGGER trg_guard_profile_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_role_change();

-- Auto-create profile row whenever a new user signs up via Google or Email/Password
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  default_name TEXT;
BEGIN
  default_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'Student'
  );

  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (NEW.id, COALESCE(NEW.email, ''), default_name, 'student')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. UNIQUE CASE-INSENSITIVE USERNAME REGISTRY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.usernames (
  normalized_handle TEXT PRIMARY KEY,
  display_handle TEXT NOT NULL,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usernames_user_id ON public.usernames (user_id);

-- ----------------------------------------------------------------------------
-- 3. TASKS & GOAL LISTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.task_lists (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  name TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);

CREATE TABLE IF NOT EXISTS public.tasks (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  title TEXT DEFAULT '',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  due_date TEXT DEFAULT '',
  priority TEXT DEFAULT 'Medium',
  subject_id TEXT DEFAULT '',
  chapter_name TEXT DEFAULT '',
  list_id TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_level ON public.tasks (user_id, ca_level);
CREATE INDEX IF NOT EXISTS idx_tasks_user_due ON public.tasks (user_id, due_date);

-- ----------------------------------------------------------------------------
-- 4. REVISION PLANNER & STUDY LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.revision_planner_docs (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doc_id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  subject_id TEXT DEFAULT '',
  revisions_count INTEGER NOT NULL DEFAULT 3,
  chapters JSONB NOT NULL DEFAULT '{}'::jsonb,
  logs JSONB NOT NULL DEFAULT '[]'::jsonb,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, doc_id)
);

CREATE INDEX IF NOT EXISTS idx_revision_docs_user_level ON public.revision_planner_docs (user_id, ca_level);

-- ----------------------------------------------------------------------------
-- 5. FOCUS / GRIND CLOCK SESSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.focus_sessions (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subcollection TEXT NOT NULL DEFAULT 'focusSessions',
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  subject_id TEXT DEFAULT '',
  chapter_name TEXT DEFAULT '',
  session_type TEXT DEFAULT 'work',
  duration_minutes NUMERIC(8,2) NOT NULL DEFAULT 0,
  description TEXT DEFAULT '',
  session_timestamp TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subcollection, id)
);

CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_subcol ON public.focus_sessions (user_id, subcollection);

-- ----------------------------------------------------------------------------
-- 6. PRACTICE ARENA: MCQ ATTEMPTS, MISTAKE QUEUE, FLASHCARDS & BOOKMARKS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.practice_attempts (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subcollection TEXT NOT NULL DEFAULT 'practiceAttempts',
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  subject_id TEXT DEFAULT '',
  chapter_name TEXT DEFAULT '',
  question_id TEXT DEFAULT '',
  is_correct BOOLEAN DEFAULT FALSE,
  attempt_timestamp TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subcollection, id)
);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_subcol ON public.practice_attempts (user_id, subcollection);

CREATE TABLE IF NOT EXISTS public.mistake_queue (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ca_level TEXT NOT NULL DEFAULT 'final',
  question_id TEXT NOT NULL,
  subject_id TEXT NOT NULL DEFAULT '',
  chapter_name TEXT NOT NULL DEFAULT '',
  missed_count INTEGER NOT NULL DEFAULT 1,
  last_missed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, ca_level, question_id)
);

CREATE INDEX IF NOT EXISTS idx_mistake_queue_user_level ON public.mistake_queue (user_id, ca_level);

CREATE TABLE IF NOT EXISTS public.flashcard_ratings (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subcollection TEXT NOT NULL DEFAULT 'flashcardRatings',
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  card_id TEXT DEFAULT '',
  rating TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subcollection, id)
);

CREATE TABLE IF NOT EXISTS public.bookmarked_sections (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subcollection TEXT NOT NULL DEFAULT 'bookmarkedSections',
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  subject_id TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subcollection, id)
);

CREATE TABLE IF NOT EXISTS public.bookmarked_questions (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subcollection TEXT NOT NULL DEFAULT 'bookmarkedQuestions',
  id TEXT NOT NULL,
  ca_level TEXT NOT NULL DEFAULT 'final',
  subject_id TEXT DEFAULT '',
  question_id TEXT DEFAULT '',
  saved_at TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subcollection, id)
);

-- ----------------------------------------------------------------------------
-- 7. WORKSPACE PREFERENCES (EXAM DATES, TARGETS, CLOCK SLOTS, LMR, MILESTONES)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workspace_preferences (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scope_key TEXT NOT NULL,
  ca_level TEXT DEFAULT '',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, scope_key)
);

-- ----------------------------------------------------------------------------
-- 8. PEER LOUNGE: CONNECTIONS, REQUESTS, STUDY ROOMS & MESSAGES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.peer_connections (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  peer_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, peer_user_id)
);

CREATE TABLE IF NOT EXISTS public.peer_requests (
  id TEXT PRIMARY KEY,
  from_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_peer_requests_to_user ON public.peer_requests (to_user_id, status);
CREATE INDEX IF NOT EXISTS idx_peer_requests_from_user ON public.peer_requests (from_user_id, status);

CREATE TABLE IF NOT EXISTS public.study_rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject_id TEXT DEFAULT 'General',
  topic TEXT DEFAULT '',
  is_private BOOLEAN NOT NULL DEFAULT FALSE,
  invite_code TEXT DEFAULT '',
  creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  creator_name TEXT DEFAULT '',
  member_ids TEXT[] NOT NULL DEFAULT '{}',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.peer_messages (
  chat_id TEXT NOT NULL,
  id TEXT NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  receiver_id TEXT DEFAULT '',
  text TEXT DEFAULT '',
  msg_type TEXT DEFAULT 'chat',
  subject_tag TEXT DEFAULT '',
  chapter_tag TEXT DEFAULT '',
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (chat_id, id)
);

CREATE INDEX IF NOT EXISTS idx_peer_messages_chat ON public.peer_messages (chat_id, created_at);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usernames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revision_planner_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mistake_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarked_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarked_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_messages ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_public_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_public_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    auth.uid() = id
    OR public.is_admin()
    OR privacy_scope = 'public'
    OR (
      privacy_scope = 'buddies'
      AND EXISTS (
        SELECT 1 FROM public.peer_connections pc
        WHERE pc.user_id = auth.uid() AND pc.peer_user_id = public.profiles.id
      )
    )
  );

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'student');

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_delete_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_delete_own_or_admin"
  ON public.profiles FOR DELETE TO authenticated
  USING (auth.uid() = id OR public.is_admin());

-- USERNAMES
DROP POLICY IF EXISTS "usernames_select_authenticated" ON public.usernames;
CREATE POLICY "usernames_select_authenticated"
  ON public.usernames FOR SELECT TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "usernames_insert_own" ON public.usernames;
CREATE POLICY "usernames_insert_own"
  ON public.usernames FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "usernames_update_own_or_admin" ON public.usernames;
CREATE POLICY "usernames_update_own_or_admin"
  ON public.usernames FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "usernames_delete_own_or_admin" ON public.usernames;
CREATE POLICY "usernames_delete_own_or_admin"
  ON public.usernames FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- PRIVATE OWN-ROW TABLES (task_lists, tasks, revision_planner_docs, mistake_queue, flashcard_ratings, bookmarked_sections, bookmarked_questions, workspace_preferences)
DROP POLICY IF EXISTS "task_lists_own_all" ON public.task_lists;
CREATE POLICY "task_lists_own_all"
  ON public.task_lists FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "tasks_own_all" ON public.tasks;
CREATE POLICY "tasks_own_all"
  ON public.tasks FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "revision_docs_own_all" ON public.revision_planner_docs;
CREATE POLICY "revision_docs_own_all"
  ON public.revision_planner_docs FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "mistake_queue_own_all" ON public.mistake_queue;
CREATE POLICY "mistake_queue_own_all"
  ON public.mistake_queue FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "flashcard_ratings_own_all" ON public.flashcard_ratings;
CREATE POLICY "flashcard_ratings_own_all"
  ON public.flashcard_ratings FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "bookmarked_sections_own_all" ON public.bookmarked_sections;
CREATE POLICY "bookmarked_sections_own_all"
  ON public.bookmarked_sections FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "bookmarked_questions_own_all" ON public.bookmarked_questions;
CREATE POLICY "bookmarked_questions_own_all"
  ON public.bookmarked_questions FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "workspace_preferences_own_all" ON public.workspace_preferences;
CREATE POLICY "workspace_preferences_own_all"
  ON public.workspace_preferences FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- FOCUS SESSIONS & PRACTICE ATTEMPTS (Own full access + Peer privacy-gated read)
DROP POLICY IF EXISTS "focus_sessions_select_policy" ON public.focus_sessions;
CREATE POLICY "focus_sessions_select_policy"
  ON public.focus_sessions FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = public.focus_sessions.user_id
        AND p.share_hours = TRUE
        AND (
          p.privacy_scope = 'public'
          OR (
            p.privacy_scope = 'buddies'
            AND EXISTS (
              SELECT 1 FROM public.peer_connections pc
              WHERE pc.user_id = auth.uid() AND pc.peer_user_id = p.id
            )
          )
        )
    )
  );

DROP POLICY IF EXISTS "focus_sessions_write_own" ON public.focus_sessions;
CREATE POLICY "focus_sessions_write_own"
  ON public.focus_sessions FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "practice_attempts_select_policy" ON public.practice_attempts;
CREATE POLICY "practice_attempts_select_policy"
  ON public.practice_attempts FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = public.practice_attempts.user_id
        AND p.share_accuracy = TRUE
        AND (
          p.privacy_scope = 'public'
          OR (
            p.privacy_scope = 'buddies'
            AND EXISTS (
              SELECT 1 FROM public.peer_connections pc
              WHERE pc.user_id = auth.uid() AND pc.peer_user_id = p.id
            )
          )
        )
    )
  );

DROP POLICY IF EXISTS "practice_attempts_write_own" ON public.practice_attempts;
CREATE POLICY "practice_attempts_write_own"
  ON public.practice_attempts FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- PEER CONNECTIONS (Both connected users can read/insert/delete reciprocal links)
DROP POLICY IF EXISTS "peer_connections_participants" ON public.peer_connections;
CREATE POLICY "peer_connections_participants"
  ON public.peer_connections FOR ALL TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = peer_user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR auth.uid() = peer_user_id OR public.is_admin());

-- PEER REQUESTS
DROP POLICY IF EXISTS "peer_requests_participants" ON public.peer_requests;
CREATE POLICY "peer_requests_participants"
  ON public.peer_requests FOR ALL TO authenticated
  USING (auth.uid() = from_user_id OR auth.uid() = to_user_id OR public.is_admin())
  WITH CHECK (auth.uid() = from_user_id OR auth.uid() = to_user_id OR public.is_admin());

-- STUDY ROOMS
DROP POLICY IF EXISTS "study_rooms_select" ON public.study_rooms;
CREATE POLICY "study_rooms_select"
  ON public.study_rooms FOR SELECT TO authenticated
  USING (
    is_private = FALSE
    OR creator_id = auth.uid()
    OR auth.uid()::text = ANY(member_ids)
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "study_rooms_insert" ON public.study_rooms;
CREATE POLICY "study_rooms_insert"
  ON public.study_rooms FOR INSERT TO authenticated
  WITH CHECK (creator_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "study_rooms_update" ON public.study_rooms;
CREATE POLICY "study_rooms_update"
  ON public.study_rooms FOR UPDATE TO authenticated
  USING (creator_id = auth.uid() OR auth.uid()::text = ANY(member_ids) OR public.is_admin())
  WITH CHECK (creator_id = auth.uid() OR auth.uid()::text = ANY(member_ids) OR public.is_admin());

DROP POLICY IF EXISTS "study_rooms_delete" ON public.study_rooms;
CREATE POLICY "study_rooms_delete"
  ON public.study_rooms FOR DELETE TO authenticated
  USING (creator_id = auth.uid() OR public.is_admin());

-- PEER MESSAGES
DROP POLICY IF EXISTS "peer_messages_select" ON public.peer_messages;
CREATE POLICY "peer_messages_select"
  ON public.peer_messages FOR SELECT TO authenticated
  USING (
    sender_id = auth.uid()
    OR receiver_id = auth.uid()::text
    OR chat_id LIKE '%' || auth.uid()::text || '%'
    OR chat_id LIKE 'circle_%'
    OR chat_id LIKE 'room_%'
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "peer_messages_insert" ON public.peer_messages;
CREATE POLICY "peer_messages_insert"
  ON public.peer_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "peer_messages_update" ON public.peer_messages;
CREATE POLICY "peer_messages_update"
  ON public.peer_messages FOR UPDATE TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid()::text OR public.is_admin())
  WITH CHECK (sender_id = auth.uid() OR receiver_id = auth.uid()::text OR public.is_admin());

DROP POLICY IF EXISTS "peer_messages_delete" ON public.peer_messages;
CREATE POLICY "peer_messages_delete"
  ON public.peer_messages FOR DELETE TO authenticated
  USING (sender_id = auth.uid() OR public.is_admin());

-- Backfill profile rows for any existing auth.users entries missing a profile
INSERT INTO public.profiles (id, email, display_name, role)
SELECT
  u.id,
  COALESCE(u.email, ''),
  COALESCE(
    NULLIF(TRIM(u.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(u.raw_user_meta_data->>'name'), ''),
    NULLIF(SPLIT_PART(COALESCE(u.email, ''), '@', 1), ''),
    'Student'
  ),
  'student'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- Refresh PostgREST schema cache immediately so API requests see all new tables & columns
NOTIFY pgrst, 'reload schema';
