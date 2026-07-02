import type { NextFunction, Request, Response } from 'express';
import { sendSuccess } from './response.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateUuid } from '../validators/commonValidator.js';
import {
  validateCreateProject,
  validateUpdateProject,
} from '../validators/projectValidator.js';
import {
  createProjectWithOwner,
  deleteProjectAsOwner,
  getProject,
  listProjects,
  updateProjectAsOwner,
} from '../services/projectService.js';

function getAuth(req: Request) {
  if (!req.auth) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Sessão inválida ou expirada');
  }

  return req.auth;
}

export async function listProjectsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projects = await listProjects(auth.supabase, auth.user.id);
    sendSuccess(res, 'Projetos listados com sucesso', projects);
  } catch (error) {
    next(error);
  }
}

export async function getProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const project = await getProject(auth.supabase, projectId);
    sendSuccess(res, 'Projeto encontrado com sucesso', project);
  } catch (error) {
    next(error);
  }
}

export async function createProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const input = validateCreateProject(req.body);
    const project = await createProjectWithOwner(
      auth.supabase,
      auth.user.id,
      input,
    );
    sendSuccess(res, 'Projeto criado com sucesso', project, 201);
  } catch (error) {
    next(error);
  }
}

export async function updateProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const input = validateUpdateProject(req.body);
    const project = await updateProjectAsOwner(
      auth.supabase,
      projectId,
      auth.user.id,
      input,
    );
    sendSuccess(res, 'Projeto atualizado com sucesso', project);
  } catch (error) {
    next(error);
  }
}

export async function deleteProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const project = await deleteProjectAsOwner(
      auth.supabase,
      projectId,
      auth.user.id,
    );
    sendSuccess(res, 'Projeto removido com sucesso', project);
  } catch (error) {
    next(error);
  }
}
