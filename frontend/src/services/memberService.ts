import type { ProjectMember, ProjectMemberWithProfile } from '../types/domain';
import {
  createId,
  getArray,
  getMockUserName,
  MOCK_KEYS,
  nowIso,
  requireCurrentMockUserId,
  setArray,
} from './mockStorage';
import type { MockUser } from './mockStorage';

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function toMemberWithProfile(member: ProjectMember): ProjectMemberWithProfile {
  return {
    ...member,
    profile: {
      id: member.user_id,
      name: getMockUserName(member.user_id) ?? 'Usuário sem nome',
    },
  };
}

function findOrCreateUserByEmail(email: string) {
  const users = getArray(MOCK_KEYS.users);
  const normalizedEmail = normalizeEmail(email);
  const existing = users.find((user) => user.email === normalizedEmail);

  if (existing) {
    return existing;
  }

  const user: MockUser = {
    id: createId(),
    email: normalizedEmail,
    password: '',
    name: normalizedEmail.split('@')[0] || normalizedEmail,
    created_at: nowIso(),
  };

  setArray(MOCK_KEYS.users, [...users, user]);
  return user;
}

export async function listProjectMembers(projectId: string) {
  requireCurrentMockUserId();

  return getArray(MOCK_KEYS.members)
    .filter((member) => member.project_id === projectId && !member.deleted_at)
    .map(toMemberWithProfile);
}

export async function addProjectMember(projectId: string, email: string) {
  requireCurrentMockUserId();

  const user = findOrCreateUserByEmail(email);
  const members = getArray(MOCK_KEYS.members);
  const existing = members.find(
    (member) => member.project_id === projectId && member.user_id === user.id,
  );

  if (existing && !existing.deleted_at) {
    return existing;
  }

  if (existing?.deleted_at) {
    const reactivated = { ...existing, deleted_at: null };
    setArray(
      MOCK_KEYS.members,
      members.map((member) => (member.id === existing.id ? reactivated : member)),
    );
    return reactivated;
  }

  const member: ProjectMember = {
    id: createId(),
    project_id: projectId,
    user_id: user.id,
    role: 'member',
    created_at: nowIso(),
    deleted_at: null,
  };

  setArray(MOCK_KEYS.members, [...members, member]);
  return member;
}

export async function removeProjectMember(projectId: string, userId: string) {
  requireCurrentMockUserId();

  const members = getArray(MOCK_KEYS.members);
  const memberIndex = members.findIndex(
    (member) =>
      member.project_id === projectId && member.user_id === userId && !member.deleted_at,
  );

  if (memberIndex < 0) {
    throw new Error('Membro não encontrado.');
  }

  const removedAt = nowIso();
  const removedMember: ProjectMember = {
    ...members[memberIndex],
    deleted_at: removedAt,
  };

  members[memberIndex] = removedMember;
  setArray(MOCK_KEYS.members, members);
  return removedMember;
}

export const getProjectMembers = listProjectMembers;
