import type { NextFunction, Request, Response } from 'express';
import { sendSuccess } from './response.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateUuid } from '../validators/commonValidator.js';
import {
  validateCreateTask,
  validateTaskListFilters,
  validateUpdateTask,
} from '../validators/taskValidator.js';
import {
  createProjectTask,
  deleteProjectTask,
  getTaskDetails,
  getTaskHistory,
  listTasks,
  updateProjectTask,
} from '../services/taskService.js';

function getAuth(req: Request) {
  if (!req.auth) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Sessão inválida ou expirada');
  }

  return req.auth;
}

export async function listTasksController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const filters = validateTaskListFilters(req.query);
    const tasks = await listTasks(auth.supabase, projectId, auth.user.id, filters);
    sendSuccess(res, 'Tarefas listadas com sucesso', tasks);
  } catch (error) {
    next(error);
  }
}

export async function createTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const input = validateCreateTask(req.body);
    const task = await createProjectTask(
      auth.supabase,
      projectId,
      auth.user.id,
      input,
    );
    sendSuccess(res, 'Tarefa criada com sucesso', task, 201);
  } catch (error) {
    next(error);
  }
}

export async function getTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const taskId = validateUuid(req.params.taskId, 'Tarefa');
    const details = await getTaskDetails(auth.supabase, taskId, auth.user.id);
    sendSuccess(res, 'Tarefa encontrada com sucesso', details);
  } catch (error) {
    next(error);
  }
}

export async function updateTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const taskId = validateUuid(req.params.taskId, 'Tarefa');
    const input = validateUpdateTask(req.body);
    const task = await updateProjectTask(auth.supabase, taskId, auth.user.id, input);
    sendSuccess(res, 'Tarefa atualizada com sucesso', task);
  } catch (error) {
    next(error);
  }
}

export async function deleteTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const taskId = validateUuid(req.params.taskId, 'Tarefa');
    const task = await deleteProjectTask(auth.supabase, taskId, auth.user.id);
    sendSuccess(res, 'Tarefa removida com sucesso', task);
  } catch (error) {
    next(error);
  }
}

export async function listTaskHistoryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const taskId = validateUuid(req.params.taskId, 'Tarefa');
    const history = await getTaskHistory(auth.supabase, taskId, auth.user.id);
    sendSuccess(res, 'Histórico listado com sucesso', history);
  } catch (error) {
    next(error);
  }
}
