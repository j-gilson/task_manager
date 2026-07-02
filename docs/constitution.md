<!--
Sync Impact Report
Version change: 1.1 -> 2.0.0
Modified principles:
- "Um unico deployavel monolitico" -> "Deploy estatico offline"
- "Supabase/Auth/RLS obrigatorios" -> "Persistencia mock localStorage"
Added sections:
- Modo mock local como decisao oficial do MVP academico
- Deploy estatico como caminho de entrega
Removed sections:
- Obrigatoriedade de Supabase, RLS, Service Role e API REST em producao
Templates requiring updates:
- .specify/templates/plan-template.md: reviewed, no project-specific change needed
- .specify/templates/spec-template.md: reviewed, no project-specific change needed
- .specify/templates/tasks-template.md: reviewed, no project-specific change needed
Follow-up TODOs: none
-->

# Constitution — Task Manager Colaborativo

Documento fundacional do projeto. Define as regras tecnicas inegociaveis
para a versao final entregue na atividade academica.

## 1. Principios Fundamentais

### 1.1. Simplicidade sobre sofisticacao

O projeto e um MVP academico. Toda decisao deve priorizar o menor conjunto de
tecnologias capaz de demonstrar o problema real, os fluxos principais e as
regras de negocio. Dependencias, servicos externos e infraestrutura devem ser
evitados quando nao forem indispensaveis para a entrega.

### 1.2. Modo mock local como fonte de verdade

A versao final entregue usa persistencia local no navegador por meio de
`localStorage`. Usuarios, sessoes, projetos, membros, tarefas e historico
devem ser lidos e gravados localmente pelos servicos do frontend. O sistema
nao deve depender de requisicoes HTTP, Supabase Client, banco externo ou
backend para funcionar.

### 1.3. Tipos de dominio estritos

As entidades do dominio devem respeitar os tipos definidos em
`frontend/src/types/domain.ts`. Qualquer simulacao local deve preservar os
campos e valores esperados por esses tipos, incluindo `deleted_at`,
`created_at`, `updated_at`, roles, status e prioridades.

### 1.4. Documentacao como contrato

Os artefatos SDD/Spec Kit (`constitution.md`, `spec.md`, `schema.md`,
`plan.md` e `tasks.md`) sao a fonte de verdade do projeto. O codigo e a
documentacao devem contar a mesma historia: aplicacao frontend offline,
persistencia mock local e deploy estatico.

### 1.5. Experiencia demonstravel

O sistema deve permitir demonstrar o fluxo completo sem preparacao externa:
cadastrar, fazer login, criar projeto, adicionar membro, criar tarefa, alterar
status, visualizar historico e excluir logicamente registros. Um avaliador deve
conseguir testar tudo apenas acessando a URL publicada.

## 2. Stack Tecnologica Definitiva

| Camada | Tecnologia | Justificativa |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | SPA leve, tipada e simples de publicar |
| Estado global | React Context | Suficiente para sessao autenticada mock |
| Persistencia | `localStorage` do navegador | Remove dependencia de servicos externos e permite uso offline |
| Identificadores | `crypto.randomUUID()` | Gera IDs ficticios consistentes no browser |
| Estilizacao | Tailwind CSS | Ja configurado no projeto e sem biblioteca visual extra |
| Deploy | Hospedagem estatica | Publica `frontend/dist` com uma unica URL |
| Versionamento | Git + GitHub | Exigencia da atividade academica |

Tecnologias fora desta tabela exigem atualizacao explicita desta constituicao.

## 3. Estrutura de Pastas Obrigatoria

```text
task-manager/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   │   ├── mockStorage.ts
│   │   │   ├── authService.ts
│   │   │   ├── projectService.ts
│   │   │   ├── memberService.ts
│   │   │   └── taskService.ts
│   │   ├── types/
│   │   └── utils/
│   ├── dist/
│   └── package.json
├── docs/
│   ├── constitution.md
│   ├── schema.md
│   ├── spec.md
│   ├── plan.md
│   └── tasks.md
├── specs/
│   └── 001-gestao-tarefas-projetos/
└── README.md
```

O diretorio `backend/` pode permanecer no repositorio como historico de
implementacao, mas nao faz parte do caminho oficial de execucao da versao mock
local.

## 4. Regras de Implementacao

- Servicos do frontend devem centralizar toda leitura e escrita em
  `localStorage`.
- Componentes React nao devem manipular diretamente as chaves de storage.
- `authService.ts` deve simular cadastro, login, logout e sessao ativa.
- `projectService.ts`, `memberService.ts` e `taskService.ts` nao devem importar
  `apiClient` nem chamar Supabase.
- Arrays de storage devem ser inicializados vazios quando suas chaves nao
  existirem.
- Exclusoes do dominio devem ser logicas quando o tipo possuir `deleted_at`.
- Mudancas reais de `Task.status` devem gerar `TaskHistory` automaticamente.
- Acoes destrutivas na UI devem manter confirmacao do usuario.

## 5. Regras de Deploy

O deploy oficial da entrega e estatico:

1. Executar build do frontend.
2. Publicar o conteudo de `frontend/dist`.
3. Configurar fallback SPA para `index.html`.
4. Entregar a URL publica do sistema.

Nao ha variaveis obrigatorias de ambiente para a versao mock local.

## 6. Qualidade Minima

- `npm run lint --prefix frontend` deve passar sem erros.
- `npm run typecheck --prefix frontend` deve passar sem erros.
- `npm run build --prefix frontend` deve gerar `frontend/dist`.
- O fluxo principal deve ser validado manualmente em producao.

## 7. Governanca

Esta constituicao prevalece sobre decisoes anteriores que exigiam Supabase,
RLS, Service Role, API REST ou deploy monolitico. Alteracoes futuras devem
registrar motivo, impacto nos artefatos Spec Kit e nova versao.

**Version**: 2.0.0 | **Ratified**: 2026-07-02 | **Last Amended**: 2026-07-02
