# Tasks — Task Manager Colaborativo Mock Local

Documento da etapa **Tasks** do fluxo Spec Kit. Organiza o roadmap de
implementacao da versao final offline com `localStorage`.

## FASE 0 — Artefatos SDD/Spec Kit

- [x] T001 Atualizar `.specify/memory/constitution.md` para modo mock local.
- [x] T002 Atualizar `docs/constitution.md` para modo mock local.
- [x] T003 Atualizar `specs/001-gestao-tarefas-projetos/spec.md` com requisitos offline.
- [x] T004 Atualizar `docs/spec.md` com requisitos offline.
- [x] T005 Atualizar `docs/schema.md` com schema de `localStorage`.
- [x] T006 Criar `specs/001-gestao-tarefas-projetos/schema.md`.
- [x] T007 Atualizar `specs/001-gestao-tarefas-projetos/plan.md`.
- [x] T008 Atualizar `docs/plan.md`.

## FASE 1 — Persistencia Mock Local

- [x] T009 Criar `frontend/src/services/mockStorage.ts`.
- [x] T010 Refatorar `frontend/src/services/authService.ts` para cadastro, login, logout e sessao ficticia.
- [x] T011 Refatorar `frontend/src/services/projectService.ts` para projetos em `localStorage`.
- [x] T012 Refatorar `frontend/src/services/memberService.ts` para membros em `localStorage`.
- [x] T013 Refatorar `frontend/src/services/taskService.ts` para tarefas e historico em `localStorage`.
- [x] T014 Ajustar `frontend/src/contexts/AuthContext.tsx` para considerar mock sempre configurado.

## FASE 2 — Regras de Negocio

- [x] T015 Garantir que novo projeto crie membro owner automaticamente.
- [x] T016 Garantir listagem de projetos por owner ou membro ativo.
- [x] T017 Garantir soft delete para projetos, membros e tarefas.
- [x] T018 Garantir status inicial `todo` ao criar tarefa.
- [x] T019 Garantir `created_by` como usuario logado ao criar tarefa.
- [x] T020 Garantir registro automatico de `TaskHistory` somente quando status mudar.
- [x] T021 Garantir retorno de detalhe da tarefa com historico.

## FASE 3 — Deploy Estatico

- [x] T022 Garantir que `npm run build --prefix frontend` gere `frontend/dist`.
- [x] T023 Atualizar `README.md` com execucao/deploy mock local.
- [x] T024 Atualizar `render.yaml` para publicacao estatica do frontend.
- [ ] T025 Publicar o repositorio no GitHub.
- [ ] T026 Fazer deploy estatico da aplicacao.
- [ ] T027 Validar fluxo completo na URL publica.

## FASE 4 — Entrega da Atividade

- [x] T028 Confirmar que o repositorio contem `docs/constitution.md`.
- [x] T029 Confirmar que o repositorio contem `docs/schema.md`.
- [x] T030 Confirmar que o repositorio contem `docs/plan.md`.
- [x] T031 Confirmar que o repositorio contem `docs/tasks.md`.
- [ ] T032 Entregar link do repositorio GitHub.
- [ ] T033 Entregar link do sistema publicado.

## Validacao Local

Comandos executados durante a implementacao:

```bash
npm run lint --prefix frontend
npm run typecheck --prefix frontend
npm run build --prefix frontend
```

## Criterios de Conclusao

- Codigo frontend funciona sem backend e sem Supabase.
- Servicos nao dependem de `apiClient`.
- Dados persistem no `localStorage`.
- Build de producao e gerado.
- Documentacao SDD esta coerente com a implementacao.
- Links de GitHub e deploy sao informados na entrega final.

**Versao:** 2.0.0
**Status:** Implementacao e documentacao locais concluidas; publicacao externa pendente.
