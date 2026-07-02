# Data Model — Task Manager Colaborativo Mock Local

O schema completo esta em `docs/schema.md` e
`specs/001-gestao-tarefas-projetos/schema.md`.

## MockUser

Representa um usuario cadastrado localmente.

- `id`: UUID ficticio
- `email`: email normalizado
- `password`: senha mock local
- `name`: nome exibido
- `created_at`: data ISO

## MockSession

Representa a sessao ficticia ativa.

- `access_token`: token ficticio
- `refresh_token`: token ficticio
- `expires_in` e `expires_at`: simulacao de expiracao
- `user`: dados minimos do usuario autenticado

## Project

Projeto colaborativo.

- Owner e definido por `owner_id`.
- Soft delete usa `deleted_at`.
- Projeto ativo aparece apenas para owner ou membro ativo.

## ProjectMember

Vinculo entre usuario e projeto.

- `role`: `owner` ou `member`.
- Owner e criado automaticamente junto com o projeto.
- Remocao usa `deleted_at`.

## Task

Tarefa do quadro Kanban.

- Status: `todo`, `in_progress`, `done`.
- Prioridade: `low`, `medium`, `high`.
- Criador fica em `created_by`.
- Responsavel opcional fica em `assigned_to`.

## TaskHistory

Registro de transicao real de status.

- Criado apenas em `updateTask` quando `status` muda.
- Criacao inicial de tarefa nao gera historico.
