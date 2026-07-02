import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import {
  createId,
  getArray,
  getStoredSession,
  initializeMockStorage,
  MOCK_KEYS,
  nowIso,
  setArray,
  setStoredSession,
} from './mockStorage';
import type { MockSession, MockUser } from './mockStorage';

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;

const listeners = new Set<AuthListener>();

export const isMockAuthConfigured = true;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function toSupabaseSession(session: MockSession | null) {
  return session as Session | null;
}

function buildSession(user: MockUser): MockSession {
  const expiresIn = 60 * 60 * 24 * 7;
  const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;

  return {
    access_token: `mock-access-${createId()}`,
    refresh_token: `mock-refresh-${createId()}`,
    expires_in: expiresIn,
    expires_at: expiresAt,
    token_type: 'bearer',
    user: {
      id: user.id,
      email: user.email,
      user_metadata: {
        name: user.name,
      },
      app_metadata: {},
      aud: 'authenticated',
      created_at: user.created_at,
    },
  };
}

function emitAuthChange(event: AuthChangeEvent, session: MockSession | null) {
  listeners.forEach((listener) => listener(event, toSupabaseSession(session)));
}

export async function getCurrentSession() {
  initializeMockStorage();
  return toSupabaseSession(getStoredSession());
}

export function onAuthStateChange(listener: AuthListener) {
  listeners.add(listener);

  window.queueMicrotask(() => {
    listener('INITIAL_SESSION', toSupabaseSession(getStoredSession()));
  });

  return {
    data: {
      subscription: {
        unsubscribe: () => {
          listeners.delete(listener);
        },
      },
    },
  };
}

export async function signUpWithEmail(input: {
  name: string;
  email: string;
  password: string;
}) {
  initializeMockStorage();

  const users = getArray(MOCK_KEYS.users);
  const email = normalizeEmail(input.email);

  if (users.some((user) => user.email === email)) {
    throw new Error('Já existe uma conta cadastrada com este email.');
  }

  const createdAt = nowIso();
  const user: MockUser = {
    id: createId(),
    email,
    password: input.password,
    name: input.name.trim(),
    created_at: createdAt,
  };
  const session = buildSession(user);

  setArray(MOCK_KEYS.users, [...users, user]);
  setStoredSession(session);
  emitAuthChange('SIGNED_IN', session);

  return {
    user: session.user,
    session: toSupabaseSession(session),
  };
}

export async function signInWithEmail(input: { email: string; password: string }) {
  initializeMockStorage();

  const email = normalizeEmail(input.email);
  const user = getArray(MOCK_KEYS.users).find(
    (item) => item.email === email && item.password === input.password,
  );

  if (!user) {
    throw new Error('Email ou senha inválidos.');
  }

  const session = buildSession(user);
  setStoredSession(session);
  emitAuthChange('SIGNED_IN', session);

  return {
    user: session.user,
    session: toSupabaseSession(session),
  };
}

export async function signOutCurrentUser() {
  initializeMockStorage();
  setStoredSession(null);
  emitAuthChange('SIGNED_OUT', null);
}

export const getSession = getCurrentSession;
export const signUp = signUpWithEmail;
export const signInWithPassword = signInWithEmail;
export const signOut = signOutCurrentUser;
