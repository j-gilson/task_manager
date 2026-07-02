# Research — Task Manager Colaborativo Mock Local

## Decision: SPA offline com persistencia em localStorage

**Rationale:** atende ao objetivo academico de demonstrar um sistema funcional
sem depender de conta, banco ou backend externo. Reduz risco de deploy e deixa a
avaliacao reproduzivel pela URL publicada.

**Alternatives considered:** Supabase + API REST foi rejeitado para a entrega
final por exigir configuracao externa e introduzir pontos de falha fora do
escopo da atividade.

## Decision: Servicos do frontend concentram regras de negocio

**Rationale:** a UI continua simples e os componentes nao manipulam diretamente
as chaves de storage. As regras ficam em `authService`, `projectService`,
`memberService` e `taskService`.

**Alternatives considered:** escrever no `localStorage` diretamente nas paginas
foi rejeitado por espalhar regra de negocio.

## Decision: Historico apenas para mudancas reais de status

**Rationale:** preserva a RN-009 e evita registros duplicados quando o usuario
salva a tarefa com o mesmo status.

**Alternatives considered:** historico completo de todos os campos foi rejeitado
por ser desnecessario no MVP.

## Decision: Deploy estatico

**Rationale:** `frontend/dist` pode ser publicado em Render Static Site, Vercel,
Netlify ou GitHub Pages. Nao ha variaveis obrigatorias.

**Alternatives considered:** Web Service Node foi rejeitado para a entrega mock
por manter backend desnecessario.
