import type { Project, ProjectMember, ProjectSummary } from '../types/domain';
import {
  createId,
  getArray,
  MOCK_KEYS,
  nowIso,
  requireCurrentMockUserId,
  setArray,
} from './mockStorage';

export interface ProjectFormInput {
  name: string;
  description: string | null;
}

function getActiveProjects() {
  return getArray(MOCK_KEYS.projects).filter((project) => !project.deleted_at);
}

export async function listProjects() {
  const currentUserId = requireCurrentMockUserId();
  const activeMembers = getArray(MOCK_KEYS.members).filter(
    (member) => member.user_id === currentUserId && !member.deleted_at,
  );
  const roleByProjectId = new Map(
    activeMembers.map((member) => [member.project_id, member.role]),
  );

  return getActiveProjects()
    .filter(
      (project) => project.owner_id === currentUserId || roleByProjectId.has(project.id),
    )
    .map<ProjectSummary>((project) => ({
      ...project,
      role: project.owner_id === currentUserId ? 'owner' : roleByProjectId.get(project.id) ?? 'member',
    }));
}

export async function getProject(projectId: string) {
  const project = getActiveProjects().find((item) => item.id === projectId);

  if (!project) {
    throw new Error('Projeto não encontrado.');
  }

  return project;
}

export async function createProject(input: ProjectFormInput) {
  const currentUserId = requireCurrentMockUserId();
  const createdAt = nowIso();
  const project: Project = {
    id: createId(),
    name: input.name,
    description: input.description,
    owner_id: currentUserId,
    created_at: createdAt,
    updated_at: createdAt,
    deleted_at: null,
  };
  const ownerMember: ProjectMember = {
    id: createId(),
    project_id: project.id,
    user_id: currentUserId,
    role: 'owner',
    created_at: createdAt,
    deleted_at: null,
  };

  setArray(MOCK_KEYS.projects, [...getArray(MOCK_KEYS.projects), project]);
  setArray(MOCK_KEYS.members, [...getArray(MOCK_KEYS.members), ownerMember]);

  return project;
}

export async function updateProject(projectId: string, input: ProjectFormInput) {
  requireCurrentMockUserId();

  const projects = getArray(MOCK_KEYS.projects);
  const projectIndex = projects.findIndex(
    (project) => project.id === projectId && !project.deleted_at,
  );

  if (projectIndex < 0) {
    throw new Error('Projeto não encontrado.');
  }

  const updatedProject: Project = {
    ...projects[projectIndex],
    name: input.name,
    description: input.description,
    updated_at: nowIso(),
  };

  projects[projectIndex] = updatedProject;
  setArray(MOCK_KEYS.projects, projects);
  return updatedProject;
}

export async function deleteProject(projectId: string) {
  requireCurrentMockUserId();

  const projects = getArray(MOCK_KEYS.projects);
  const projectIndex = projects.findIndex(
    (project) => project.id === projectId && !project.deleted_at,
  );

  if (projectIndex < 0) {
    throw new Error('Projeto não encontrado.');
  }

  const deletedAt = nowIso();
  const deletedProject: Project = {
    ...projects[projectIndex],
    updated_at: deletedAt,
    deleted_at: deletedAt,
  };

  projects[projectIndex] = deletedProject;
  setArray(MOCK_KEYS.projects, projects);
  return deletedProject;
}

export const getProjects = listProjects;
