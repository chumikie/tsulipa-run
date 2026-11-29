#!/usr/bin/env bash
# Teste local da migração 20261129120000_auditoria_indices_e_medicao.sql (Postgres 16, sem Supabase).
# Uso no CI:  bash supabase/tests/auditoria_20261129_pg.sh <ID do container postgres>
# Uso local:  PGHOST=/tmp/pg PGPORT=55432 bash supabase/tests/auditoria_20261129_pg.sh local
# Cria um banco descartável com o mínimo que a migração usa (papéis, schemas, players, concurso, hoje_br, eh_admin).
set -euo pipefail
alvo="${1:?container do PostgreSQL ou 'local'}"
cd "$(dirname "$0")/../.."
DB="tw_auditoria_20261129_$$"
if [[ "$alvo" == local ]]; then
  adm(){ psql -U postgres -d postgres -v ON_ERROR_STOP=1 -X -q "$@"; }
  db(){ psql -U postgres -d "$DB" -v ON_ERROR_STOP=1 -X -q "$@"; }
else
  adm(){ docker exec -i "$alvo" psql -U postgres -d center_run_test -v ON_ERROR_STOP=1 -X -q "$@"; }
  db(){ docker exec -i "$alvo" psql -U postgres -d "$DB" -v ON_ERROR_STOP=1 -X -q "$@"; }
fi
adm -c "create database $DB"
trap 'adm -c "drop database if exists $DB" >/dev/null 2>&1 || true' EXIT
db <<'SQL'
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end $$;
create schema if not exists private;
create schema if not exists auth;
create table public.players (id uuid primary key, nick text);
create table public.admins (user_id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('tw.uid', true), '')::uuid $f$;
create or replace function public.hoje_br() returns date language sql stable as $f$ select date '2026-11-29' $f$;
create or replace function public.eh_admin() returns boolean language sql stable as $f$ select exists (select 1 from public.admins where user_id = auth.uid()) $f$;
create table private.concurso_inscricoes (semana date, user_id uuid not null references public.players(id) on delete cascade, primary key (semana, user_id));
create table private.concurso_votos (semana date, eleitor uuid not null references public.players(id) on delete cascade, candidato uuid not null references public.players(id) on delete cascade, primary key (semana, eleitor, candidato));
create table private.concurso_premios (semana date, user_id uuid not null references public.players(id) on delete cascade, primary key (semana, user_id));
grant usage on schema public to anon, authenticated;
SQL
db < supabase/migrations/20261129120000_auditoria_indices_e_medicao.sql
{ echo "set client_min_messages=warning;"; cat supabase/migrations/20261129120000_auditoria_indices_e_medicao.sql; } | db   # roda duas vezes sem erro
db <<'SQL'
-- índices das ligações
do $$ begin
  assert (select count(*) from pg_indexes where schemaname='private' and indexname in
    ('concurso_inscricoes_user_id_idx','concurso_premios_user_id_idx','concurso_votos_eleitor_idx','concurso_votos_candidato_idx')) = 4, 'índices';
end $$;
-- visitante (anon) manda medição; dados ruins são recusados
set role anon;
do $$ declare r json; begin
  r := public.medir_abertura('{"primeira_tela":1830.4,"pronto":2400,"celular":true,"idioma":"pt","versao":"1","erros":0}');
  assert (r->>'ok')::boolean, 'medição válida: '||r;
  r := public.medir_abertura('{"primeira_tela":-1,"pronto":2400,"celular":true,"idioma":"pt","versao":"1"}'); assert not (r->>'ok')::boolean, 'tempo negativo';
  r := public.medir_abertura('{"primeira_tela":900,"pronto":2400,"celular":"sim","idioma":"pt","versao":"1"}'); assert not (r->>'ok')::boolean, 'celular não booleano';
  r := public.medir_abertura('{"primeira_tela":900,"pronto":2400,"celular":false,"idioma":"fr","versao":"1"}'); assert not (r->>'ok')::boolean, 'idioma fora dos seis';
  r := public.medir_abertura('{"primeira_tela":"x","pronto":2400,"celular":false,"idioma":"pt","versao":"1"}'); assert not (r->>'ok')::boolean, 'texto no lugar de número';
  r := public.medir_abertura('"oi"'); assert not (r->>'ok')::boolean, 'não objeto';
  r := public.medir_abertura('{"primeira_tela":900,"pronto":1200,"celular":false,"idioma":"ja","versao":"1","erros":99}'); assert (r->>'ok')::boolean, 'erros acima de 50 viram 50';
end $$;
-- visitante não lê a tabela nem o resumo
do $$ begin
  begin perform count(*) from private.medicoes_abertura; raise exception 'anon leu a tabela'; exception when insufficient_privilege then null; end;
  begin perform public.admin_medicoes_abertura(7); raise exception 'anon chamou o resumo'; exception when insufficient_privilege then null; end;
end $$;
reset role;
-- jogador comum recebe ok=false; admin recebe o resumo por grupo
insert into public.players values ('00000000-0000-0000-0000-00000000000a','Admin'),('00000000-0000-0000-0000-00000000000b','Fã');
insert into public.admins values ('00000000-0000-0000-0000-00000000000a');
set role authenticated;
do $$ begin perform set_config('tw.uid','00000000-0000-0000-0000-00000000000b',false); end $$;
do $$ begin assert not (public.admin_medicoes_abertura(7)->>'ok')::boolean, 'não admin'; end $$;
do $$ begin perform set_config('tw.uid','00000000-0000-0000-0000-00000000000a',false); end $$;
do $$ declare r json; begin
  r := public.admin_medicoes_abertura(7);
  assert (r->>'ok')::boolean and json_array_length(r->'grupos') = 2, 'admin: '||r;
  assert (r->'grupos'->0->>'celular')::boolean and (r->'grupos'->0->>'primeira_tela_p50')::numeric = 1830, 'celular primeiro, mediana arredondada: '||r;
  assert (r->'grupos'->1->>'erros_media')::numeric = 50, 'erros limitados a 50: '||r;
end $$;
reset role;
-- teto diário
insert into private.medicoes_abertura (primeira_tela, pronto, celular, idioma, versao) select 1, 1, true, 'pt', 'x' from generate_series(1, 3000);
set role anon;
do $$ begin assert (public.medir_abertura('{"primeira_tela":900,"pronto":1200,"celular":true,"idioma":"pt","versao":"1"}')->>'erro') = 'teto', 'teto diário'; end $$;
reset role;
SQL
echo "✓ auditoria 29/11: índices, medição (visitante manda, dados ruins recusados, só o admin lê o resumo, teto diário)"
