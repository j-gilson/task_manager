import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { signUp, isAuthenticated, isConfigured, authError, clearAuthError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      onNavigate('/dashboard');
    }
  }, [isAuthenticated, onNavigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    clearAuthError();

    if (!name.trim() || !email.trim() || !password) {
      setMessage('Informe nome, email e senha para criar sua conta.');
      return;
    }

    if (password.length < 6) {
      setMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setSubmitting(true);

    try {
      const hasSession = await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (hasSession) {
        onNavigate('/dashboard');
        return;
      }

      setMessage('Cadastro criado. Verifique seu email antes de fazer login.');
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível criar sua conta.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const feedback = message ?? authError;
  const isSuccessMessage = message?.startsWith('Cadastro criado') ?? false;

  return (
    <main className="min-h-screen bg-stone-50 text-slate-950">
      <section className="mx-auto grid min-h-screen w-full max-w-6xl gap-10 px-6 py-8 md:grid-cols-[1fr_420px] md:items-center md:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase text-teal-700">
            Task Manager Colaborativo
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
            Crie sua conta para organizar projetos em equipe.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-700">
            O cadastro usa Supabase Auth, envia o nome como metadata e deixa a
            senha sob responsabilidade da própria plataforma de autenticação.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Cadastro</h2>
            <p className="mt-2 text-sm text-slate-600">
              Informe seus dados para criar o perfil inicial.
            </p>
          </div>

          {!isConfigured ? (
            <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no frontend
              para habilitar autenticação.
            </div>
          ) : null}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-700">
              Nome
              <input
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Email
              <input
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Senha
              <input
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
              />
            </label>

            {feedback ? (
              <p
                className={`rounded-md px-3 py-2 text-sm ${
                  isSuccessMessage
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
                role="alert"
              >
                {feedback}
              </p>
            ) : null}

            <button
              className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              type="submit"
              disabled={submitting || !isConfigured}
            >
              {submitting ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Já tem conta?{' '}
            <button
              className="font-semibold text-teal-700 hover:text-teal-800"
              type="button"
              onClick={() => onNavigate('/login')}
            >
              Entrar
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
