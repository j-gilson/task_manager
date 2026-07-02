import type {
  Task,
  TaskHistory,
  TaskPriority,
  TaskStatus,
  TaskWithHistory,
} from '../types/domain';
import {
  createId,
  getArray,
  MOCK_KEYS,
  nowIso,
  requireCurrentMockUserId,
  setArray,
} from './mockStorage';

export interface TaskListFilters {
  status?: TaskStatus;
  assigned_to?: string;
}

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

function getActiveTasks() {
  return getArray(MOCK_KEYS.tasks).filter((task) => !task.deleted_at);
}

export async function listProjectTasks(projectId: string, filters?: TaskListFilters) {
  requireCurrentMockUserId();

  return getActiveTasks().filter((task) => {
    if (task.project_id !== projectId) {
      return false;
    }

    if (filters?.status && task.status !== filters.status) {
      return false;
    }

    if (filters?.assigned_to && task.assigned_to !== filters.assigned_to) {
      return false;
    }

    return true;
  });
}

export async function createProjectTask(projectId: string, input: CreateTaskInput) {
  const currentUserId = requireCurrentMockUserId();
  const createdAt = nowIso();
  const task: Task = {
    id: createId(),
    project_id: projectId,
    title: input.title,
    description: input.description,
    status: 'todo',
    priority: input.priority,
    assigned_to: input.assigned_to,
    created_by: currentUserId,
    created_at: createdAt,
    updated_at: createdAt,
    deleted_at: null,
  };

  setArray(MOCK_KEYS.tasks, [...getArray(MOCK_KEYS.tasks), task]);
  return task;
}

export async function getTaskDetails(taskId: string) {
  requireCurrentMockUserId();

  const task = getActiveTasks().find((item) => item.id === taskId);

  if (!task) {
    throw new Error('Tarefa não encontrada.');
  }

  const details: TaskWithHistory = {
    task,
    history: await getTaskHistory(taskId),
  };

  return details;
}

export async function getTaskHistory(taskId: string) {
  requireCurrentMockUserId();

  return getArray(MOCK_KEYS.taskHistory)
    .filter((history) => history.task_id === taskId)
    .sort(
      (left, right) =>
        new Date(left.changed_at).getTime() - new Date(right.changed_at).getTime(),
    );
}

export async function updateTask(taskId: string, input: UpdateTaskInput) {
  const currentUserId = requireCurrentMockUserId();
  const updatedAt = nowIso();
  const tasks = getArray(MOCK_KEYS.tasks);
  const taskIndex = tasks.findIndex((task) => task.id === taskId && !task.deleted_at);

  if (taskIndex < 0) {
    throw new Error('Tarefa não encontrada.');
  }

  const task = tasks[taskIndex];
  let historyEntry: TaskHistory | null = null;
  const nextStatus = input.status ?? task.status;

  const updatedTask: Task = {
    ...task,
    title: input.title ?? task.title,
    description:
      Object.prototype.hasOwnProperty.call(input, 'description')
        ? input.description ?? null
        : task.description,
    priority: input.priority ?? task.priority,
    status: nextStatus,
    assigned_to:
      Object.prototype.hasOwnProperty.call(input, 'assigned_to')
        ? input.assigned_to ?? null
        : task.assigned_to,
    updated_at: updatedAt,
  };

  if (input.status && input.status !== task.status) {
    historyEntry = {
      id: createId(),
      task_id: task.id,
      changed_by: currentUserId,
      old_status: task.status,
      new_status: input.status,
      changed_at: updatedAt,
    };
  }

  tasks[taskIndex] = updatedTask;
  setArray(MOCK_KEYS.tasks, tasks);

  if (historyEntry) {
    setArray(MOCK_KEYS.taskHistory, [
      ...getArray(MOCK_KEYS.taskHistory),
      historyEntry,
    ]);
  }

  return updatedTask;
}

export async function deleteTask(taskId: string) {
  requireCurrentMockUserId();

  const tasks = getArray(MOCK_KEYS.tasks);
  const taskIndex = tasks.findIndex((task) => task.id === taskId && !task.deleted_at);

  if (taskIndex < 0) {
    throw new Error('Tarefa não encontrada.');
  }

  const deletedAt = nowIso();
  const deletedTask: Task = {
    ...tasks[taskIndex],
    updated_at: deletedAt,
    deleted_at: deletedAt,
  };

  tasks[taskIndex] = deletedTask;
  setArray(MOCK_KEYS.tasks, tasks);
  return deletedTask;
}

export const getProjectTasks = listProjectTasks;
export const createTask = createProjectTask;
