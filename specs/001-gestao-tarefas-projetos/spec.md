# Spec — Task Manager Colaborativo

Documento da etapa **Specify** do fluxo Spec Kit.

## 1. Resumo

O Task Manager Colaborativo e uma aplicacao web frontend para pequenas equipes
organizarem projetos e tarefas em um fluxo Kanban simples:

```text
A Fazer -> Em Progresso -> Concluido
```

A entrega final usa **modo mock local**: todos os dados sao salvos no
`localStorage` do navegador. O sistema funciona offline e nao depende de
backend, Supabase, banco externo ou chamadas HTTP.

## 2. Problema

Pequenas equipes academicas ou de trabalho acompanham tarefas em planilhas,
mensagens ou ferramentas genericas. Isso dificulta visualizar progresso,
responsaveis, membros do projeto e historico minimo de status.

## 3. Usuarios

- **Usuario autenticado mock**: pessoa cadastrada localmente no navegador.
- **Owner do projeto**: usuario que criou o projeto.
- **Membro do projeto**: usuario adicionado a um projeto por email.

## 4. Escopo do MVP

Incluido:

- cadastro, login, logout e sessao ficticia;
- criacao, listagem, edicao e exclusao logica de projetos;
- listagem, adicao e remocao logica de membros;
- criacao, listagem, edicao e exclusao logica de tarefas;
- atribuicao de responsavel;
- alteracao de status;
- historico de mudancas reais de status;
- persistencia em `localStorage`;
- deploy estatico da SPA.

Fora do escopo:

- banco de dados real;
- Supabase Auth;
- API REST obrigatoria;
- sincronizacao entre navegadores/dispositivos;
- notificacoes em tempo real;
- comentarios, anexos e upload de arquivos;
- permissoes alem de `owner` e `member`;
- testes automatizados completos.

## 5. Requisitos Funcionais

### RF-001 — Cadastro local

O usuario deve conseguir criar uma conta com nome, email e senha no mock local.

**Criterios de aceitacao:**

- usuario e salvo na lista local de usuarios;
- email duplicado e recusado;
- cadastro retorna usuario e sessao ficticia.

### RF-002 — Login e logout locais

O usuario deve conseguir entrar e sair do sistema.

**Criterios de aceitacao:**

- login busca email e senha no `localStorage`;
- login valido gera token/sessao ficticia;
- logout remove a sessao local;
- rotas privadas exigem sessao mock ativa.

### RF-003 — Criar projeto

Usuario autenticado deve conseguir criar projeto.

**Criterios de aceitacao:**

- projeto recebe ID por `crypto.randomUUID()`;
- `owner_id` e o usuario logado;
- vinculo de membro owner e criado automaticamente;
- nome do projeto e obrigatorio.

### RF-004 — Listar projetos

Usuario autenticado deve ver apenas projetos em que e owner ou membro ativo.

**Criterios de aceitacao:**

- projetos com `deleted_at` preenchido nao aparecem;
- projetos sem vinculo com o usuario logado nao aparecem.

### RF-005 — Visualizar projeto

Membro ativo deve visualizar dados principais, membros e tarefas do projeto.

### RF-006 — Editar projeto

Apenas owner pode editar nome e descricao do projeto.

### RF-007 — Excluir projeto

Apenas owner pode excluir logicamente o projeto preenchendo `deleted_at`.

### RF-008 — Criar tarefa

Qualquer membro ativo pode criar tarefa no projeto.

**Criterios de aceitacao:**

- titulo e obrigatorio;
- status inicial e `todo`;
- `created_by` e o usuario logado;
- criacao inicial nao gera historico.

### RF-009 — Atribuir responsavel

Qualquer membro pode definir, trocar ou remover responsavel da tarefa.

### RF-010 — Alterar status

Qualquer membro pode alterar status da tarefa.

**Criterios de aceitacao:**

- status permitido: `todo`, `in_progress`, `done`;
- mudanca real gera registro em `task_history`;
- salvar o mesmo status nao gera historico duplicado.

### RF-011 — Listar tarefas

Membros do projeto devem listar tarefas ativas filtradas por projeto.

### RF-012 — Visualizar tarefa e historico

Membros do projeto devem visualizar detalhe da tarefa e historico de status.

### RF-013 — Editar campos restritos da tarefa

Apenas criador da tarefa ou owner podem editar titulo, descricao e prioridade.

### RF-014 — Excluir tarefa

Apenas criador da tarefa ou owner podem excluir logicamente uma tarefa.

### RF-015 — Adicionar membro

Owner pode adicionar membro ao projeto por email.

**Criterios de aceitacao:**

- se o email nao existir, o mock cria um usuario local leve;
- membro ativo duplicado nao cria novo vinculo;
- vinculo removido pode ser reativado.

### RF-016 — Remover membro

Owner pode remover logicamente membro do projeto.

**Criterios de aceitacao:**

- owner nao deve ser removido pela UI;
- remocao preenche `deleted_at`;
- membros removidos deixam de aparecer nas listas ativas.

## 6. Requisitos Nao Funcionais

- **RNF-001 — Offline:** o fluxo principal deve funcionar sem internet apos o
  carregamento da aplicacao.
- **RNF-002 — Sem backend obrigatorio:** servicos do frontend nao devem depender
  de HTTP, Supabase Client ou variaveis externas.
- **RNF-003 — Usabilidade:** mensagens de erro e sucesso devem ser claras e em
  PT-BR.
- **RNF-004 — Manutencao:** codigo deve usar TypeScript, tipos de dominio
  centralizados e servicos separados por responsabilidade.
- **RNF-005 — Deploy:** o sistema deve ser publicavel como SPA estatica.

## 7. Regras de Negocio

- **RN-001** — Usuario so acessa projetos em que e owner ou membro ativo.
- **RN-002** — Apenas owner edita ou exclui projeto.
- **RN-003** — Apenas owner adiciona ou remove membros.
- **RN-004** — Owner e criado automaticamente ao criar projeto.
- **RN-005** — Qualquer membro cria tarefas.
- **RN-006** — Qualquer membro altera `status` e `assigned_to`.
- **RN-007** — Apenas criador ou owner alteram `title`, `description` e
  `priority`.
- **RN-008** — Apenas criador ou owner excluem tarefa.
- **RN-009** — `task_history` registra apenas mudancas reais de `status`.
- **RN-010** — Soft delete e usado para projetos, membros e tarefas.

## 8. Entidades Principais

- `MockUser`
- `MockSession`
- `Project`
- `ProjectMember`
- `Task`
- `TaskHistory`

O detalhamento dos campos e chaves de `localStorage` esta em `schema.md`.

## 9. Criterios Gerais de Aceitacao

O MVP sera considerado funcional quando for possivel:

1. criar conta;
2. fazer login;
3. criar projeto;
4. visualizar projeto no dashboard;
5. adicionar membro por email;
6. criar tarefa;
7. atribuir responsavel;
8. mover tarefa entre status;
9. visualizar historico de status;
10. excluir tarefa logicamente;
11. excluir projeto logicamente;
12. executar o fluxo publicado em uma URL publica.

## 10. Rastreabilidade

- Constituicao tecnica: `docs/constitution.md`
- Schema local: `docs/schema.md`
- Plano tecnico: `docs/plan.md`
- Tarefas: `docs/tasks.md`

**Versao:** 2.0.0
**Status:** Aprovado para a entrega mock local
