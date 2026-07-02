# Local Storage Contract — Task Manager Colaborativo

Este contrato substitui o contrato REST na versao mock local.

## Chaves

- `task-manager:mock:users`
- `task-manager:mock:session`
- `task-manager:mock:projects`
- `task-manager:mock:members`
- `task-manager:mock:tasks`
- `task-manager:mock:task-history`

## Garantias

- Chaves de colecao armazenam arrays JSON.
- Chave de sessao armazena um objeto de sessao ficticia ou fica ausente.
- Servicos inicializam arrays ausentes com `[]`.
- Servicos removem sessao invalida.
- Entidades respeitam `frontend/src/types/domain.ts`.

## Operacoes Publicas Esperadas

- `signUpWithEmail`, `signInWithEmail`, `signOutCurrentUser`, `getCurrentSession`
- `listProjects`, `getProject`, `createProject`, `updateProject`, `deleteProject`
- `listProjectMembers`, `addProjectMember`, `removeProjectMember`
- `listProjectTasks`, `createProjectTask`, `getTaskDetails`, `getTaskHistory`,
  `updateTask`, `deleteTask`
