import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  addProjectMember,
  listProjectMembers,
  removeProjectMember,
} from '../services/memberService';
import { deleteProject, getProject, updateProject } from '../services/projectService';
import type { ProjectFormInput } from '../services/projectService';
import {
  createProjectTask,
  listProjectTasks,
  updateTask,
} from '../services/taskService';
import type { CreateTaskInput, UpdateTaskInput } from '../services/taskService';
import type {
  Project,
  ProjectMemberWithProfile,
  Task,
  TaskPriority,
  TaskStatus,
} from '../types/domain';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

interface ProjectPageProps {
  projectId: string;
  onNavigate: (path: string) => void;
}

interface TaskModalState {
  mode: 'create' | 'edit';
  task: Task | null;
}

const STATUS_COLUMNS: Array<{ status: TaskStatus; label: string }> = [
  { status: 'todo', label: 'A fazer' },
  { status: 'in_progress', label: 'Em andamento' },
  { status: 'done', label: 'Concluídas' },
];

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

function emptyTaskForm(): CreateTaskInput {
  return {
    title: '',
    description: null,
    priority: 'medium',
    assigned_to: null,
  };
}

function taskToForm(task: Task): CreateTaskInput {
  return {
    title: task.title,
    description: task.description ?? '',
    priority: task.priority,
    assigned_to: task.assigned_to,
  };
}

export function ProjectPage({ projectId, onNavigate }: ProjectPageProps) {
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMemberWithProfile[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [taskModal, setTaskModal] = useState<TaskModalState | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormInput>({
    name: '',
    description: null,
  });
  const [taskForm, setTaskForm] = useState<CreateTaskInput>(() => emptyTaskForm());
  const [memberEmail, setMemberEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const currentMember = useMemo(
    () => members.find((member) => member.user_id === user?.id) ?? null,
    [members, user?.id],
  );
  const isOwner = currentMember?.role === 'owner' || project?.owner_id === user?.id;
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

  const loadProject = useCallback(async () => {
    setLoading(true);
    setMessage(null);

    try {
      const [projectData, memberData, taskData] = await Promise.all([
        getProject(projectId),
        listProjectMembers(projectId),
        listProjectTasks(projectId),
      ]);
      setProject(projectData);
      setMembers(memberData);
      setTasks(taskData);
      setProjectForm({
        name: projectData.name,
        description: projectData.description ?? '',
      });
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível carregar o projeto.'),
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  async function reloadTasks() {
    setTasks(await listProjectTasks(projectId));
  }

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  function canEditRestrictedFields(task: Task | null) {
    return !task || isOwner || task.created_by === user?.id;
  }

  function openCreateTaskModal() {
    setTaskForm(emptyTaskForm());
    setTaskModal({ mode: 'create', task: null });
    setMessage(null);
  }

  function openEditTaskModal(task: Task) {
    setTaskForm(taskToForm(task));
    setTaskModal({ mode: 'edit', task });
    setMessage(null);
  }

  async function handleEditProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = {
      name: projectForm.name.trim(),
      description: projectForm.description?.trim()
        ? projectForm.description.trim()
        : null,
    };

    if (!input.name) {
      setMessage('O nome do projeto é obrigatório.');
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const updated = await updateProject(projectId, input);
      setProject(updated);
      setIsEditOpen(false);
      setMessage('Projeto atualizado com sucesso.');
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível atualizar o projeto.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProject() {
    if (!project) {
      return;
    }

    const confirmed = window.confirm(
      `Remover o projeto "${project.name}"? Esta ação faz exclusão lógica.`,
    );

    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await deleteProject(projectId);
      onNavigate('/dashboard');
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível remover o projeto.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = memberEmail.trim();

    if (!email) {
      setMessage('Informe o email do usuário que será adicionado.');
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await addProjectMember(projectId, email);
      setMemberEmail('');
      setIsAddMemberOpen(false);
      setMessage('Membro adicionado com sucesso.');
      setMembers(await listProjectMembers(projectId));
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível adicionar membro.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveMember(member: ProjectMemberWithProfile) {
    const memberName = member.profile?.name || member.user_id;
    const confirmed = window.confirm(`Remover ${memberName} deste projeto?`);

    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await removeProjectMember(projectId, member.user_id);
      setMessage('Membro removido com sucesso.');
      const [memberData, taskData] = await Promise.all([
        listProjectMembers(projectId),
        listProjectTasks(projectId),
      ]);
      setMembers(memberData);
      setTasks(taskData);
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível remover membro.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTaskSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!taskForm.title.trim()) {
      setMessage('O título da tarefa é obrigatório.');
      return;
    }

    const canEditRestricted = canEditRestrictedFields(taskModal?.task ?? null);
    const restrictedInput = {
      title: taskForm.title.trim(),
      description: taskForm.description?.trim() ? taskForm.description.trim() : null,
      priority: taskForm.priority,
    };

    setSubmitting(true);
    setMessage(null);

    try {
      if (taskModal?.mode === 'edit' && taskModal.task) {
        const input: UpdateTaskInput = {
          assigned_to: taskForm.assigned_to,
        };

        if (canEditRestricted) {
          input.title = restrictedInput.title;
          input.description = restrictedInput.description;
          input.priority = restrictedInput.priority;
        }

        await updateTask(taskModal.task.id, input);
        setMessage('Tarefa atualizada com sucesso.');
      } else {
        await createProjectTask(projectId, {
          ...restrictedInput,
          assigned_to: taskForm.assigned_to,
        });
        setMessage('Tarefa criada com sucesso.');
      }

      setTaskModal(null);
      await reloadTasks();
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível salvar a tarefa.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTaskPatch(task: Task, input: UpdateTaskInput) {
    setMessage(null);

    try {
      await updateTask(task.id, input);
      await reloadTasks();
    } catch (error) {
      setMessage(
        getFriendlyErrorMessage(error, 'Não foi possível atualizar a tarefa.'),
      );
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 text-slate-950">
        <p className="text-sm font-medium text-slate-600">Carregando projeto...</p>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-8 text-slate-950">
        <section className="mx-auto w-full max-w-5xl">
          <button
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            type="button"
            onClick={() => onNavigate('/dashboard')}
          >
            Voltar
          </button>
          <p className="mt-6 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {message ?? 'Projeto não encontrado.'}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-8 text-slate-950">
      <section className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              className="mb-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              type="button"
              onClick={() => onNavigate('/dashboard')}
            >
              Voltar
            </button>
            <p className="text-sm font-semibold uppercase text-teal-700">Projeto</p>
            <h1 className="mt-2 text-3xl font-semibold">{project.name}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              {project.description || 'Sem descrição.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              type="button"
              onClick={openCreateTaskModal}
            >
              Nova tarefa
            </button>
            {isOwner ? (
              <>
                <button
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                >
                  Editar projeto
                </button>
                <button
                  className="rounded-md border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-400"
                  type="button"
                  onClick={() => void handleDeleteProject()}
                  disabled={submitting}
                >
                  Remover projeto
                </button>
              </>
            ) : null}
          </div>
        </div>

        {message ? (
          <p className="mt-6 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            {message}
          </p>
        ) : null}

        <section className="mt-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Quadro Kanban</h2>
              <p className="mt-1 text-sm text-slate-600">
                {tasks.length} tarefa{tasks.length === 1 ? '' : 's'} ativa
                {tasks.length === 1 ? '' : 's'} neste projeto
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {STATUS_COLUMNS.map((column) => {
              const columnTasks = tasks.filter((task) => task.status === column.status);

              return (
                <div
                  className="min-h-80 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                  key={column.status}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{column.label}</h3>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {columnTasks.length === 0 ? (
                      <p className="rounded-md border border-dashed border-slate-200 px-3 py-6 text-center text-sm text-slate-500">
                        Nenhuma tarefa nesta coluna.
                      </p>
                    ) : null}

                    {columnTasks.map((task) => (
                      <article
                        className="rounded-lg border border-slate-200 bg-stone-50 p-4"
                        key={task.id}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-semibold">{task.title}</h4>
                            <p className="mt-1 text-xs text-slate-500">
                              Prioridade {PRIORITY_LABELS[task.priority]}
                            </p>
                          </div>
                          <button
                            className="rounded-md px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                            type="button"
                            onClick={() =>
                              onNavigate(`/projects/${projectId}/tasks/${task.id}`)
                            }
                          >
                            Detalhes
                          </button>
                        </div>

                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                          {task.description || 'Sem descrição.'}
                        </p>

                        <div className="mt-4 space-y-3">
                          <label className="block text-xs font-semibold uppercase text-slate-500">
                            Status
                            <select
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm normal-case text-slate-700"
                              value={task.status}
                              onChange={(event) =>
                                void handleTaskPatch(task, {
                                  status: event.target.value as TaskStatus,
                                })
                              }
                            >
                              {STATUS_COLUMNS.map((option) => (
                                <option key={option.status} value={option.status}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-xs font-semibold uppercase text-slate-500">
                            Responsável
                            <select
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm normal-case text-slate-700"
                              value={task.assigned_to ?? ''}
                              onChange={(event) =>
                                void handleTaskPatch(task, {
                                  assigned_to: event.target.value || null,
                                })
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

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            type="button"
                            onClick={() => openEditTaskModal(task)}
                          >
                            Editar
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Membros</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {members.length} pessoa{members.length === 1 ? '' : 's'} neste projeto
                </p>
              </div>

              {isOwner ? (
                <button
                  className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
                  type="button"
                  onClick={() => setIsAddMemberOpen(true)}
                >
                  Adicionar membro
                </button>
              ) : null}
            </div>

            <div className="mt-6 divide-y divide-slate-200">
              {members.map((member) => {
                const isProjectOwner = member.role === 'owner';

                return (
                  <div
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    key={member.id}
                  >
                    <div>
                      <p className="font-semibold">
                        {member.profile?.name || 'Usuário sem nome'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Desde {formatDate(member.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-700">
                        {isProjectOwner ? 'Owner' : 'Membro'}
                      </span>
                      {isOwner && !isProjectOwner ? (
                        <button
                          className="rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-400"
                          type="button"
                          onClick={() => void handleRemoveMember(member)}
                          disabled={submitting}
                        >
                          Remover
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Resumo</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-slate-700">Criado em</dt>
                <dd className="mt-1 text-slate-600">{formatDate(project.created_at)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Seu papel</dt>
                <dd className="mt-1 text-slate-600">
                  {isOwner ? 'Owner' : 'Membro'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">ID</dt>
                <dd className="mt-1 break-all text-slate-600">{project.id}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {isEditOpen ? (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Editar projeto</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Apenas owners podem alterar nome e descrição.
                </p>
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setIsEditOpen(false)}
              >
                Fechar
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleEditProject}>
              <label className="block text-sm font-medium text-slate-700">
                Nome
                <input
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  value={projectForm.name}
                  onChange={(event) =>
                    setProjectForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Descrição
                <textarea
                  className="mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  value={projectForm.description ?? ''}
                  onChange={(event) =>
                    setProjectForm((current) => ({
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
                  onClick={() => setIsEditOpen(false)}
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

      {isAddMemberOpen ? (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Adicionar membro</h2>
                <p className="mt-1 text-sm text-slate-600">
                  O usuário precisa existir no Supabase Auth.
                </p>
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setIsAddMemberOpen(false)}
              >
                Fechar
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleAddMember}>
              <label className="block text-sm font-medium text-slate-700">
                Email
                <input
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  type="email"
                  value={memberEmail}
                  onChange={(event) => setMemberEmail(event.target.value)}
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Adicionando...' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {taskModal ? (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {taskModal.mode === 'create' ? 'Nova tarefa' : 'Editar tarefa'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Status e responsável podem ser alterados por qualquer membro.
                </p>
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setTaskModal(null)}
              >
                Fechar
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleTaskSubmit}>
              {canEditRestrictedFields(taskModal.task) ? (
                <>
                  <label className="block text-sm font-medium text-slate-700">
                    Título
                    <input
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      value={taskForm.title}
                      onChange={(event) =>
                        setTaskForm((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700">
                    Descrição
                    <textarea
                      className="mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      value={taskForm.description ?? ''}
                      onChange={(event) =>
                        setTaskForm((current) => ({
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
                      value={taskForm.priority}
                      onChange={(event) =>
                        setTaskForm((current) => ({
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

              <label className="block text-sm font-medium text-slate-700">
                Responsável
                <select
                  className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  value={taskForm.assigned_to ?? ''}
                  onChange={(event) =>
                    setTaskForm((current) => ({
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

              <div className="flex justify-end gap-3 pt-2">
                <button
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  onClick={() => setTaskModal(null)}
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
