import type { User } from '@supabase/supabase-js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { AppError } from '../middleware/errorHandler.js';

export async function findAuthUserByEmail(email: string): Promise<User | null> {
  const perPage = 1000;
  let page = 1;

  while (true) {
    const { data, error } = await getSupabaseAdmin().auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new AppError(
        500,
        'INTERNAL_ERROR',
        'Não foi possível consultar usuários no Supabase',
      );
    }

    const user = data.users.find(
      (candidate) => candidate.email?.toLowerCase() === email,
    );

    if (user) {
      return user;
    }

    if (data.users.length < perPage) {
      return null;
    }

    page += 1;
  }
}
