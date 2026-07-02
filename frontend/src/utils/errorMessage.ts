export function getFriendlyErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  const message = error.message.trim();
  const normalized = message.toLowerCase();

  if (!message) {
    return fallback;
  }

  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('networkerror') ||
    normalized.includes('load failed')
  ) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  }

  if (normalized.includes('invalid login credentials')) {
    return 'Email ou senha inválidos.';
  }

  if (normalized.includes('user already registered')) {
    return 'Já existe uma conta com este email.';
  }

  if (normalized.includes('email not confirmed')) {
    return 'Confirme seu email antes de entrar.';
  }

  if (normalized.includes('password should be at least')) {
    return 'A senha deve atender ao tamanho mínimo exigido pelo Supabase.';
  }

  if (normalized.includes('jwt') || normalized.includes('session')) {
    return 'Sessão expirada. Faça login novamente.';
  }

  return message;
}
