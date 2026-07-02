import {
  optionalTrimmedString,
  requiredTrimmedString,
  requireBodyRecord,
} from './commonValidator.js';

export interface CreateProjectInput {
  name: string;
  description: string | null;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
}

export function validateCreateProject(body: unknown): CreateProjectInput {
  const payload = requireBodyRecord(body);

  return {
    name: requiredTrimmedString(payload.name, 'Nome do projeto', 150),
    description: optionalTrimmedString(payload.description, 'Descrição', 2000) ?? null,
  };
}

export function validateUpdateProject(body: unknown): UpdateProjectInput {
  const payload = requireBodyRecord(body);
  const update: UpdateProjectInput = {};

  if (payload.name !== undefined) {
    update.name = requiredTrimmedString(payload.name, 'Nome do projeto', 150);
  }

  if (payload.description !== undefined) {
    update.description = optionalTrimmedString(
      payload.description,
      'Descrição',
      2000,
    ) ?? null;
  }

  return update;
}
