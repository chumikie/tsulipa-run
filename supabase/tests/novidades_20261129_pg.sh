#!/usr/bin/env bash
# Teste local das propostas de 29/11/2026: passatempos com 5 tipos (só 3 pagam por dia) e insígnias dos jogos novos.
# Uso no CI:  bash supabase/tests/novidades_20261129_pg.sh <ID do container postgres>
# Uso local:  PGHOST=/tmp/pg PGPORT=55432 bash supabase/tests/novidades_20261129_pg.sh local
set -euo pipefail
alvo="${1:?container do PostgreSQL ou 'local'}"
cd "$(dirname "$0")/../.."
DB="tw_novidades_20261129_$$"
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
create schema if not exists private; create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('tw.uid', true), '')::uuid $f$;
create or replace function public.hoje_br() returns date language sql stable as $f$ select date '2026-11-29' $f$;
create table public.players (id uuid primary key, nick text, stars int not null default 0, bloqueado boolean, updated_at timestamptz);
create table public.star_log (user_id uuid, delta int, reason text);
-- como em 20261121220000_conquistas_perfil.sql
create table private.passatempos (user_id uuid not null references public.players(id) on delete cascade, dia date not null,
  tipo text not null check (tipo in ('caca', 'dif', 'lab')), em timestamptz not null default now(), primary key (user_id, dia, tipo));
create table private.kt_runs (id uuid primary key default gen_random_uuid(), player_id uuid not null, dia date, finished_at timestamptz);
create table private.jardim_flores (user_id uuid not null, flor text not null, qtd integer not null default 0, primary key (user_id, flor));
create table private.jardim_usos (id bigint generated always as identity primary key, user_id uuid not null, flor text, uso text, em timestamptz default now());
create table private.battle_partidas (player_id uuid not null, dia date not null, tentativa smallint not null, vitoria boolean not null, primary key (player_id, dia, tentativa));
create table private.studio_mural (id bigint generated always as identity primary key, user_id uuid not null, dia date not null, unique (user_id, dia));
create table private.handshake_resultados (user_id uuid not null, dia date not null, acertos integer not null default 0, primary key (user_id, dia));
grant usage on schema public to anon, authenticated;
SQL
db < supabase/sql/proposta/20261129_passatempos_cinco.sql
db < supabase/sql/proposta/20261129_insignias_jogos.sql
db <<'SQL'
insert into public.players (id, nick) values ('00000000-0000-0000-0000-0000000000a1', 'Fã');
set role authenticated;
do $$ begin perform set_config('tw.uid', '00000000-0000-0000-0000-0000000000a1', false); end $$;
do $$ declare r json; i int := 0; t text; begin
  foreach t in array array['plateia', 'quiz', 'caca', 'dif', 'lab'] loop
    i := i + 1; r := public.passatempo_feito(t);
    assert (r->>'ok')::boolean, t || ': ' || r;
    assert (r->>'pago')::boolean = (i <= 3), t || ' pago só nos 3 primeiros: ' || r;
  end loop;
  r := public.passatempo_feito('plateia'); assert not (r->>'pago')::boolean, 'repetir não paga';
  r := public.passatempo_feito('xadrez'); assert r->>'erro' = 'tipo', 'tipo desconhecido';
  r := public.passatempos_hoje(); assert json_array_length(r->'feitos') = 5 and (r->>'pagos_por_dia')::int = 3, 'hoje: ' || r;
end $$;
reset role;
do $$ begin
  assert (select stars from public.players) = 15, 'teto diário continua ★15';
  assert (select count(*) from public.star_log) = 3, '3 lançamentos de estrela';
end $$;
-- insígnias: nada antes; nível 1, 2 e 3 nos limites
do $$ declare u uuid := '00000000-0000-0000-0000-0000000000a1'; begin
  assert public.insignias_jogos_novas(u) = '{}'::text[], 'sem jogo, sem insígnia';
  insert into private.kt_runs (player_id, finished_at) select u, now() from generate_series(1, 10);
  insert into private.kt_runs (player_id, finished_at) select u, null from generate_series(1, 5);   -- não terminadas não contam
  insert into private.jardim_flores values (u, 'sakura', 80); insert into private.jardim_usos (user_id, flor, uso) select u, 'sakura', 'handshake' from generate_series(1, 20);
  insert into private.battle_partidas select u, date '2026-01-01' + g, 1, g % 2 = 0 from generate_series(1, 200) g;
  insert into private.studio_mural (user_id, dia) select u, date '2026-01-01' + g from generate_series(1, 4) g;
  insert into private.handshake_resultados values (u, date '2026-11-01', 1000);
  assert public.insignias_jogos_novas(u) = array['karaoke_voz', 'jardim_flores:2', 'battle_arena:3', 'hs_aperto:3'], 'níveis: ' || public.insignias_jogos_novas(u)::text;
end $$;
set role authenticated;
do $$ begin
  begin perform public.insignias_jogos_novas('00000000-0000-0000-0000-0000000000a1'); raise exception 'jogador chamou direto'; exception when insufficient_privilege then null; end;
end $$;
reset role;
SQL
echo "✓ novidades 29/11: 5 passatempos com teto de ★15 e insígnias dos jogos por nível"
