import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from '../services/projectService';
import type { ProjectFormInput } from '../services/projectService';
import type { ProjectSummary } from '../types/domain';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

interface ProjectModalState {
  mode: 'create' | 'edit';
  project: ProjectSummary | null;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

function getInitialForm(project: ProjectSummary | null): ProjectFormInput {
  return {
    name: project?.name ?? '',
    description: project?.description ?? '',
  };
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { user, signOut } = useAuth();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [modal, setModal] = useState<ProjectModalState | null>(null);
  const [form, setForm] = useState<ProjectFormInput>(() => getInitialForm(null));

  const displayName = useMemo(() => {
    if (typeof user?.user_metadata.name === 'string' && user.user_metadata.name.trim()) {
      return user.user_metadata.name;
    }

    return user?.email ?? 'usuário';
  }, [user]);

  async function loadProjects() {
    setLoading(true);
    setMessage(null);

    try {
      const data = await listProjects();
      setProjects(data);
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível listar projetos.'),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  function openCreateModal() {
    setForm(getInitialForm(null));
    setModal({ mode: 'create', project: null });
    setMessage(null);
  }

  function openEditModal(project: ProjectSummary) {
    setForm(getInitialForm(project));
    setModal({ mode: 'edit', project });
    setMessage(null);
  }

  async function handleProjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const input = {
      name: form.name.trim(),
      description: form.description?.trim() ? form.description.trim() : null,
    };

    if (!input.name) {
      setMessage('O nome do projeto é obrigatório.');
      return;
    }

    setSubmitting(true);

    try {
      if (modal?.mode === 'edit' && modal.project) {
        await updateProject(modal.project.id, input);
        setMessage('Projeto atualizado com sucesso.');
      } else {
        await createProject(input);
        setMessage('Projeto criado com sucesso.');
      }

      setModal(null);
      await loadProjects();
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível salvar o projeto.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(project: ProjectSummary) {
    const confirmed = window.confirm(
      `Remover o projeto "${project.name}"? Esta ação faz exclusão lógica.`,
    );

    if (!confirmed) {
      return;
    }

    setMessage(null);

    try {
      await deleteProject(project.id);
      setMessage('Projeto removido com sucesso.');
      await loadProjects();
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível remover o projeto.'),
      );
    }
  }

  async function handleLogout() {
    setLogoutLoading(true);

    try {
      await signOut();
      onNavigate('/login');
    } finally {
      setLogoutLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-8 text-slate-950">
      <section className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-teal-700">
              Task Manager Colaborativo
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Projetos</h1>
            <p className="mt-2 text-sm text-slate-600">Olá, {displayName}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              type="button"
              onClick={openCreateModal}
            >
              Novo projeto
            </button>
            <button
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400"
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              {logoutLoading ? 'Saindo...' : 'Sair'}
            </button>
          </div>
        </div>

        {message ? (
          <p className="mt-6 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            {message}
          </p>
        ) : null}

        {loading ? (
          <p className="mt-8 text-sm text-slate-600">Carregando projetos...</p>
        ) : null}

        {!loading && projects.length === 0 ? (
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Nenhum projeto ativo</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Crie o primeiro projeto para começar a organizar tarefas e membros.
            </p>
            <button
              className="mt-5 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              type="button"
              onClick={openCreateModal}
            >
              Criar projeto
            </button>
          </div>
        ) : null}

        {!loading && projects.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const isOwner = project.role === 'owner';

              return (
                <article
                  className="flex min-h-56 flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                  key={project.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold">{project.name}</h2>
                      <p className="mt-1 text-xs font-semibold uppercase text-teal-700">
                        {isOwner ? 'Owner' : 'Membro'}
                      </p>
                    </div>
                    <span className="text-xs text-slate-500">
                      {formatDate(project.created_at)}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                    {project.description || 'Sem descrição.'}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                      type="button"
                      onClick={() => onNavigate(`/projects/${project.id}`)}
                    >
                      Abrir
                    </button>
                    {isOwner ? (
                      <>
                        <button
                          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                          type="button"
                          onClick={() => openEditModal(project)}
                        >
                          Editar
                        </button>
                        <button
                          className="rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                          type="button"
                          onClick={() => void handleDelete(project)}
                        >
                          Remover
                        </button>
                      </>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>

      {modal ? (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {modal.mode === 'create' ? 'Novo projeto' : 'Editar projeto'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Nome é obrigatório. Descrição pode ficar vazia.
                </p>
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setModal(null)}
              >
                Fechar
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleProjectSubmit}>
              <label className="block text-sm font-medium text-slate-700">
                Nome
                <input
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Descrição
                <textarea
                  className="mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  value={form.description ?? ''}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  onClick={() => setModal(null)}
                >
                  Cancelar
                </button>
                <button
                  className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
