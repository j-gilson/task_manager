import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProjectMember } from '../types/database.js';
import { AppError } from '../middleware/errorHandler.js';

export interface ProjectMemberWithProfile extends ProjectMember {
  profile: {
    id: string;
    name: string;
  } | null;
}

interface ProjectMemberRow extends ProjectMember {
  profiles?: {
    id: string;
    name: string;
  } | null;
}

function handleRepositoryError(message: string): never {
  throw new AppError(500, 'INTERNAL_ERROR', message);
}

export async function listActiveMembersByProject(
  client: SupabaseClient,
  projectId: string,
): Promise<ProjectMemberWithProfile[]> {
  const { data, error } = await client
    .from('project_members')
    .select('*, profiles(id, name)')
    .eq('project_id', projectId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .returns<ProjectMemberRow[]>();

  if (error) {
    handleRepositoryError('Não foi possível listar membros do projeto');
  }

  return (data ?? []).map(({ profiles, ...member }) => ({
    ...member,
    profile: profiles ?? null,
  }));
}

export async function findActiveMember(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<ProjectMember | null> {
  const { data, error } = await client
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .maybeSingle<ProjectMember>();

  if (error) {
    handleRepositoryError('Não foi possível buscar membro do projeto');
  }

  return data;
}

export async function findMemberIncludingDeleted(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<ProjectMember | null> {
  const { data, error } = await client
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .maybeSingle<ProjectMember>();

  if (error) {
    handleRepositoryError('Não foi possível buscar vínculo do projeto');
  }

  return data;
}

export async function insertOwnerMember(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<ProjectMember> {
  return insertMember(client, projectId, userId, 'owner');
}

export async function insertMember(
  client: SupabaseClient,
  projectId: string,
  userId: string,
  role: 'owner' | 'member' = 'member',
): Promise<ProjectMember> {
  const { data, error } = await client
    .from('project_members')
    .insert({
      project_id: projectId,
      user_id: userId,
      role,
    })
    .select('*')
    .single<ProjectMember>();

  if (error) {
    handleRepositoryError('Não foi possível adicionar membro ao projeto');
  }

  return data;
}

export async function restoreMember(
  client: SupabaseClient,
  memberId: string,
): Promise<ProjectMember> {
  const { data, error } = await client
    .from('project_members')
    .update({ deleted_at: null })
    .eq('id', memberId)
    .select('*')
    .single<ProjectMember>();

  if (error) {
    handleRepositoryError('Não foi possível restaurar membro do projeto');
  }

  return data;
}

export async function softDeleteMember(
  client: SupabaseClient,
  memberId: string,
): Promise<ProjectMember> {
  const { data, error } = await client
    .from('project_members')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', memberId)
    .is('deleted_at', null)
    .select('*')
    .single<ProjectMember>();

  if (error) {
    handleRepositoryError('Não foi possível remover membro do projeto');
  }

  return data;
}
