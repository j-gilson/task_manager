import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { signIn, isAuthenticated, isConfigured, authError, clearAuthError } = useAuth();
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

    if (!email.trim() || !password) {
      setMessage('Informe email e senha para entrar.');
      return;
    }

    setSubmitting(true);

    try {
      await signIn({ email: email.trim(), password });
      onNavigate('/dashboard');
    } catch (error) {
      setMessage(getFriendlyErrorMessage(error, 'Não foi possível entrar no sistema.'));
    } finally {
      setSubmitting(false);
    }
  }

  const feedback = message ?? authError;

  return (
    <main className="min-h-screen bg-stone-50 text-slate-950">
      <section className="mx-auto grid min-h-screen w-full max-w-6xl gap-10 px-6 py-8 md:grid-cols-[1fr_420px] md:items-center md:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase text-teal-700">
            Task Manager Colaborativo
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
            Entre para acompanhar projetos e tarefas com clareza.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-700">
            Acompanhe projetos acadêmicos ou de trabalho em um fluxo simples,
            com responsáveis, membros e histórico de mudanças de status.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Login</h2>
            <p className="mt-2 text-sm text-slate-600">
              Use sua conta cadastrada no Supabase Auth.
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
                autoComplete="current-password"
              />
            </label>

            {feedback ? (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
                {feedback}
              </p>
            ) : null}

            <button
              className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              type="submit"
              disabled={submitting || !isConfigured}
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Ainda não tem conta?{' '}
            <button
              className="font-semibold text-teal-700 hover:text-teal-800"
              type="button"
              onClick={() => onNavigate('/register')}
            >
              Criar conta
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
