import type { TaskPriority, TaskStatus } from '../types/database.js';
import {
  optionalTrimmedString,
  requiredTrimmedString,
  requireBodyRecord,
  validateUuid,
} from './commonValidator.js';
import { AppError } from '../middleware/errorHandler.js';

const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];
const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export interface CreateTaskInput {
  title: string;
  description: string | null;
  priority: TaskPriority;
  assigned_to: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  status?: TaskStatus;
  assigned_to?: string | null;
}

export interface TaskListFilters {
  status?: TaskStatus;
  assigned_to?: string;
}

function validateTaskStatus(value: unknown): TaskStatus {
  if (typeof value !== 'string' || !TASK_STATUSES.includes(value as TaskStatus)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Status inválido');
  }

  return value as TaskStatus;
}

function validateTaskPriority(value: unknown): TaskPriority {
  if (
    typeof value !== 'string' ||
    !TASK_PRIORITIES.includes(value as TaskPriority)
  ) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Prioridade inválida');
  }

  return value as TaskPriority;
}

function validateNullableUserId(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return validateUuid(value, 'Responsável');
}

export function validateCreateTask(body: unknown): CreateTaskInput {
  const payload = requireBodyRecord(body);

  return {
    title: requiredTrimmedString(payload.title, 'Título da tarefa', 200),
    description: optionalTrimmedString(payload.description, 'Descrição', 4000) ?? null,
    priority:
      payload.priority === undefined
        ? 'medium'
        : validateTaskPriority(payload.priority),
    assigned_to: validateNullableUserId(payload.assigned_to),
  };
}

export function validateUpdateTask(body: unknown): UpdateTaskInput {
  const payload = requireBodyRecord(body);
  const update: UpdateTaskInput = {};

  if (payload.title !== undefined) {
    update.title = requiredTrimmedString(payload.title, 'Título da tarefa', 200);
  }

  if (payload.description !== undefined) {
    update.description =
      optionalTrimmedString(payload.description, 'Descrição', 4000) ?? null;
  }

  if (payload.priority !== undefined) {
    update.priority = validateTaskPriority(payload.priority);
  }

  if (payload.status !== undefined) {
    update.status = validateTaskStatus(payload.status);
  }

  if (payload.assigned_to !== undefined) {
    update.assigned_to = validateNullableUserId(payload.assigned_to);
  }

  return update;
}

export function validateTaskListFilters(query: Record<string, unknown>): TaskListFilters {
  const filters: TaskListFilters = {};

  if (query.status !== undefined) {
    filters.status = validateTaskStatus(query.status);
  }

  const assignedTo = query.assigned_to ?? query.assignedTo;

  if (assignedTo !== undefined && assignedTo !== '') {
    filters.assigned_to = validateUuid(assignedTo, 'Responsável');
  }

  return filters;
}
