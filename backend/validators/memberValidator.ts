import { AppError } from '../middleware/errorHandler.js';
import { validateEmail } from './commonValidator.js';

export interface AddMemberInput {
  email: string;
}

export function validateAddMember(body: unknown): AddMemberInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Payload inválido');
  }

  return {
    email: validateEmail((body as { email?: unknown }).email),
  };
}
