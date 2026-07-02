import { AppError } from '../middleware/errorHandler.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requireBodyRecord(body: unknown): Record<string, unknown> {
  if (!isRecord(body)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Payload inválido');
  }

  return body;
}

export function optionalTrimmedString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  if (typeof value !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `${fieldName} deve ser texto`);
  }

  const trimmed = value.trim();

  if (trimmed.length > maxLength) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName} deve ter no máximo ${maxLength} caracteres`,
    );
  }

  return trimmed.length > 0 ? trimmed : null;
}

export function requiredTrimmedString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string {
  const trimmed = optionalTrimmedString(value, fieldName, maxLength);

  if (!trimmed) {
    throw new AppError(400, 'VALIDATION_ERROR', `${fieldName} é obrigatório`);
  }

  return trimmed;
}

export function validateUuid(value: unknown, fieldName: string): string {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', `${fieldName} inválido`);
  }

  return value;
}

export function validateEmail(value: unknown): string {
  if (typeof value !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email é obrigatório');
  }

  const email = value.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email inválido');
  }

  return email;
}
