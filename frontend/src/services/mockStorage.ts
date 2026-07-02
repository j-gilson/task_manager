import type { Project, ProjectMember, Task, TaskHistory } from '../types/domain';

export interface MockUser {
  id: string;
  email: string;
  password: string;
  name: string;
  created_at: string;
}

export interface MockSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
  token_type: 'bearer';
  user: {
    id: string;
    email: string;
    user_metadata: {
      name: string;
    };
    app_metadata: Record<string, never>;
    aud: 'authenticated';
    created_at: string;
  };
}

export const MOCK_KEYS = {
  users: 'task-manager:mock:users',
  session: 'task-manager:mock:session',
  projects: 'task-manager:mock:projects',
  members: 'task-manager:mock:members',
  tasks: 'task-manager:mock:tasks',
  taskHistory: 'task-manager:mock:task-history',
} as const;

type MockArrayKey =
  | typeof MOCK_KEYS.users
  | typeof MOCK_KEYS.projects
  | typeof MOCK_KEYS.members
  | typeof MOCK_KEYS.tasks
  | typeof MOCK_KEYS.taskHistory;

interface MockStorageMap {
  [MOCK_KEYS.users]: MockUser[];
  [MOCK_KEYS.projects]: Project[];
  [MOCK_KEYS.members]: ProjectMember[];
  [MOCK_KEYS.tasks]: Task[];
  [MOCK_KEYS.taskHistory]: TaskHistory[];
}

export function createId() {
  return window.crypto.randomUUID();
}

export function nowIso() {
  return new Date().toISOString();
}

export function getArray<K extends MockArrayKey>(key: K): MockStorageMap[K] {
  const existing = window.localStorage.getItem(key);

  if (!existing) {
    window.localStorage.setItem(key, '[]');
    return [] as unknown as MockStorageMap[K];
  }

  try {
    const parsed = JSON.parse(existing);
    return Array.isArray(parsed) ? parsed : ([] as unknown as MockStorageMap[K]);
  } catch {
    window.localStorage.setItem(key, '[]');
    return [] as unknown as MockStorageMap[K];
  }
}

export function setArray<K extends MockArrayKey>(
  key: K,
  value: MockStorageMap[K],
) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function initializeMockStorage() {
  getArray(MOCK_KEYS.users);
  getArray(MOCK_KEYS.projects);
  getArray(MOCK_KEYS.members);
  getArray(MOCK_KEYS.tasks);
  getArray(MOCK_KEYS.taskHistory);
}

export function getStoredSession() {
  const existing = window.localStorage.getItem(MOCK_KEYS.session);

  if (!existing) {
    return null;
  }

  try {
    return JSON.parse(existing) as MockSession;
  } catch {
    window.localStorage.removeItem(MOCK_KEYS.session);
    return null;
  }
}

export function setStoredSession(session: MockSession | null) {
  if (session) {
    window.localStorage.setItem(MOCK_KEYS.session, JSON.stringify(session));
    return;
  }

  window.localStorage.removeItem(MOCK_KEYS.session);
}

export function getCurrentMockUserId() {
  return getStoredSession()?.user.id ?? null;
}

export function requireCurrentMockUserId() {
  const userId = getCurrentMockUserId();

  if (!userId) {
    throw new Error('Faça login para continuar.');
  }

  return userId;
}

export function getMockUserName(userId: string) {
  const user = getArray(MOCK_KEYS.users).find((item) => item.id === userId);
  return user?.name ?? null;
}
