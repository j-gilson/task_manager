import type { NextFunction, Request, Response } from 'express';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import {
  createSupabaseUserClient,
  getSupabaseClient,
} from '../lib/supabaseClient.js';
import { AppError } from './errorHandler.js';

export interface AuthContext {
  token: string;
  user: User;
  supabase: SupabaseClient;
}

export function extractBearerToken(headerValue: string | undefined): string {
  if (!headerValue) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Token de autenticacao ausente');
  }

  const [scheme, token] = headerValue.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Formato de token invalido');
  }

  return token;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractBearerToken(req.header('authorization'));
    const { data, error } = await getSupabaseClient().auth.getUser(token);

    if (error || !data.user) {
      throw new AppError(401, 'AUTH_REQUIRED', 'Sessao invalida ou expirada');
    }

    req.auth = {
      token,
      user: data.user,
      supabase: createSupabaseUserClient(token),
    };

    next();
  } catch (error) {
    next(error);
  }
}
