import type { NextFunction, Request, Response } from 'express';
import { sendSuccess } from './response.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateUuid } from '../validators/commonValidator.js';
import { validateAddMember } from '../validators/memberValidator.js';
import {
  addProjectMemberByEmail,
  listProjectMembers,
  removeProjectMember,
} from '../services/memberService.js';

function getAuth(req: Request) {
  if (!req.auth) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Sessão inválida ou expirada');
  }

  return req.auth;
}

export async function listMembersController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const members = await listProjectMembers(
      auth.supabase,
      projectId,
      auth.user.id,
    );
    sendSuccess(res, 'Membros listados com sucesso', members);
  } catch (error) {
    next(error);
  }
}

export async function addMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const input = validateAddMember(req.body);
    const member = await addProjectMemberByEmail(
      auth.supabase,
      projectId,
      auth.user.id,
      input.email,
    );
    sendSuccess(res, 'Membro adicionado com sucesso', member, 201);
  } catch (error) {
    next(error);
  }
}

export async function removeMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const auth = getAuth(req);
    const projectId = validateUuid(req.params.projectId, 'Projeto');
    const userId = validateUuid(req.params.userId, 'Usuário');
    const member = await removeProjectMember(
      auth.supabase,
      projectId,
      auth.user.id,
      userId,
    );
    sendSuccess(res, 'Membro removido com sucesso', member);
  } catch (error) {
    next(error);
  }
}
