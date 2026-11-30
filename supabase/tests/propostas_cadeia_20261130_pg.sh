#!/usr/bin/env bash
# Aplica no MESMO banco, na ordem do LEIA-ME, as propostas da PR #135 que mexem em insígnias e jogos do dia,
# e depois 20261130_insignias_somar.sql sobre uma public.insignias() no formato de produção.
# Confere que as propostas convivem, que a soma liga as duas listas, que rodar de novo não duplica
# e que a soma para (sem mudar nada) se a âncora sumir.
# Uso no CI:  bash supabase/tests/propostas_cadeia_20261130_pg.sh <ID do container postgres>
# Uso local:  PGHOST=/tmp/pg PGPORT=55432 bash supabase/tests/propostas_cadeia_20261130_pg.sh local
set -euo pipefail
alvo="${1:?container do PostgreSQL ou 'local'}"
cd "$(dirname "$0")/../.."
DB="tw_cadeia_20261130_$$"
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
create extension if not exists pgcrypto;
create schema if not exists private; create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('tw.uid', true), '')::uuid $f$;
create table private.dia (d date not null); insert into private.dia values ('2026-12-02');
create or replace function public.hoje_br() returns date language sql stable as $f$ select d from private.dia $f$;
grant usage on schema private to authenticated; grant select on private.dia to authenticated;
create table public.players (id uuid primary key, nick text, stars int not null default 0, bloqueado boolean, updated_at timestamptz,
  insignias_extra text[], ins_ganhas text[], insignias_jogos text[]);
create table public.star_log (user_id uuid, delta int, reason text);
create table public.runs (id uuid primary key default gen_random_uuid(), user_id uuid not null, started_at timestamptz default now(), finished_at timestamptz, score integer);
create table private.passatempos (user_id uuid not null references public.players(id) on delete cascade, dia date not null,
  tipo text not null check (tipo in ('caca', 'dif', 'lab')), em timestamptz not null default now(), primary key (user_id, dia, tipo));
create table private.kt_runs (id uuid primary key default gen_random_uuid(), player_id uuid not null, dia date, finished_at timestamptz);
create table private.jardim_flores (user_id uuid not null, flor text not null, qtd integer not null default 0, primary key (user_id, flor));
create table private.jardim_usos (id bigint generated always as identity primary key, user_id uuid not null, flor text, uso text, em timestamptz default now());
create table private.battle_partidas (player_id uuid not null, dia date not null, tentativa smallint not null, resultado jsonb not null default '{}', vitoria boolean not null, primary key (player_id, dia, tentativa));
create table private.cafe_resultados (user_id uuid not null, dia date not null, primary key (user_id, dia));
create table private.handshake_resultados (user_id uuid not null, dia date not null, acertos integer not null default 0, primary key (user_id, dia));
create table private.studio_mural (id bigint generated always as identity primary key, user_id uuid not null, dia date not null);
create table public.coracoes (de uuid, para uuid, dia date);
create table public.duo_log (id bigserial primary key, de uuid, para uuid, cena text, dia date not null);
grant usage on schema public to anon, authenticated;
-- public.insignias() com a mesma estrutura da versão em produção (âncora: a linha de insignias_jogos)
create or replace function public.insignias_calc(p_id uuid) returns text[] language sql stable as $f$ select array['base'] $f$;
create or replace function public.insignias(p_id uuid)
returns text[] language sql stable security definer set search_path to 'public'
as $function$
  with pl as (select * from public.players where id = p_id),
  base as (
    select distinct unnest(
      public.insignias_calc(p_id)
      || coalesce((select insignias_extra from pl), '{}')
      || coalesce((select ins_ganhas from pl), '{}')
      || coalesce((select insignias_jogos from pl), '{}')
    ) k
  )
  select coalesce(array_agg(k order by k), '{}') from base
$function$;
revoke all on function public.insignias(uuid) from public, anon;
grant execute on function public.insignias(uuid) to authenticated;
SQL
# ordem do LEIA-ME
db < supabase/sql/proposta/20261129_passatempos_cinco.sql
db < supabase/sql/proposta/20261129_insignias_jogos.sql
db < supabase/sql/proposta/20261130_semana_herbario_insignias.sql
db < supabase/sql/proposta/20261130_insignias_somar.sql
db < supabase/sql/proposta/20261130_insignias_somar.sql     # 2ª vez: não pode duplicar
db <<'SQL'
do $$
declare u uuid := '00000000-0000-0000-0000-0000000000a1'; i text[]; def text;
begin
  insert into public.players(id, nick) values (u, 'QA');
  insert into private.kt_runs(player_id, dia, finished_at) select u, '2026-12-01', now() from generate_series(1, 10);
  insert into private.battle_partidas values (u, '2026-12-01', 1, '{"plano_b":true,"trocou":true}', true);
  insert into private.missoes_semana_pegas(user_id, semana, chave) values (u, '2026-11-30', 'bonus');
  i := public.insignias(u);
  assert 'base' = any(i), 'a parte antiga continua';
  assert 'karaoke_voz' = any(i), 'soma das insígnias dos jogos ligada';
  assert 'semana_cheia' = any(i), 'soma da semana/herbário ligada';
  def := pg_get_functiondef('public.insignias(uuid)'::regprocedure);
  assert (length(def) - length(replace(def, 'insignias_jogos_novas(p_id)', ''))) / length('insignias_jogos_novas(p_id)') = 1, 'não duplicou';
  assert has_function_privilege('authenticated', 'public.insignias(uuid)', 'execute'), 'grant mantido';
  assert not has_function_privilege('anon', 'public.insignias(uuid)', 'execute'), 'anon continua sem acesso';
  assert (select prosecdef from pg_proc where oid = 'public.insignias(uuid)'::regprocedure), 'segue SECURITY DEFINER';
end $$;
-- âncora sumida: a soma tem de parar sem mudar nada
create or replace function public.insignias(p_id uuid) returns text[] language sql stable security definer set search_path to 'public'
as $function$ select array['outra'] $function$;
SQL
if db < supabase/sql/proposta/20261130_insignias_somar.sql 2>/tmp/cadeia_err_$$; then
  echo "ERRO: a soma deveria parar sem a âncora"; exit 1
fi
grep -q "âncora encontrada 0 vezes" /tmp/cadeia_err_$$ || { cat /tmp/cadeia_err_$$; exit 1; }
db -c "do \$\$ begin assert public.insignias('00000000-0000-0000-0000-0000000000a1') = array['outra'], 'nada mudou'; end \$\$;"
rm -f /tmp/cadeia_err_$$
echo "OK propostas em cadeia: passatempos, insígnias dos jogos, semana/herbário e soma em insignias()"
