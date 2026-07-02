# Plan — Task Manager Colaborativo Mock Local

Documento da etapa **Plan** do fluxo Spec Kit. Traduz os RNF e o `schema.md`
em decisoes tecnicas para a versao final entregue.

## 1. Arquitetura

```text
Browser
  └── React/Vite SPA
        ├── AuthContext
        ├── services/*.ts
        └── localStorage
```

Nao ha dependencia obrigatoria de backend, API REST, Supabase ou banco externo.
Toda regra de negocio do MVP e executada nos servicos do frontend.

## 2. Contexto Tecnico

| Item | Decisao |
| --- | --- |
| Linguagem | TypeScript |
| UI | React + Vite |
| Estilo | Tailwind CSS |
| Persistencia | `localStorage` |
| IDs | `crypto.randomUUID()` |
| Sessao | token ficticio salvo em `task-manager:mock:session` |
| Deploy | Hospedagem estatica de `frontend/dist` |

## 3. Constitution Check

- **Simplicidade:** passa; remove infraestrutura externa.
- **Modo mock local:** passa; servicos usam `localStorage`.
- **Tipos de dominio:** passa; entidades respeitam `frontend/src/types/domain.ts`.
- **Documentacao como contrato:** passa; `spec`, `schema`, `plan` e `tasks`
  descrevem o mesmo modo de execucao.
- **Experiencia demonstravel:** passa; avaliador pode testar tudo pela URL.

## 4. Camada de Servicos

### `mockStorage.ts`

Responsavel por:

- declarar chaves de `localStorage`;
- inicializar arrays vazios;
- ler e gravar JSON;
- recuperar sessao ativa;
- exigir usuario logado;
- gerar IDs e timestamps.

### `authService.ts`

Responsavel por:

- cadastrar usuario local;
- validar email/senha contra lista local;
- gerar sessao ficticia;
- notificar `AuthContext` por listener compativel;
- remover sessao no logout.

### `projectService.ts`

Responsavel por:

- listar projetos em que o usuario e owner ou membro ativo;
- criar projeto e membro owner automaticamente;
- atualizar projeto;
- excluir logicamente projeto.

### `memberService.ts`

Responsavel por:

- listar membros ativos por projeto;
- adicionar membro por email;
- criar usuario local leve quando email ainda nao existe;
- reativar vinculo removido;
- remover membro por soft delete.

### `taskService.ts`

Responsavel por:

- listar tarefas ativas por projeto;
- criar tarefa com status inicial `todo`;
- atualizar tarefa;
- gerar `TaskHistory` quando status muda de fato;
- excluir tarefa por soft delete;
- retornar detalhe da tarefa com historico.

## 5. Regras de Dados

- Cada array fica em uma chave propria de `localStorage`.
- Falha de parse em array recria a chave como `[]`.
- Sessao invalida e removida.
- Soft delete usa `deleted_at`.
- Historico de tarefa e append-only no mock.

## 6. Deploy

### Build

```bash
npm run build --prefix frontend
```

### Publicacao

Publicar `frontend/dist` em uma plataforma de site estatico, por exemplo:

- Render Static Site;
- Vercel;
- Netlify;
- GitHub Pages.

Configurar fallback/rewrite de SPA para `index.html`.

### Variaveis

Nenhuma variavel e obrigatoria para a versao mock local.

## 7. Validacao

Rodar antes da entrega:

```bash
npm run lint --prefix frontend
npm run typecheck --prefix frontend
npm run build --prefix frontend
```

Validar manualmente em producao:

1. cadastro;
2. login;
3. criacao de projeto;
4. adicao de membro;
5. criacao de tarefa;
6. alteracao de status;
7. historico de status;
8. exclusao logica de tarefa/projeto.

## 8. Roadmap

1. Atualizar constituicao para mock local.
2. Atualizar spec para requisitos offline.
3. Atualizar schema para `localStorage`.
4. Refatorar servicos do frontend.
5. Validar lint/typecheck/build.
6. Publicar repositorio no GitHub.
7. Fazer deploy estatico.
8. Entregar links de repositorio e sistema.

**Versao:** 2.0.0
**Status:** Aprovado para a entrega mock local
