import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { AppError } from '../middleware/errorHandler.js';
import type { TaskHistory, TaskStatus } from '../types/database.js';

function handleRepositoryError(message: string): never {
  throw new AppError(500, 'INTERNAL_ERROR', message);
}

export async function listTaskHistory(
  client: SupabaseClient,
  taskId: string,
): Promise<TaskHistory[]> {
  const { data, error } = await client
    .from('task_history')
    .select('*')
    .eq('task_id', taskId)
    .order('changed_at', { ascending: true })
    .returns<TaskHistory[]>();

  if (error) {
    handleRepositoryError('Não foi possível listar histórico da tarefa');
  }

  return data ?? [];
}

export async function insertTaskHistory(input: {
  task_id: string;
  changed_by: string;
  old_status: TaskStatus;
  new_status: TaskStatus;
}): Promise<TaskHistory> {
  const { data, error } = await getSupabaseAdmin()
    .from('task_history')
    .insert(input)
    .select('*')
    .single<TaskHistory>();

  if (error) {
    handleRepositoryError('Não foi possível registrar histórico da tarefa');
  }

  return data;
}
