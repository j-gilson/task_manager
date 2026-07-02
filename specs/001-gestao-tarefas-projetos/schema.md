# Schema — Task Manager Colaborativo Mock Local

Documento da etapa **Specify/Schema** do fluxo Spec Kit. Define a estrutura de
dados usada pela versao final mock local, persistida no `localStorage` do
navegador.

## 1. Visao Geral

A aplicacao usa as entidades definidas em `frontend/src/types/domain.ts` e uma
camada auxiliar em `frontend/src/services/mockStorage.ts`.

Nao existe banco externo, SQL, RLS ou migracao obrigatoria para a entrega final.
Cada navegador possui sua propria base local.

## 2. Chaves de localStorage

| Chave | Tipo | Finalidade |
| --- | --- | --- |
| `task-manager:mock:users` | `MockUser[]` | Usuarios cadastrados localmente |
| `task-manager:mock:session` | `MockSession` ou ausente | Sessao ficticia ativa |
| `task-manager:mock:projects` | `Project[]` | Projetos criados |
| `task-manager:mock:members` | `ProjectMember[]` | Vinculos entre usuarios e projetos |
| `task-manager:mock:tasks` | `Task[]` | Tarefas dos projetos |
| `task-manager:mock:task-history` | `TaskHistory[]` | Historico de mudancas reais de status |

Todas as chaves de array devem ser inicializadas com `[]` quando ausentes.

## 3. Tipos

### MockUser

```typescript
interface MockUser {
  id: string;
  email: string;
  password: string;
  name: string;
  created_at: string;
}
```

### MockSession

```typescript
interface MockSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
  token_type: 'bearer';
  user: {
    id: string;
    email: string;
    user_metadata: {
      name: string;
    };
    app_metadata: Record<string, never>;
    aud: 'authenticated';
    created_at: string;
  };
}
```

### Tipos de dominio

```typescript
export type MemberRole = 'owner' | 'member';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: MemberRole;
  created_at: string;
  deleted_at: string | null;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface TaskHistory {
  id: string;
  task_id: string;
  changed_by: string;
  old_status: TaskStatus | null;
  new_status: TaskStatus;
  changed_at: string;
}
```

## 4. Relacionamentos

- `Project.owner_id` referencia `MockUser.id`.
- `ProjectMember.project_id` referencia `Project.id`.
- `ProjectMember.user_id` referencia `MockUser.id`.
- `Task.project_id` referencia `Project.id`.
- `Task.assigned_to` referencia `MockUser.id` ou `null`.
- `Task.created_by` referencia `MockUser.id`.
- `TaskHistory.task_id` referencia `Task.id`.
- `TaskHistory.changed_by` referencia `MockUser.id`.

## 5. Invariantes

- IDs sao gerados com `crypto.randomUUID()`.
- Datas sao strings ISO geradas com `new Date().toISOString()`.
- Projetos, membros e tarefas ativos possuem `deleted_at = null`.
- Registros removidos logicamente possuem `deleted_at` preenchido.
- Projetos ativos listados devem ter owner ou membro ativo igual ao usuario
  logado.
- O criador de um projeto sempre recebe um `ProjectMember` com `role = owner`.
- Criacao de tarefa usa status inicial `todo`.
- Criacao de tarefa nao cria `TaskHistory`.
- `TaskHistory` e criado somente quando `Task.status` muda de fato.

## 6. Mapeamento de Requisitos

| RF | Entidades/Chaves | Garantia |
| --- | --- | --- |
| RF-001/RF-002 | `MockUser`, `MockSession` | `authService.ts` |
| RF-003/RF-004 | `Project`, `ProjectMember` | `projectService.ts` |
| RF-005/RF-016 | `ProjectMember` | `memberService.ts` |
| RF-008/RF-014 | `Task` | `taskService.ts` |
| RF-010/RF-012 | `TaskHistory` | registro automatico em `updateTask` |

## 7. Limites Conhecidos

- Dados ficam restritos ao navegador/dispositivo.
- Limpar dados do navegador apaga a base local.
- Nao ha criptografia real de senha; este comportamento e aceitavel apenas por
  se tratar de mock academico local.
- Nao ha concorrencia entre multiplos usuarios reais em navegadores diferentes.

**Versao:** 2.0.0
**Status:** Aprovado para a entrega mock local
