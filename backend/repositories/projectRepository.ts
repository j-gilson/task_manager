import type { SupabaseClient } from '@supabase/supabase-js';
import type { MemberRole, Project } from '../types/database.js';
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from '../validators/projectValidator.js';
import { AppError } from '../middleware/errorHandler.js';

export interface ProjectSummary extends Project {
  role: MemberRole;
}

interface MembershipProjectRef {
  project_id: string;
  role: MemberRole;
}

function handleRepositoryError(message: string): never {
  throw new AppError(500, 'INTERNAL_ERROR', message);
}

export async function listProjectsForUser(
  client: SupabaseClient,
  userId: string,
): Promise<ProjectSummary[]> {
  const { data: memberships, error: membershipError } = await client
    .from('project_members')
    .select('project_id, role')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .returns<MembershipProjectRef[]>();

  if (membershipError) {
    handleRepositoryError('Não foi possível listar vínculos de projetos');
  }

  if (!memberships || memberships.length === 0) {
    return [];
  }

  const roleByProject = new Map(
    memberships.map((membership) => [membership.project_id, membership.role]),
  );

  const { data: projects, error: projectError } = await client
    .from('projects')
    .select('*')
    .in(
      'id',
      memberships.map((membership) => membership.project_id),
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .returns<Project[]>();

  if (projectError) {
    handleRepositoryError('Não foi possível listar projetos');
  }

  return (projects ?? []).map((project) => ({
    ...project,
    role: roleByProject.get(project.id) ?? 'member',
  }));
}

export async function findActiveProjectById(
  client: SupabaseClient,
  projectId: string,
): Promise<Project | null> {
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .is('deleted_at', null)
    .maybeSingle<Project>();

  if (error) {
    handleRepositoryError('Não foi possível buscar o projeto');
  }

  return data;
}

export async function createProject(
  client: SupabaseClient,
  ownerId: string,
  input: CreateProjectInput,
): Promise<Project> {
  const { data, error } = await client
    .from('projects')
    .insert({
      name: input.name,
      description: input.description,
      owner_id: ownerId,
    })
    .select('*')
    .single<Project>();

  if (error) {
    handleRepositoryError('Não foi possível criar o projeto');
  }

  return data;
}

export async function updateProject(
  client: SupabaseClient,
  projectId: string,
  input: UpdateProjectInput,
): Promise<Project> {
  const { data, error } = await client
    .from('projects')
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)
    .is('deleted_at', null)
    .select('*')
    .single<Project>();

  if (error) {
    handleRepositoryError('Não foi possível atualizar o projeto');
  }

  return data;
}

export async function softDeleteProject(
  client: SupabaseClient,
  projectId: string,
): Promise<Project> {
  const { data, error } = await client
    .from('projects')
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)
    .is('deleted_at', null)
    .select('*')
    .single<Project>();

  if (error) {
    handleRepositoryError('Não foi possível excluir o projeto');
  }

  return data;
}
