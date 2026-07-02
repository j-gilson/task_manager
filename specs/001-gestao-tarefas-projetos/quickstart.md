# Quickstart — Validacao do MVP Mock Local

## Prerequisitos

- Node.js LTS.
- Dependencias instaladas em `frontend/`.

Nao e necessario configurar Supabase, banco, backend ou variaveis de ambiente.

## Rodar localmente

```bash
npm install --prefix frontend
npm run dev --prefix frontend
```

Acesse a URL exibida pelo Vite.

## Validar build

```bash
npm run lint --prefix frontend
npm run typecheck --prefix frontend
npm run build --prefix frontend
```

## Cenario 1: Cadastro e login

1. Abrir a aplicacao.
2. Criar conta com nome, email e senha.
3. Confirmar redirecionamento para o dashboard.
4. Fazer logout.
5. Fazer login com o mesmo email e senha.

**Resultado esperado:** sessao ficticia funciona e sobrevive ao reload enquanto
estiver salva no `localStorage`.

## Cenario 2: Projeto

1. Criar projeto com nome.
2. Confirmar que aparece no dashboard.
3. Abrir detalhes do projeto.
4. Editar nome/descricao.

**Resultado esperado:** projeto e salvo localmente e usuario atual e owner.

## Cenario 3: Membros

1. No projeto, adicionar membro por email.
2. Confirmar que aparece na lista.
3. Remover membro.

**Resultado esperado:** membro removido deixa de aparecer como ativo.

## Cenario 4: Tarefas e historico

1. Criar tarefa.
2. Alterar status para `in_progress`.
3. Alterar status para `done`.
4. Abrir detalhe da tarefa.

**Resultado esperado:** historico mostra as duas transicoes reais.

## Cenario 5: Deploy

1. Publicar `frontend/dist` em hospedagem estatica.
2. Configurar fallback SPA para `index.html`.
3. Repetir os cenarios anteriores na URL publica.

**Resultado esperado:** o fluxo completo funciona na URL entregue.
