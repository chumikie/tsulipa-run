#!/usr/bin/env bash
# Teste local da proposta 20261130_studio_concurso.sql (placar do concurso semanal do Photo⭐Studio!).
# Usa as funções JÁ aplicadas do mural e do tema (copiadas de supabase/sql/aplicado/) e um dia fixo.
# Uso no CI:  bash supabase/tests/studio_concurso_20261130_pg.sh <ID do container postgres>
# Uso local:  PGHOST=/tmp/pg PGPORT=55432 bash supabase/tests/studio_concurso_20261130_pg.sh local
set -euo pipefail
alvo="${1:?container do PostgreSQL ou 'local'}"
cd "$(dirname "$0")/../.."
DB="tw_studio_concurso_$$"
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
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin; end if;
end $$;
create schema if not exists private; create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('tw.uid', true), '')::uuid $f$;
-- quarta-feira 02/12/2026: semana do mural começa na segunda 30/11; o tema troca no domingo (22/11 'flores', 29/11 'palco', 06/12 'close')
create or replace function public.hoje_br() returns date language sql stable as $f$ select date '2026-12-02' $f$;
create table public.players (id uuid primary key, nick text, avatar jsonb, bloqueado boolean);
create table private.studio_mural (id bigint generated always as identity primary key, user_id uuid not null references public.players(id),
  dia date not null, escolhas jsonb not null, estrelas smallint not null default 1, criado timestamptz not null default now(), unique (user_id, dia));
create table private.studio_coracoes (post_id bigint not null references private.studio_mural(id) on delete cascade, user_id uuid not null, em timestamptz not null default now(), primary key (post_id, user_id));
create or replace function private.studio_semana(d date) returns date language sql immutable set search_path to '' as $f$ select d - ((extract(isodow from d)::int) - 1) $f$;
create or replace function private.studio_no_tema(e jsonb, tema text) returns boolean language sql immutable set search_path to '' as $$
  select case tema
    when 'neon' then e->>'fundo' = 'neon' or e->>'luz' = 'neon' when 'ceu' then e->>'fundo' = 'nuvens' when 'sol' then e->>'luz' = 'por'
    when 'flores' then coalesce(e->>'objeto','') like 'flor\_%' when 'palco' then e->>'objeto' in ('microfone','lightstick')
    when 'close' then e->>'quadro' = 'rosto' when 'fofura' then e->>'pose' = 'coracao' else false end; $$;
grant usage on schema public to anon, authenticated;
SQL
db < supabase/sql/proposta/20261130_studio_concurso.sql
db <<'SQL'
do $$
declare a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b';
  c uuid := '00000000-0000-0000-0000-00000000000c'; z uuid := '00000000-0000-0000-0000-00000000000f';
  j json; pa bigint; pb bigint; pc bigint; px bigint; pv bigint;
begin
  insert into public.players values (a,'Ana','{}',false),(b,'Bia','{}',false),(c,'Cau','{}',false),(z,'Bloq','{}',true);
  assert private.studio_tema_de('2026-11-01') = 'neon' and private.studio_tema_de('2026-11-28') = 'flores' and private.studio_tema_de('2026-11-29') = 'palco' and private.studio_tema_de('2026-12-06') = 'close' and private.studio_tema_de('2026-10-31') = 'fofura', 'tema por dia';
  -- semana atual (a partir de 30/11): duas no tema (microfone/lightstick), uma fora, uma de conta bloqueada
  insert into private.studio_mural(user_id,dia,escolhas,criado) values (a,'2026-11-30','{"objeto":"microfone"}','2026-11-30 10:00') returning id into pa;
  insert into private.studio_mural(user_id,dia,escolhas,criado) values (b,'2026-12-01','{"objeto":"lightstick"}','2026-12-01 10:00') returning id into pb;
  insert into private.studio_mural(user_id,dia,escolhas,criado) values (c,'2026-12-01','{"objeto":"balao"}','2026-12-01 11:00') returning id into px;
  insert into private.studio_mural(user_id,dia,escolhas,criado) values (z,'2026-12-01','{"objeto":"microfone"}','2026-12-01 09:00') returning id into pv;
  -- semana passada (23–29/11): 24/11 era 'flores'; 25/11 fora do tema
  insert into private.studio_mural(user_id,dia,escolhas,criado) values (c,'2026-11-24','{"objeto":"flor_sakura"}','2026-11-24 10:00') returning id into pc;
  insert into private.studio_mural(user_id,dia,escolhas) values (a,'2026-11-25','{"objeto":"microfone"}');
  insert into private.studio_coracoes(post_id,user_id) values (pb,a),(pb,c),(pa,c),(px,a),(px,b),(px,z),(pv,a),(pv,b),(pv,c),(pc,a);
  perform set_config('tw.uid', a::text, true);
  j := public.studio_concurso();
  assert (j->>'tema') = 'palco', 'tema atual';
  assert json_array_length(j->'parcial') = 2, 'só as 2 no tema, sem a bloqueada: ' || (j->'parcial')::text;
  assert (j->'parcial'->0->>'nick') = 'Bia' and (j->'parcial'->0->>'coracoes')::int = 2, 'líder pelos corações';
  assert (j->'parcial'->1->>'nick') = 'Ana' and (j->'parcial'->1->>'minha')::boolean, 'a minha aparece marcada';
  assert (j->>'minha_pos')::int = 2 and (j->>'concorrentes')::int = 2, 'minha posição';
  assert json_array_length(j->'passada') = 1 and (j->'passada'->0->>'nick') = 'Cau', 'pódio da semana passada usa o tema de cada dia';
  -- empate: quem publicou antes fica na frente
  insert into private.studio_coracoes(post_id,user_id) values (pa,b);
  j := public.studio_concurso();
  assert (j->'parcial'->0->>'nick') = 'Ana', 'empate: quem publicou antes';
  perform set_config('tw.uid', '', true);
  assert public.studio_concurso() is null, 'sem conta, nada';
  assert not has_function_privilege('anon', 'public.studio_concurso()', 'execute'), 'anon sem acesso';
  assert has_function_privilege('authenticated', 'public.studio_concurso()', 'execute'), 'logado com acesso';
  assert not has_function_privilege('authenticated', 'private.studio_tema_de(date)', 'execute'), 'helper fechado';
end $$;
SQL
echo "OK concurso semanal do Studio"
