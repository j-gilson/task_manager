import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../middleware/errorHandler.js';
import type { Task } from '../types/database.js';
import type {
  CreateTaskInput,
  TaskListFilters,
  UpdateTaskInput,
} from '../validators/taskValidator.js';

function handleRepositoryError(message: string): never {
  throw new AppError(500, 'INTERNAL_ERROR', message);
}

export async function listActiveTasksByProject(
  client: SupabaseClient,
  projectId: string,
  filters: TaskListFilters,
): Promise<Task[]> {
  let query = client
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.assigned_to) {
    query = query.eq('assigned_to', filters.assigned_to);
  }

  const { data, error } = await query.returns<Task[]>();

  if (error) {
    handleRepositoryError('Não foi possível listar tarefas');
  }

  return data ?? [];
}

export async function findActiveTaskById(
  client: SupabaseClient,
  taskId: string,
): Promise<Task | null> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .is('deleted_at', null)
    .maybeSingle<Task>();

  if (error) {
    handleRepositoryError('Não foi possível buscar tarefa');
  }

  return data;
}

export async function createTask(
  client: SupabaseClient,
  projectId: string,
  createdBy: string,
  input: CreateTaskInput,
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .insert({
      project_id: projectId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      assigned_to: input.assigned_to,
      created_by: createdBy,
    })
    .select('*')
    .single<Task>();

  if (error) {
    handleRepositoryError('Não foi possível criar tarefa');
  }

  return data;
}

export async function updateTask(
  client: SupabaseClient,
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .is('deleted_at', null)
    .select('*')
    .single<Task>();

  if (error) {
    handleRepositoryError('Não foi possível atualizar tarefa');
  }

  return data;
}

export async function softDeleteTask(
  client: SupabaseClient,
  taskId: string,
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .is('deleted_at', null)
    .select('*')
    .single<Task>();

  if (error) {
    handleRepositoryError('Não foi possível excluir tarefa');
  }

  return data;
}

export async function clearAssignedTasksForMember(
  client: SupabaseClient,
  projectId: string,
  userId: string,
): Promise<void> {
  const { error } = await client
    .from('tasks')
    .update({
      assigned_to: null,
      updated_at: new Date().toISOString(),
    })
    .eq('project_id', projectId)
    .eq('assigned_to', userId)
    .is('deleted_at', null);

  if (error) {
    throw new AppError(
      500,
      'INTERNAL_ERROR',
      'Não foi possível limpar tarefas atribuídas ao membro',
    );
  }
}
