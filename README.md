# Task Manager Colaborativo

Aplicacao web para pequenas equipes gerenciarem projetos, membros, tarefas,
responsaveis e mudancas de status.

## Versao da Entrega

A versao final da atividade roda em **modo mock local**:

- dados persistidos no `localStorage` do navegador;
- sem backend obrigatorio;
- sem Supabase obrigatorio;
- sem variaveis de ambiente obrigatorias;
- deploy como site estatico.

## Fluxo Spec Kit

Os artefatos usados na metodologia SDD/Spec Kit estao em:

```text
docs/constitution.md
docs/spec.md
docs/schema.md
docs/plan.md
docs/tasks.md
```

Tambem ha copia da feature em:

```text
specs/001-gestao-tarefas-projetos/
```

## Rodar Localmente

```bash
npm install --prefix frontend
npm run dev --prefix frontend
```

Depois acesse a URL exibida pelo Vite.

## Validacao

```bash
npm run lint --prefix frontend
npm run typecheck --prefix frontend
npm run build --prefix frontend
```

## Deploy Estatico

Gere o build:

```bash
npm run build --prefix frontend
```

Publique o diretorio:

```text
frontend/dist
```

Configure fallback/rewrite de SPA para `index.html`.

Sugestoes de hospedagem:

- Render Static Site;
- Vercel;
- Netlify;
- GitHub Pages.

## Como Testar o Sistema Publicado

1. Criar conta.
2. Fazer login.
3. Criar projeto.
4. Adicionar membro por email.
5. Criar tarefa.
6. Alterar status da tarefa.
7. Abrir detalhe da tarefa e verificar historico.
8. Excluir tarefa/projeto logicamente.

## Entregaveis da Atividade

- Link do repositorio GitHub.
- Link publico do sistema publicado.
- Repositorio contendo `constitution.md`, `schema.md` e `plan.md`.

## Observacao

O diretorio `backend/` permanece no repositorio como historico de uma versao
anterior, mas a entrega final documentada e validada usa apenas o frontend mock
local.
