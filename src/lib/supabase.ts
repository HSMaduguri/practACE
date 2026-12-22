/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, type SupabaseClient, type User as SupabaseAuthUser, type Session } from '@supabase/supabase-js';

export type UserRole = 'student' | 'admin';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  role: UserRole;
  isGuest?: boolean;
}

export type User = AppUser;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface SupabaseErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    role: UserRole | undefined;
  };
}

const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
let resolvedSupabaseUrl = (viteEnv.VITE_SUPABASE_URL || '').trim();
let resolvedSupabaseAnonKey = (viteEnv.VITE_SUPABASE_ANON_KEY || '').trim();

export let isSupabaseConfigured = Boolean(resolvedSupabaseUrl && resolvedSupabaseAnonKey);

function createBrowserSupabaseClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
}

export let supabase: SupabaseClient | null = isSupabaseConfigured
  ? createBrowserSupabaseClient(resolvedSupabaseUrl, resolvedSupabaseAnonKey)
  : null;

export let db = supabase;
export const googleProvider = { provider: 'google' as const };

// ============================================================================
// AUTH STATE MANAGER
// ============================================================================

type AuthListener = (user: AppUser | null) => void;

const authListeners = new Set<AuthListener>();
let authInitialized = false;
let currentSession: Session | null = null;
const roleCache = new Map<string, UserRole>();

function mapSupabaseUser(sbUser: SupabaseAuthUser | null, role: UserRole = 'student'): AppUser | null {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  const fallbackName = sbUser.email ? sbUser.email.split('@')[0] : 'Student';
  return {
    uid: sbUser.id,
    email: sbUser.email ?? null,
    displayName: (meta.full_name || meta.name || meta.display_name || fallbackName) as string,
    photoURL: (meta.avatar_url || meta.picture || null) as string | null,
    emailVerified: Boolean(sbUser.email_confirmed_at || sbUser.confirmed_at || true),
    isAnonymous: false,
    role,
    isGuest: false,
  };
}

export const auth: {
  currentUser: AppUser | null;
  onAuthStateChanged: (callback: AuthListener) => () => void;
} = {
  currentUser: null,
  onAuthStateChanged: (callback: AuthListener) => onAuthStateChanged(auth, callback),
};

function notifyAuthListeners() {
  const snapshot = auth.currentUser;
  authListeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch (err) {
      console.error('Auth listener error:', err);
    }
  });
}

async function resolveUserRole(sbUser: SupabaseAuthUser, accessToken?: string): Promise<UserRole> {
  const uid = sbUser.id;
  // 1. Try server-verified role endpoint (also bootstraps SUPABASE_INITIAL_ADMIN_EMAIL)
  if (accessToken) {
    try {
      const res = await fetch('/api/auth/me-role', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        const resolved: UserRole = data?.role === 'admin' ? 'admin' : 'student';
        roleCache.set(uid, resolved);
        return resolved;
      }
    } catch {
      // Fallback to direct RLS profile lookup below
    }
  }

  // 2. Fallback: direct RLS lookup on public.profiles
  if (supabase) {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', uid)
        .maybeSingle();
      if (data?.role === 'admin' || data?.role === 'student') {
        roleCache.set(uid, data.role);
        return data.role;
      }
    } catch {
      // ignore if schema not yet applied
    }
  }

  return roleCache.get(uid) || 'student';
}

async function applySession(session: Session | null) {
  currentSession = session;
  if (!session?.user) {
    auth.currentUser = null;
    authInitialized = true;
    notifyAuthListeners();
    return;
  }

  const cachedRole = roleCache.get(session.user.id) || 'student';
  auth.currentUser = mapSupabaseUser(session.user, cachedRole);
  authInitialized = true;
  notifyAuthListeners();

  // Resolve authoritative role asynchronously and notify if upgraded
  const verifiedRole = await resolveUserRole(session.user, session.access_token);
  if (auth.currentUser && auth.currentUser.uid === session.user.id && auth.currentUser.role !== verifiedRole) {
    auth.currentUser = { ...auth.currentUser, role: verifiedRole };
    notifyAuthListeners();
  }
}

async function initAuthOnce() {
  // If static Vite env vars were not baked in at build time, bootstrap public URL/anonKey from runtime server config
  if (!supabase && typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/supabase/config');
      if (res.ok) {
        const cfg = await res.json();
        if (cfg?.configured && cfg?.url && cfg?.anonKey) {
          resolvedSupabaseUrl = String(cfg.url).trim();
          resolvedSupabaseAnonKey = String(cfg.anonKey).trim();
          isSupabaseConfigured = true;
          supabase = createBrowserSupabaseClient(resolvedSupabaseUrl, resolvedSupabaseAnonKey);
          db = supabase;
        }
      }
    } catch {
      // Stay cleanly in offline guest mode
    }
  }

  if (!supabase) {
    auth.currentUser = null;
    authInitialized = true;
    notifyAuthListeners();
    return;
  }

  try {
    const { data } = await supabase.auth.getSession();
    await applySession(data.session ?? null);
  } catch (err) {
    console.warn('Supabase session initialization warning:', err);
    auth.currentUser = null;
    authInitialized = true;
    notifyAuthListeners();
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    void applySession(session ?? null);
  });
}

void initAuthOnce();

export function onAuthStateChanged(
  _authInstance: typeof auth,
  callback: AuthListener
): () => void {
  authListeners.add(callback);
  if (authInitialized) {
    queueMicrotask(() => {
      if (authListeners.has(callback)) {
        callback(auth.currentUser);
      }
    });
  }
  return () => {
    authListeners.delete(callback);
  };
}

export async function getSupabaseAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  if (currentSession?.access_token) return currentSession.access_token;
  try {
    const { data } = await supabase.auth.getSession();
    currentSession = data.session ?? null;
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export async function refreshCurrentUserRole(): Promise<UserRole> {
  if (!supabase || !currentSession?.user) return 'student';
  const role = await resolveUserRole(currentSession.user, currentSession.access_token);
  if (auth.currentUser && auth.currentUser.uid === currentSession.user.id) {
    auth.currentUser = { ...auth.currentUser, role };
    notifyAuthListeners();
  }
  return role;
}

// ============================================================================
// AUTH ACTIONS (GOOGLE OAUTH POPUP, EMAIL/PASSWORD, SIGN OUT, DELETE ACCOUNT)
// ============================================================================

export async function signInWithPopup(
  _authInstance: typeof auth,
  _provider: typeof googleProvider
): Promise<{ user: AppUser }> {
  if (!supabase || !isSupabaseConfigured) {
    const err: any = new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings → Secrets, or continue in Guest mode.'
    );
    err.code = 'auth/not-configured';
    throw err;
  }

  const redirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error || !data?.url) {
    const err: any = new Error(error?.message || 'Failed to initialize Google sign-in.');
    err.code = 'auth/oauth-init-failed';
    throw err;
  }

  const popupWidth = 500;
  const popupHeight = 640;
  const left = Math.max(0, Math.round((window.screen.width - popupWidth) / 2));
  const top = Math.max(0, Math.round((window.screen.height - popupHeight) / 2));

  const popup = window.open(
    data.url,
    'practace_google_oauth',
    `width=${popupWidth},height=${popupHeight},left=${left},top=${top},noopener=no,noreferrer=no`
  );

  if (!popup) {
    const err: any = new Error('Popup blocked by browser. Please allow popups for this site and try again.');
    err.code = 'auth/popup-blocked';
    throw err;
  }

  const callbackPayload = await new Promise<{ url: string; hash: string; search: string }>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(pollTimer);
      window.clearTimeout(timeoutTimer);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== 'practace_supabase_oauth_callback') return;
      settled = true;
      cleanup();
      resolve({
        url: String(event.data.url || ''),
        hash: String(event.data.hash || ''),
        search: String(event.data.search || ''),
      });
    };

    const pollTimer = window.setInterval(() => {
      if (!settled && popup.closed) {
        settled = true;
        cleanup();
        const err: any = new Error('Google sign-in popup was closed before completing.');
        err.code = 'auth/popup-closed-by-user';
        reject(err);
      }
    }, 400);

    const timeoutTimer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        try {
          popup.close();
        } catch {}
        const err: any = new Error('Google sign-in timed out. Please try again.');
        err.code = 'auth/timeout';
        reject(err);
      }
    }, 180000);

    window.addEventListener('message', onMessage);
  });

  const parsedUrl = new URL(callbackPayload.url || window.location.origin);
  const code = parsedUrl.searchParams.get('code');
  const oauthError = parsedUrl.searchParams.get('error_description') || parsedUrl.searchParams.get('error');
  if (oauthError) {
    throw new Error(oauthError);
  }

  let session: Session | null = null;
  if (code) {
    const { data: exch, error: exchErr } = await supabase.auth.exchangeCodeForSession(code);
    if (exchErr) throw new Error(exchErr.message || 'Failed to complete Google sign-in.');
    session = exch.session;
  } else if (callbackPayload.hash) {
    const hashParams = new URLSearchParams(callbackPayload.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const hashErr = hashParams.get('error_description') || hashParams.get('error');
    if (hashErr) throw new Error(hashErr);
    if (accessToken && refreshToken) {
      const { data: setRes, error: setErr } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (setErr) throw new Error(setErr.message || 'Failed to establish Google session.');
      session = setRes.session;
    }
  }

  if (!session) {
    const { data: fallbackSession } = await supabase.auth.getSession();
    session = fallbackSession.session;
  }

  if (!session?.user) {
    throw new Error('Google sign-in did not return an active session. Verify your Supabase Redirect URLs include /auth/callback.');
  }

  await applySession(session);
  const resolvedRole = await resolveUserRole(session.user, session.access_token);
  const mappedUser = mapSupabaseUser(session.user, resolvedRole)!;
  auth.currentUser = mappedUser;
  notifyAuthListeners();
  return { user: mappedUser };
}

export async function createUserWithEmailAndPassword(
  _authInstance: typeof auth,
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: AppUser; requiresEmailConfirmation?: boolean }> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings → Secrets, or continue in Guest mode.'
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
      data: displayName ? { full_name: displayName.trim() } : undefined,
    },
  });

  if (error) {
    const err: any = new Error(error.message || 'Failed to create account.');
    err.code = error.message?.toLowerCase().includes('already') ? 'auth/email-already-in-use' : 'auth/signup-failed';
    throw err;
  }

  if (!data.user) {
    throw new Error('Account creation did not return a user record.');
  }

  if (data.session) {
    await applySession(data.session);
    const resolvedRole = await resolveUserRole(data.user, data.session.access_token);
    const mapped = mapSupabaseUser(data.user, resolvedRole)!;
    auth.currentUser = mapped;
    notifyAuthListeners();
    return { user: mapped, requiresEmailConfirmation: false };
  }

  // Email confirmation enabled in Supabase project
  const mapped = mapSupabaseUser(data.user, 'student')!;
  return { user: mapped, requiresEmailConfirmation: true };
}

export async function signInWithEmailAndPassword(
  _authInstance: typeof auth,
  email: string,
  password: string
): Promise<{ user: AppUser }> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings → Secrets, or continue in Guest mode.'
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.session || !data.user) {
    const err: any = new Error(error?.message || 'Invalid email or password.');
    err.code = 'auth/invalid-credential';
    throw err;
  }

  await applySession(data.session);
  const resolvedRole = await resolveUserRole(data.user, data.session.access_token);
  const mapped = mapSupabaseUser(data.user, resolvedRole)!;
  auth.currentUser = mapped;
  notifyAuthListeners();
  return { user: mapped };
}

export async function updateSupabasePassword(newPassword: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(error.message || 'Failed to update password.');
  }
}

export async function sendSupabasePasswordReset(email: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/profile`,
  });
  if (error) {
    throw new Error(error.message || 'Failed to send password reset email.');
  }
}

export async function signOut(_authInstance?: typeof auth): Promise<void> {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase signOut warning:', err);
    }
  }
  currentSession = null;
  auth.currentUser = null;
  notifyAuthListeners();
}

export async function deleteUser(_user: AppUser | null): Promise<void> {
  const token = await getSupabaseAccessToken();
  if (!token) {
    throw new Error('No active authenticated session found.');
  }
  const res = await fetch('/api/auth/delete-account', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to delete account on server.');
  }
  await signOut(auth);
}

// ============================================================================
// ERROR HANDLING HELPER
// ============================================================================

export function handleSupabaseError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: SupabaseErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      role: auth.currentUser?.role,
    },
    operationType,
    path,
  };
  console.warn('Supabase Data Error:', JSON.stringify(errInfo));
  return errInfo;
}

// Legacy alias kept so existing imports compile cleanly during and after migration
export const handleFirestoreError = handleSupabaseError;

// ============================================================================
// GLOBAL USERNAME REGISTRY & GUEST IDENTITY HELPERS (POSTGRESQL BACKED)
// ============================================================================

export interface UsernameRegistryItem {
  normalizedHandle: string;
  displayHandle: string;
  uid: string;
  displayName?: string;
  updatedAt?: string;
}

export const GUEST_USERNAME_STORAGE_KEY = 'practca_guest_username';

const RESERVED_HANDLES = new Set([
  'admin',
  'administrator',
  'support',
  'system',
  'practace',
  'practca',
  'icai',
  'official',
  'moderator',
  'root',
  'null',
  'undefined',
  'guest',
]);

export function normalizeUsername(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .toLowerCase();
}

export function cleanDisplayUsername(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

export function validateUsernameFormat(raw: string): {
  valid: boolean;
  normalized: string;
  display: string;
  reason?: string;
  error?: string;
} {
  const display = cleanDisplayUsername(raw);
  const normalized = display.toLowerCase();
  const fail = (msg: string) => ({ valid: false, normalized, display, reason: msg, error: msg });
  if (!display) {
    return fail('Username cannot be empty.');
  }
  if (display.length < 3) {
    return fail('Username must be at least 3 characters.');
  }
  if (display.length > 24) {
    return fail('Username must be at most 24 characters.');
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*[a-zA-Z0-9]$/.test(display)) {
    return fail('Use letters, numbers, dots, underscores, or hyphens (start/end with letter or number).');
  }
  if (/\.{2,}|_{2,}|-{2,}/.test(display)) {
    return fail('Avoid consecutive punctuation characters.');
  }
  if (RESERVED_HANDLES.has(normalized)) {
    return fail('This username is reserved.');
  }
  return { valid: true, normalized, display };
}

export function getOrCreateGuestUsername(): string {
  try {
    const existing = localStorage.getItem(GUEST_USERNAME_STORAGE_KEY);
    if (existing && /^guest\d{4,6}$/i.test(existing.trim())) {
      return existing.trim().toLowerCase();
    }
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const fresh = `guest${randomNum}`;
    localStorage.setItem(GUEST_USERNAME_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return `guest${Math.floor(10000 + Math.random() * 90000)}`;
  }
}

export function clearGuestIdentityCache(): void {
  try {
    localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
  } catch {}
}

export function getSimpleUsername(
  user?: {
    uid?: string;
    displayName?: string | null;
    email?: string | null;
    studentHandle?: string | null;
    displayHandle?: string | null;
    isGuest?: boolean;
  } | null
): string {
  const isGuestUser = !user || Boolean(user.isGuest) || !user.uid || user.uid === 'guest_user';
  if (isGuestUser) {
    return getOrCreateGuestUsername();
  }

  const savedCustom = cleanDisplayUsername(user.displayHandle || user.studentHandle || '');
  if (savedCustom && savedCustom.length >= 3 && !/^guest\d*$/i.test(savedCustom)) {
    return savedCustom;
  }

  const uidSuffix = (user.uid || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 4) || '1001';
  const emailBase = (user.email || '').split('@')[0]?.replace(/[^a-zA-Z0-9._-]/g, '') || '';
  if (emailBase && emailBase.length >= 3) {
    return emailBase.slice(0, 20);
  }

  const nameBase = (user.displayName || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  if (nameBase && nameBase.length >= 3) {
    return `${nameBase.slice(0, 14)}${uidSuffix}`;
  }

  return `student${uidSuffix}`;
}

export async function checkUsernameAvailability(
  rawInput: string,
  currentUid?: string | null
): Promise<{
  available: boolean;
  normalized: string;
  display: string;
  ownerUid?: string;
  isCurrentUsers?: boolean;
  reason?: string;
  error?: string;
}> {
  const validation = validateUsernameFormat(rawInput);
  if (!validation.valid) {
    return {
      available: false,
      normalized: validation.normalized,
      display: validation.display,
      reason: validation.reason,
      error: validation.reason,
    };
  }

  const { normalized, display } = validation;
  if (!supabase || !auth.currentUser) {
    return { available: true, normalized, display, isCurrentUsers: false };
  }

  try {
    const { data, error } = await supabase
      .from('usernames')
      .select('normalized_handle, user_id')
      .eq('normalized_handle', normalized)
      .maybeSingle();

    if (!error && data) {
      if (currentUid && data.user_id === currentUid) {
        return { available: true, normalized, display, ownerUid: currentUid, isCurrentUsers: true };
      }
      const msg = `@${display} is already taken by another student.`;
      return {
        available: false,
        normalized,
        display,
        ownerUid: data.user_id,
        isCurrentUsers: false,
        reason: msg,
        error: msg,
      };
    }

    return { available: true, normalized, display, isCurrentUsers: false };
  } catch (err: any) {
    console.warn('Username availability check warning:', err);
    return { available: true, normalized, display, isCurrentUsers: false };
  }
}

export async function claimCustomUsername(params: {
  uid?: string;
  currentUid?: string;
  desiredHandle?: string;
  rawInput?: string;
  previousHandle?: string | null;
  displayName?: string | null;
  currentDisplayName?: string | null;
}): Promise<{
  success: boolean;
  normalizedHandle: string;
  displayHandle: string;
  error?: string;
}> {
  const {
    uid,
    currentUid: paramCurrentUid,
    desiredHandle,
    rawInput,
    displayName,
    currentDisplayName,
  } = params;
  const resolvedDisplayName = displayName ?? currentDisplayName ?? auth.currentUser?.displayName ?? 'Student';
  const validation = validateUsernameFormat(desiredHandle ?? rawInput ?? '');
  if (!validation.valid) {
    return {
      success: false,
      normalizedHandle: validation.normalized,
      displayHandle: validation.display,
      error: validation.reason || 'Invalid username format.',
    };
  }

  const currentUid = auth.currentUser?.uid || paramCurrentUid || uid;
  if (!currentUid || currentUid === 'guest_user' || !supabase) {
    return {
      success: false,
      normalizedHandle: validation.normalized,
      displayHandle: validation.display,
      error: 'Sign in with a verified account to claim a custom handle.',
    };
  }

  const { normalized, display } = validation;
  const nowIso = new Date().toISOString();

  try {
    // Check if another user owns this handle
    const { data: existing } = await supabase
      .from('usernames')
      .select('normalized_handle, user_id')
      .eq('normalized_handle', normalized)
      .maybeSingle();

    if (existing && existing.user_id !== currentUid) {
      return {
        success: false,
        normalizedHandle: normalized,
        displayHandle: display,
        error: `@${display} is already taken. Try another handle.`,
      };
    }

    // Release any previous handle owned by this user if changing handle
    await supabase
      .from('usernames')
      .delete()
      .eq('user_id', currentUid)
      .neq('normalized_handle', normalized);

    // Upsert claimed handle
    const { error: upsertErr } = await supabase.from('usernames').upsert(
      {
        normalized_handle: normalized,
        display_handle: display,
        user_id: currentUid,
        display_name: resolvedDisplayName,
        updated_at: nowIso,
      },
      { onConflict: 'normalized_handle' }
    );

    if (upsertErr) {
      return {
        success: false,
        normalizedHandle: normalized,
        displayHandle: display,
        error: upsertErr.code === '23505'
          ? `@${display} is already taken. Try another handle.`
          : upsertErr.message || 'Could not claim username.',
      };
    }

    // Sync profile handle fields
    await supabase
      .from('profiles')
      .upsert(
        {
          id: currentUid,
          student_handle: normalized,
          display_handle: display,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );

    return {
      success: true,
      normalizedHandle: normalized,
      displayHandle: display,
    };
  } catch (err: any) {
    return {
      success: false,
      normalizedHandle: normalized,
      displayHandle: display,
      error: err?.message || 'Could not save username right now.',
    };
  }
}

export async function ensureDefaultUsernameRegistered(
  uid: string,
  preferredHandle: string,
  displayName?: string | null
): Promise<string> {
  if (!uid || uid === 'guest_user' || !supabase || !auth.currentUser) {
    return cleanDisplayUsername(preferredHandle) || getOrCreateGuestUsername();
  }

  try {
    // Return existing handle if user already has one registered
    const { data: existingOwn } = await supabase
      .from('usernames')
      .select('display_handle')
      .eq('user_id', uid)
      .maybeSingle();

    if (existingOwn?.display_handle) {
      return existingOwn.display_handle;
    }

    const baseDisplay = cleanDisplayUsername(preferredHandle) || `student${uid.slice(0, 5)}`;
    const candidates = [
      baseDisplay,
      `${baseDisplay.slice(0, 18)}${uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toLowerCase()}`,
      `student${Math.floor(10000 + Math.random() * 90000)}`,
    ];

    for (const cand of candidates) {
      const result = await claimCustomUsername({
        uid,
        desiredHandle: cand,
        displayName,
      });
      if (result.success && result.displayHandle) {
        return result.displayHandle;
      }
    }

    return baseDisplay;
  } catch {
    return cleanDisplayUsername(preferredHandle) || `student${uid.slice(0, 4)}`;
  }
}

export async function releaseUsernameOnDelete(uid: string, _handle?: string | null): Promise<void> {
  if (!uid || uid === 'guest_user' || !supabase) return;
  try {
    await supabase.from('usernames').delete().eq('user_id', uid);
  } catch (err) {
    console.warn('Release username warning:', err);
  }
}

export async function fetchRegisteredUsernames(): Promise<UsernameRegistryItem[]> {
  if (!supabase || !auth.currentUser) return [];
  try {
    const { data, error } = await supabase
      .from('usernames')
      .select('normalized_handle, display_handle, user_id, display_name, updated_at')
      .limit(200);

    if (error || !data) return [];
    return data.map((row: any) => ({
      normalizedHandle: row.normalized_handle,
      displayHandle: row.display_handle,
      uid: row.user_id,
      displayName: row.display_name || '',
      updatedAt: row.updated_at || '',
    }));
  } catch {
    return [];
  }
}
