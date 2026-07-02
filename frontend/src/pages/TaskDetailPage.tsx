import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { listProjectMembers } from '../services/memberService';
import {
  deleteTask,
  getTaskDetails,
  updateTask,
} from '../services/taskService';
import type { UpdateTaskInput } from '../services/taskService';
import type {
  ProjectMemberWithProfile,
  Task,
  TaskHistory,
  TaskPriority,
  TaskStatus,
} from '../types/domain';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

interface TaskDetailPageProps {
  projectId: string;
  taskId: string;
  onNavigate: (path: string) => void;
}

interface TaskDetailForm {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigned_to: string | null;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'A fazer',
  in_progress: 'Em andamento',
  done: 'Concluída',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function emptyForm(): TaskDetailForm {
  return {
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    assigned_to: null,
  };
}

function taskToForm(task: Task): TaskDetailForm {
  return {
    title: task.title,
    description: task.description ?? '',
    priority: task.priority,
    status: task.status,
    assigned_to: task.assigned_to,
  };
}

export function TaskDetailPage({
  projectId,
  taskId,
  onNavigate,
}: TaskDetailPageProps) {
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [history, setHistory] = useState<TaskHistory[]>([]);
  const [members, setMembers] = useState<ProjectMemberWithProfile[]>([]);
  const [form, setForm] = useState(() => emptyForm());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const currentMember = useMemo(
    () => members.find((member) => member.user_id === user?.id) ?? null,
    [members, user?.id],
  );
  const isOwner = currentMember?.role === 'owner';
  const canEditRestrictedFields = Boolean(task && (isOwner || task.created_by === user?.id));
  const memberNameById = useMemo(
    () =>
      new Map(
        members.map((member) => [
          member.user_id,
          member.profile?.name || 'Usuário sem nome',
        ]),
      ),
    [members],
  );

  const loadTask = useCallback(async () => {
    setLoading(true);
    setMessage(null);

    try {
      const [details, memberData] = await Promise.all([
        getTaskDetails(taskId),
        listProjectMembers(projectId),
      ]);
      setTask(details.task);
      setHistory(details.history);
      setMembers(memberData);
      setForm(taskToForm(details.task));
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível carregar a tarefa.'),
      );
    } finally {
      setLoading(false);
    }
  }, [projectId, taskId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!task) {
      return;
    }

    if (canEditRestrictedFields && !form.title.trim()) {
      setMessage('O título da tarefa é obrigatório.');
      return;
    }

    const input: UpdateTaskInput = {
      status: form.status,
      assigned_to: form.assigned_to,
    };

    if (canEditRestrictedFields) {
      input.title = form.title.trim();
      input.description = form.description.trim() ? form.description.trim() : null;
      input.priority = form.priority;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const updated = await updateTask(task.id, input);
      const refreshed = await getTaskDetails(updated.id);
      setTask(refreshed.task);
      setHistory(refreshed.history);
      setForm(taskToForm(refreshed.task));
      setMessage('Tarefa atualizada com sucesso.');
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível atualizar a tarefa.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!task) {
      return;
    }

    const confirmed = window.confirm(
      `Remover a tarefa "${task.title}"? Esta ação faz exclusão lógica.`,
    );

    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await deleteTask(task.id);
      onNavigate(`/projects/${projectId}`);
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível remover a tarefa.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 text-slate-950">
        <p className="text-sm font-medium text-slate-600">Carregando tarefa...</p>
      </main>
    );
  }

  if (!task) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-8 text-slate-950">
        <section className="mx-auto w-full max-w-5xl">
          <button
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            type="button"
            onClick={() => onNavigate(`/projects/${projectId}`)}
          >
            Voltar
          </button>
          <p className="mt-6 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {message ?? 'Tarefa não encontrada.'}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-8 text-slate-950">
      <section className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              className="mb-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              type="button"
              onClick={() => onNavigate(`/projects/${projectId}`)}
            >
              Voltar
            </button>
            <p className="text-sm font-semibold uppercase text-teal-700">Tarefa</p>
            <h1 className="mt-2 text-3xl font-semibold">{task.title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              {task.description || 'Sem descrição.'}
            </p>
          </div>

          {(canEditRestrictedFields || isOwner) ? (
            <button
              className="rounded-md border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-400"
              type="button"
              onClick={() => void handleDelete()}
              disabled={submitting}
            >
              Remover tarefa
            </button>
          ) : null}
        </div>

        {message ? (
          <p className="mt-6 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            {message}
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Editar tarefa</h2>
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              {canEditRestrictedFields ? (
                <>
                  <label className="block text-sm font-medium text-slate-700">
                    Título
                    <input
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      value={form.title}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700">
                    Descrição
                    <textarea
                      className="mt-2 min-h-32 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      value={form.description}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700">
                    Prioridade
                    <select
                      className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      value={form.priority}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          priority: event.target.value as TaskPriority,
                        }))
                      }
                    >
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta</option>
                    </select>
                  </label>
                </>
              ) : (
                <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  Apenas criador ou owner podem editar título, descrição e
                  prioridade.
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Status
                  <select
                    className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    value={form.status}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        status: event.target.value as TaskStatus,
                      }))
                    }
                  >
                    <option value="todo">A fazer</option>
                    <option value="in_progress">Em andamento</option>
                    <option value="done">Concluída</option>
                  </select>
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Responsável
                  <select
                    className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    value={form.assigned_to ?? ''}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        assigned_to: event.target.value || null,
                      }))
                    }
                  >
                    <option value="">Sem responsável</option>
                    {members.map((member) => (
                      <option key={member.user_id} value={member.user_id}>
                        {memberNameById.get(member.user_id)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Salvando...' : 'Salvar alterações'}
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-6">
            <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Resumo</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="font-semibold text-slate-700">Status</dt>
                  <dd className="mt-1 text-slate-600">{STATUS_LABELS[task.status]}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Prioridade</dt>
                  <dd className="mt-1 text-slate-600">
                    {PRIORITY_LABELS[task.priority]}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Responsável</dt>
                  <dd className="mt-1 text-slate-600">
                    {task.assigned_to
                      ? memberNameById.get(task.assigned_to) ?? task.assigned_to
                      : 'Sem responsável'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Criador</dt>
                  <dd className="mt-1 text-slate-600">
                    {memberNameById.get(task.created_by) ?? task.created_by}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Histórico</h2>
              {history.length === 0 ? (
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  Nenhuma mudança real de status registrada.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {history.map((item) => (
                    <div className="border-l-2 border-teal-700 pl-4" key={item.id}>
                      <p className="text-sm font-semibold text-slate-800">
                        {item.old_status
                          ? `${STATUS_LABELS[item.old_status]} para ${STATUS_LABELS[item.new_status]}`
                          : `Novo status: ${STATUS_LABELS[item.new_status]}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(item.changed_at)} por{' '}
                        {memberNameById.get(item.changed_by) ?? item.changed_by}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
