import type { SupabaseClient } from '@supabase/supabase-js';
import { findAuthUserByEmail } from '../repositories/profileRepository.js';
import {
  findActiveMember,
  findMemberIncludingDeleted,
  insertMember,
  listActiveMembersByProject,
  restoreMember,
  softDeleteMember,
  type ProjectMemberWithProfile,
} from '../repositories/projectMemberRepository.js';
import { clearAssignedTasksForMember } from '../repositories/taskRepository.js';
import { AppError } from '../middleware/errorHandler.js';
import type { ProjectMember } from '../types/database.js';
import { ensureProjectMember, ensureProjectOwner } from './projectService.js';

export async function listProjectMembers(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<ProjectMemberWithProfile[]> {
  await ensureProjectMember(client, projectId, userId);
  return listActiveMembersByProject(client, projectId);
}

export async function addProjectMemberByEmail(
  client: SupabaseClient,
  projectId: string,
  ownerId: string,
  email: string,
): Promise<ProjectMember> {
  await ensureProjectOwner(client, projectId, ownerId);

  const user = await findAuthUserByEmail(email);

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Usuário não encontrado');
  }

  const existing = await findMemberIncludingDeleted(client, projectId, user.id);

  if (existing && existing.deleted_at === null) {
    throw new AppError(
      409,
      'MEMBER_ALREADY_ACTIVE',
      'Membro já está ativo no projeto',
    );
  }

  if (existing) {
    return restoreMember(client, existing.id);
  }

  return insertMember(client, projectId, user.id);
}

export async function removeProjectMember(
  client: SupabaseClient,
  projectId: string,
  ownerId: string,
  userIdToRemove: string,
): Promise<ProjectMember> {
  const project = await ensureProjectOwner(client, projectId, ownerId);

  if (project.owner_id === userIdToRemove) {
    throw new AppError(
      400,
      'CANNOT_REMOVE_OWNER',
      'Owner não pode ser removido do projeto',
    );
  }

  const member = await findActiveMember(client, projectId, userIdToRemove);

  if (!member) {
    throw new AppError(404, 'MEMBER_NOT_FOUND', 'Membro ativo não encontrado');
  }

  const removed = await softDeleteMember(client, member.id);
  await clearAssignedTasksForMember(client, projectId, userIdToRemove);

  return removed;
}
