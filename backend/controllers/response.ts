import type { Response } from 'express';

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta: Record<string, unknown> | null;
}

export interface ApiFailure {
  success: false;
  message: string;
  data: null;
  code: string;
}

export function sendSuccess<T>(
  res: Response,
  message: string,
  data: T,
  statusCode = 200,
  meta: Record<string, unknown> | null = null,
): Response<ApiSuccess<T>> {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
): Response<ApiFailure> {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    code,
  });
}
