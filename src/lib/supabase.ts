/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Authentication & Identity Layer backed by Firebase Authentication + Cloud SQL (PostgreSQL).
 */

import {
  onAuthStateChanged as firebaseOnAuthStateChanged,
  createUserWithEmailAndPassword as firebaseCreateUserWithEmailAndPassword,
  signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword,
  updateProfile as firebaseUpdateProfile,
  updatePassword as firebaseUpdatePassword,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  deleteUser as firebaseDeleteUser,
  type User as FirebaseAuthUser,
} from 'firebase/auth';
import {
  firebaseAuth,
  googleAuthProvider,
  signInWithGoogle,
  logOut,
  getFirebaseIdToken,
  authFetch,
} from './firebase';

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

// Cloud SQL PostgreSQL + Firebase Authentication is provisioned and active
export const isSupabaseConfigured = true;
export const supabase = { backend: 'cloudsql-postgresql' as const };
export const db = supabase;
export const googleProvider = googleAuthProvider;

// ============================================================================
// AUTH STATE MANAGER (FIREBASE AUTH + CLOUD SQL ROLE SYNC)
// ============================================================================

type AuthListener = (user: AppUser | null) => void;

const authListeners = new Set<AuthListener>();
let authInitialized = false;
const roleCache = new Map<string, UserRole>();

function mapFirebaseUser(fbUser: FirebaseAuthUser | null, role: UserRole = 'student'): AppUser | null {
  if (!fbUser) return null;
  const fallbackName = fbUser.email ? fbUser.email.split('@')[0] : 'Student';
  return {
    uid: fbUser.uid,
    email: fbUser.email ?? null,
    displayName: fbUser.displayName || fallbackName,
    photoURL: fbUser.photoURL ?? null,
    emailVerified: Boolean(fbUser.emailVerified || true),
    isAnonymous: fbUser.isAnonymous,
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

async function resolveUserRole(fbUser: FirebaseAuthUser): Promise<UserRole> {
  const uid = fbUser.uid;
  try {
    const token = await fbUser.getIdToken();
    const res = await fetch('/api/auth/me-role', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      const resolved: UserRole = data?.role === 'admin' ? 'admin' : 'student';
      roleCache.set(uid, resolved);
      return resolved;
    }
  } catch (err) {
    console.warn('Role sync warning:', err);
  }
  return roleCache.get(uid) || 'student';
}

async function applyFirebaseUser(fbUser: FirebaseAuthUser | null) {
  if (!fbUser) {
    auth.currentUser = null;
    authInitialized = true;
    notifyAuthListeners();
    return;
  }

  const cachedRole = roleCache.get(fbUser.uid) || 'student';
  auth.currentUser = mapFirebaseUser(fbUser, cachedRole);
  authInitialized = true;
  notifyAuthListeners();

  // Atomically sync user record in Cloud SQL and resolve authoritative role
  const verifiedRole = await resolveUserRole(fbUser);
  if (auth.currentUser && auth.currentUser.uid === fbUser.uid && auth.currentUser.role !== verifiedRole) {
    auth.currentUser = { ...auth.currentUser, role: verifiedRole };
    notifyAuthListeners();
  }
}

if (typeof window !== 'undefined') {
  firebaseOnAuthStateChanged(firebaseAuth, (fbUser) => {
    void applyFirebaseUser(fbUser);
  });
} else {
  authInitialized = true;
}

export function onAuthStateChanged(
  _authInstance: typeof auth,
  callback: AuthListener,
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
  return getFirebaseIdToken();
}

export async function refreshCurrentUserRole(): Promise<UserRole> {
  const fbUser = firebaseAuth.currentUser;
  if (!fbUser) return 'student';
  const role = await resolveUserRole(fbUser);
  if (auth.currentUser && auth.currentUser.uid === fbUser.uid) {
    auth.currentUser = { ...auth.currentUser, role };
    notifyAuthListeners();
  }
  return role;
}

// ============================================================================
// AUTH ACTIONS (GOOGLE POPUP, EMAIL/PASSWORD, SIGN OUT, DELETE ACCOUNT)
// ============================================================================

export async function signInWithPopup(
  _authInstance: typeof auth,
  _provider: typeof googleProvider,
): Promise<{ user: AppUser }> {
  const credential = await signInWithGoogle();
  const fbUser = credential.user;
  const resolvedRole = await resolveUserRole(fbUser);
  const mappedUser = mapFirebaseUser(fbUser, resolvedRole)!;
  auth.currentUser = mappedUser;
  authInitialized = true;
  notifyAuthListeners();
  return { user: mappedUser };
}

export async function createUserWithEmailAndPassword(
  _authInstance: typeof auth,
  email: string,
  password: string,
  displayName?: string,
): Promise<{ user: AppUser; requiresEmailConfirmation?: boolean }> {
  try {
    const credential = await firebaseCreateUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
    if (displayName && displayName.trim()) {
      await firebaseUpdateProfile(credential.user, { displayName: displayName.trim() });
    }
    const resolvedRole = await resolveUserRole(credential.user);
    const mapped = mapFirebaseUser(credential.user, resolvedRole)!;
    auth.currentUser = mapped;
    authInitialized = true;
    notifyAuthListeners();
    return { user: mapped, requiresEmailConfirmation: false };
  } catch (err: any) {
    if (err?.code === 'auth/operation-not-allowed') {
      throw new Error('Please use Continue with Google to sign in to your account.');
    }
    throw err;
  }
}

export async function signInWithEmailAndPassword(
  _authInstance: typeof auth,
  email: string,
  password: string,
): Promise<{ user: AppUser }> {
  try {
    const credential = await firebaseSignInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    const resolvedRole = await resolveUserRole(credential.user);
    const mapped = mapFirebaseUser(credential.user, resolvedRole)!;
    auth.currentUser = mapped;
    authInitialized = true;
    notifyAuthListeners();
    return { user: mapped };
  } catch (err: any) {
    if (err?.code === 'auth/operation-not-allowed') {
      throw new Error('Please use Continue with Google to sign in to your account.');
    }
    throw err;
  }
}

export async function updateSupabasePassword(newPassword: string): Promise<void> {
  const fbUser = firebaseAuth.currentUser;
  if (!fbUser) {
    throw new Error('You must be signed in to update your password.');
  }
  await firebaseUpdatePassword(fbUser, newPassword);
}

export async function sendSupabasePasswordReset(email: string): Promise<void> {
  await firebaseSendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signOut(_authInstance?: typeof auth): Promise<void> {
  try {
    await logOut();
  } catch (err) {
    console.warn('Sign out warning:', err);
  }
  auth.currentUser = null;
  notifyAuthListeners();
}

export async function deleteUser(_user: AppUser | null): Promise<void> {
  const res = await authFetch('/api/auth/delete-account', {
    method: 'POST',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to delete account on server.');
  }
  const fbUser = firebaseAuth.currentUser;
  if (fbUser) {
    try {
      await firebaseDeleteUser(fbUser);
    } catch {
      // Fallback to sign-out if recent login is required by Firebase Auth
    }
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
  console.warn('Database Data Error:', JSON.stringify(errInfo));
  return errInfo;
}

export const handleFirestoreError = handleSupabaseError;

// ============================================================================
// GLOBAL USERNAME REGISTRY & GUEST IDENTITY HELPERS (CLOUD SQL BACKED)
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
  } | null,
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
  _currentUid?: string | null,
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
  if (!auth.currentUser) {
    return { available: true, normalized, display, isCurrentUsers: false };
  }

  try {
    const res = await authFetch(`/api/db/usernames/check?handle=${encodeURIComponent(normalized)}`);
    if (!res.ok) {
      return { available: true, normalized, display, isCurrentUsers: false };
    }
    const data = await res.json();
    if (!data.available) {
      const msg = `@${display} is already taken by another student.`;
      return {
        available: false,
        normalized,
        display,
        ownerUid: data.ownerUid,
        isCurrentUsers: false,
        reason: msg,
        error: msg,
      };
    }
    return {
      available: true,
      normalized,
      display,
      ownerUid: data.ownerUid,
      isCurrentUsers: Boolean(data.isCurrentUsers),
    };
  } catch (err) {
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
  if (!currentUid || currentUid === 'guest_user' || !firebaseAuth.currentUser) {
    return {
      success: false,
      normalizedHandle: validation.normalized,
      displayHandle: validation.display,
      error: 'Sign in with a verified account to claim a custom handle.',
    };
  }

  const { normalized, display } = validation;
  try {
    const res = await authFetch('/api/db/usernames/claim', {
      method: 'POST',
      body: JSON.stringify({
        normalized,
        display,
        displayName: resolvedDisplayName,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return {
        success: false,
        normalizedHandle: normalized,
        displayHandle: display,
        error: data.error || 'Could not claim username.',
      };
    }
    return {
      success: true,
      normalizedHandle: data.normalizedHandle || normalized,
      displayHandle: data.displayHandle || display,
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
  displayName?: string | null,
): Promise<string> {
  if (!uid || uid === 'guest_user' || !firebaseAuth.currentUser) {
    return cleanDisplayUsername(preferredHandle) || getOrCreateGuestUsername();
  }

  try {
    const mineRes = await authFetch('/api/db/usernames/mine');
    if (mineRes.ok) {
      const mineData = await mineRes.json();
      if (mineData?.displayHandle) {
        return mineData.displayHandle;
      }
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
  if (!uid || uid === 'guest_user' || !firebaseAuth.currentUser) return;
  try {
    await authFetch('/api/db/usernames/mine', { method: 'DELETE' });
  } catch (err) {
    console.warn('Release username warning:', err);
  }
}

export async function fetchRegisteredUsernames(): Promise<UsernameRegistryItem[]> {
  if (!firebaseAuth.currentUser) return [];
  try {
    const res = await authFetch('/api/db/usernames');
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.usernames) ? data.usernames : [];
  } catch {
    return [];
  }
}
