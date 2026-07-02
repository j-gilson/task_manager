import type { NextFunction, Request, Response } from 'express';
import { sendError } from '../controllers/response.js';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response {
  void _next;

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message);
  }

  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Erro interno do servidor');
}
