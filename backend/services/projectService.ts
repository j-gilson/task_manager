import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../middleware/errorHandler.js';
import type { Project } from '../types/database.js';
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from '../validators/projectValidator.js';
import {
  createProject,
  findActiveProjectById,
  listProjectsForUser,
  softDeleteProject,
  updateProject,
  type ProjectSummary,
} from '../repositories/projectRepository.js';
import {
  findActiveMember,
  insertOwnerMember,
} from '../repositories/projectMemberRepository.js';

export async function listProjects(
  client: SupabaseClient,
  userId: string,
): Promise<ProjectSummary[]> {
  return listProjectsForUser(client, userId);
}

export async function getProject(
  client: SupabaseClient,
  projectId: string,
): Promise<Project> {
  const project = await findActiveProjectById(client, projectId);

  if (!project) {
    throw new AppError(
      404,
      'PROJECT_NOT_FOUND',
      'Projeto não encontrado ou removido',
    );
  }

  return project;
}

export async function createProjectWithOwner(
  client: SupabaseClient,
  ownerId: string,
  input: CreateProjectInput,
): Promise<Project> {
  const project = await createProject(client, ownerId, input);
  await insertOwnerMember(client, project.id, ownerId);

  return project;
}

export async function updateProjectAsOwner(
  client: SupabaseClient,
  projectId: string,
  userId: string,
  input: UpdateProjectInput,
): Promise<Project> {
  const project = await getProject(client, projectId);

  if (project.owner_id !== userId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Apenas o owner pode editar o projeto',
    );
  }

  return updateProject(client, projectId, input);
}

export async function deleteProjectAsOwner(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<Project> {
  const project = await getProject(client, projectId);

  if (project.owner_id !== userId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Apenas o owner pode excluir o projeto',
    );
  }

  return softDeleteProject(client, projectId);
}

export async function ensureProjectMember(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<void> {
  const member = await findActiveMember(client, projectId, userId);

  if (!member) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Usuário não é membro do projeto',
    );
  }
}

export async function ensureProjectOwner(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<Project> {
  const project = await getProject(client, projectId);

  if (project.owner_id !== userId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Apenas o owner pode executar esta ação',
    );
  }

  return project;
}
