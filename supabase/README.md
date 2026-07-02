# Supabase

Esta pasta guarda as migrations SQL versionadas do banco.

## FASE 1

A migration inicial esta em:

```text
supabase/migrations/0001_initial_schema.sql
```

Para concluir a FASE 1 no Supabase:

1. Crie um projeto no Supabase.
2. Abra o SQL Editor do projeto.
3. Execute o conteudo completo de `supabase/migrations/0001_initial_schema.sql`.
4. Confirme que as tabelas abaixo existem no schema `public`:
   - `profiles`
   - `projects`
   - `project_members`
   - `tasks`
   - `task_history`
5. Confirme que RLS esta habilitado nessas tabelas.
6. Crie um usuario via Supabase Auth e confirme que o trigger criou o registro correspondente em `public.profiles`.

Nunca salve chaves reais do Supabase neste diretorio.
