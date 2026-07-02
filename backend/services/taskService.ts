import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createTask,
  findActiveTaskById,
  listActiveTasksByProject,
  softDeleteTask,
  updateTask,
} from '../repositories/taskRepository.js';
import { insertTaskHistory, listTaskHistory } from '../repositories/taskHistoryRepository.js';
import { findActiveMember } from '../repositories/projectMemberRepository.js';
import type { ProjectMember, Task, TaskHistory } from '../types/database.js';
import type {
  CreateTaskInput,
  TaskListFilters,
  UpdateTaskInput,
} from '../validators/taskValidator.js';
import { ensureProjectMember, getProject } from './projectService.js';

export interface TaskWithHistory {
  task: Task;
  history: TaskHistory[];
}

function hasOwnField<T extends object>(input: T, field: keyof T): boolean {
  return Object.prototype.hasOwnProperty.call(input, field);
}

async function getTaskOrFail(
  client: SupabaseClient,
  taskId: string,
): Promise<Task> {
  const task = await findActiveTaskById(client, taskId);

  if (!task) {
    throw new AppError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada ou removida');
  }

  return task;
}

async function getActiveMemberOrFail(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<ProjectMember> {
  const member = await findActiveMember(client, projectId, userId);

  if (!member) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Usuário não é membro do projeto',
    );
  }

  return member;
}

async function validateAssignedTo(
  client: SupabaseClient,
  projectId: string,
  assignedTo: string | null | undefined,
): Promise<void> {
  if (!assignedTo) {
    return;
  }

  const member = await findActiveMember(client, projectId, assignedTo);

  if (!member) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Responsável precisa ser membro ativo do projeto',
    );
  }
}

export async function listTasks(
  client: SupabaseClient,
  projectId: string,
  userId: string,
  filters: TaskListFilters,
): Promise<Task[]> {
  await getProject(client, projectId);
  await ensureProjectMember(client, projectId, userId);

  return listActiveTasksByProject(client, projectId, filters);
}

export async function createProjectTask(
  client: SupabaseClient,
  projectId: string,
  userId: string,
  input: CreateTaskInput,
): Promise<Task> {
  await getProject(client, projectId);
  await ensureProjectMember(client, projectId, userId);
  await validateAssignedTo(client, projectId, input.assigned_to);

  return createTask(client, projectId, userId, input);
}

export async function getTaskDetails(
  client: SupabaseClient,
  taskId: string,
  userId: string,
): Promise<TaskWithHistory> {
  const task = await getTaskOrFail(client, taskId);
  await getProject(client, task.project_id);
  await ensureProjectMember(client, task.project_id, userId);

  return {
    task,
    history: await listTaskHistory(client, taskId),
  };
}

export async function getTaskHistory(
  client: SupabaseClient,
  taskId: string,
  userId: string,
): Promise<TaskHistory[]> {
  const task = await getTaskOrFail(client, taskId);
  await getProject(client, task.project_id);
  await ensureProjectMember(client, task.project_id, userId);

  return listTaskHistory(client, taskId);
}

export async function updateProjectTask(
  client: SupabaseClient,
  taskId: string,
  userId: string,
  input: UpdateTaskInput,
): Promise<Task> {
  const task = await getTaskOrFail(client, taskId);
  await getProject(client, task.project_id);
  const member = await getActiveMemberOrFail(client, task.project_id, userId);

  const hasRestrictedChange =
    hasOwnField(input, 'title') ||
    hasOwnField(input, 'description') ||
    hasOwnField(input, 'priority');

  const isOwnerOrCreator = member.role === 'owner' || task.created_by === userId;

  if (hasRestrictedChange && !isOwnerOrCreator) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Apenas o criador ou owner podem editar título, descrição ou prioridade',
    );
  }

  if (hasOwnField(input, 'assigned_to')) {
    await validateAssignedTo(client, task.project_id, input.assigned_to);
  }

  const updated = await updateTask(client, taskId, input);

  if (input.status && input.status !== task.status) {
    await insertTaskHistory({
      task_id: taskId,
      changed_by: userId,
      old_status: task.status,
      new_status: input.status,
    });
  }

  return updated;
}

export async function deleteProjectTask(
  client: SupabaseClient,
  taskId: string,
  userId: string,
): Promise<Task> {
  const task = await getTaskOrFail(client, taskId);
  await getProject(client, task.project_id);
  const member = await getActiveMemberOrFail(client, task.project_id, userId);
  const isOwnerOrCreator = member.role === 'owner' || task.created_by === userId;

  if (!isOwnerOrCreator) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Apenas o criador ou owner podem excluir a tarefa',
    );
  }

  return softDeleteTask(client, taskId);
}
