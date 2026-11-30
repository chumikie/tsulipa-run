#!/usr/bin/env bash
# Teste local da proposta de 30/11/2026: missões da semana e herbário no servidor + insígnias novas.
# Uso no CI:  bash supabase/tests/semana_herbario_20261130_pg.sh <ID do container postgres>
# Uso local:  PGHOST=/tmp/pg PGPORT=55432 bash supabase/tests/semana_herbario_20261130_pg.sh local
set -euo pipefail
alvo="${1:?container do PostgreSQL ou 'local'}"
cd "$(dirname "$0")/../.."
DB="tw_semana_herbario_$$"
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
create table private.dia (d date not null); insert into private.dia values ('2026-12-02');   -- quarta-feira
create or replace function public.hoje_br() returns date language sql stable as $f$ select d from private.dia $f$;
grant usage on schema private to authenticated; grant select on private.dia to authenticated;
create table public.players (id uuid primary key, nick text, stars int not null default 0);
create table public.star_log (user_id uuid, delta int, reason text);
create table public.runs (id uuid primary key default gen_random_uuid(), user_id uuid not null, started_at timestamptz default now(), finished_at timestamptz, score integer);
create table private.kt_runs (id uuid primary key default gen_random_uuid(), player_id uuid not null, dia date, finished_at timestamptz);
create table private.battle_partidas (player_id uuid not null, dia date not null, tentativa smallint not null, resultado jsonb not null default '{}', vitoria boolean not null, primary key (player_id, dia, tentativa));
create table private.cafe_resultados (user_id uuid not null, dia date not null, primary key (user_id, dia));
create table private.handshake_resultados (user_id uuid not null, dia date not null, acertos integer not null default 0, primary key (user_id, dia));
create table private.studio_mural (id bigint generated always as identity primary key, user_id uuid not null, dia date not null);
create table public.coracoes (de uuid, para uuid, dia date);
create table public.duo_log (id bigserial primary key, de uuid, para uuid, cena text, dia date not null);
create table private.jardim_flores (user_id uuid not null, flor text not null, qtd integer not null default 0, primary key (user_id, flor));
grant usage on schema public to anon, authenticated;
SQL
db < supabase/sql/proposta/20261130_semana_herbario_insignias.sql
db <<'SQL'
insert into public.players (id, nick, stars) values ('00000000-0000-0000-0000-0000000000a1', 'Fã', 100), ('00000000-0000-0000-0000-0000000000b2', 'Outra', 0);
do $$ begin
  assert not has_function_privilege('anon', 'public.missoes_semana()', 'execute'), 'anon não lê missões';
  assert not has_function_privilege('anon', 'public.missoes_semana_pegar(text)', 'execute'), 'anon não pega';
  assert not has_function_privilege('anon', 'public.herbario_cruzar(text,text)', 'execute'), 'anon não cruza';
  assert not has_function_privilege('authenticated', 'public.insignias_semana_herbario(uuid)', 'execute'), 'insígnias só por dentro';
  assert has_function_privilege('authenticated', 'public.missoes_semana()', 'execute');
  assert public.semana_br() = date '2026-11-30', 'semana começa na segunda: ' || public.semana_br();
end $$;
-- os registros dos jogos na semana (e um da semana passada, que não conta)
do $$ declare u uuid := '00000000-0000-0000-0000-0000000000a1'; o uuid := '00000000-0000-0000-0000-0000000000b2'; i int; begin
  for i in 1..10 loop insert into public.runs (user_id, finished_at, score) values (u, timestamptz '2026-12-01 15:00-03' + i * interval '1 min', 500); end loop;
  insert into public.runs (user_id, finished_at, score) values (u, timestamptz '2026-11-29 15:00-03', 500);   -- domingo passado
  insert into public.runs (user_id, finished_at, score) values (u, timestamptz '2026-12-01 16:00-03', 0);     -- sem pontos
  for i in 1..4 loop insert into private.kt_runs (player_id, dia, finished_at) values (u, '2026-12-01', timestamptz '2026-12-01 12:00-03'); end loop;
  for i in 1..4 loop insert into private.battle_partidas (player_id, dia, tentativa, vitoria) values (u, '2026-12-01', i, true); end loop;
  insert into private.cafe_resultados values (u, '2026-11-30'), (u, '2026-12-01'), (u, '2026-12-02');
  insert into private.handshake_resultados (user_id, dia) values (u, '2026-11-30'), (u, '2026-12-01'), (u, '2026-12-02');
  for i in 1..3 loop insert into private.studio_mural (user_id, dia) values (u, ('2026-12-0' || i)::date); end loop;
  for i in 1..5 loop insert into public.coracoes values (u, o, '2026-12-01'); end loop;
  for i in 1..4 loop insert into public.duo_log (de, para, cena, dia) values (u, o, 'c' || i, '2026-12-01'); end loop;
end $$;
set role authenticated;
do $$ begin perform set_config('tw.uid', '00000000-0000-0000-0000-0000000000a1', false); end $$;
do $$ declare r jsonb; m jsonb; ks text[] := '{}'; k text; p jsonb; n int := 0; bon jsonb; begin
  r := public.missoes_semana();
  assert (r->>'ok')::boolean and jsonb_array_length(r->'lista') = 3, 'lista: ' || r;
  for m in select * from jsonb_array_elements(r->'lista') loop
    ks := ks || (m->>'k');
    assert (m->>'prog')::int = (m->>'meta')::int, 'progresso cheio pelos registros: ' || m;
    assert not (m->>'pegou')::boolean;
  end loop;
  assert (select count(distinct g) from (values ('corra10','A'),('cante4','A'),('jogos5','A'),('battle4','B'),('cafe3','B'),('hand3','B'),('studio3','C'),('coracao5','C'),('duo4','C')) v(ch, g) where v.ch = any(ks)) = 3, 'uma de cada grupo: ' || ks::text;
  assert public.missoes_semana() = r, 'a mesma lista a semana toda';
  p := public.missoes_semana_pegar('nao_existe'); assert p->>'erro' = 'missao', 'chave fora da lista';
  foreach k in array ks loop
    n := n + 1; p := public.missoes_semana_pegar(k);
    assert (p->>'ok')::boolean and p->>'comida' in ('dango', 'redvelvet', 'gyoza'), k || ': ' || p;
    if n < 3 then assert p->'bonus' = 'null'::jsonb, 'bônus só na 3ª: ' || p; else bon := p->'bonus'; end if;
    p := public.missoes_semana_pegar(k); assert p->>'erro' = 'ja', 'não pega duas vezes';
  end loop;
  assert bon->>'comida' = 'tiramisu' and (bon->>'qtd')::int = 1, 'Tiramisu por fechar as 3: ' || bon;
  assert (public.missoes_semana()->>'bonus')::boolean, 'bônus marcado';
end $$;
-- a outra conta, sem jogar nada: incompleta
do $$ begin perform set_config('tw.uid', '00000000-0000-0000-0000-0000000000b2', false); end $$;
do $$ declare r jsonb; k text; begin
  r := public.missoes_semana(); k := r->'lista'->0->>'k';
  assert (r->'lista'->0->>'prog')::int = 0, 'sem jogo, sem progresso';
  assert public.missoes_semana_pegar(k)->>'erro' = 'incompleta', 'não pega incompleta';
end $$;
-- herbário
do $$ begin perform set_config('tw.uid', '00000000-0000-0000-0000-0000000000a1', false); end $$;
reset role;
insert into private.jardim_flores values ('00000000-0000-0000-0000-0000000000a1', 'sakura', 2), ('00000000-0000-0000-0000-0000000000a1', 'tulipa', 1), ('00000000-0000-0000-0000-0000000000a1', 'lunar', 0);
set role authenticated;
do $$ declare r jsonb; begin
  r := public.herbario_cruzar('sakura', 'lunar'); assert r->>'erro' = 'flores', 'precisa ter as duas: ' || r;
  r := public.herbario_cruzar('sakura', 'sakura'); assert r->>'erro' = 'par', 'flores diferentes';
  r := public.herbario_cruzar('tulipa', 'sakura'); assert (r->>'ok')::boolean and r->>'hibrido' = 'sakura_tulipa', 'cruzou: ' || r;
  r := public.herbario_cruzar('sakura', 'tulipa'); assert r->>'erro' = 'ja', 'par repetido';
  assert (public.herbario_meu()->>'cruzou_hoje')::boolean, 'cruzou hoje';
end $$;
reset role;
update private.jardim_flores set qtd = 3 where flor = 'lunar';
set role authenticated;
do $$ begin assert public.herbario_cruzar('sakura', 'lunar')->>'erro' = 'hoje', 'uma descoberta por dia'; end $$;
reset role;
update private.dia set d = '2026-12-03';
set role authenticated;
do $$ declare r jsonb; begin
  r := public.herbario_cruzar('lunar', 'sakura'); assert (r->>'ok')::boolean and (r->>'total')::int = 2, 'dia seguinte: ' || r;
  r := public.herbario_meu(); assert (select count(*) from jsonb_object_keys(r->'herb')) = 2;
end $$;
reset role;
-- as flores não foram gastas
do $$ begin assert (select sum(qtd) from private.jardim_flores) = 6, 'cruzar não gasta flor'; end $$;
-- insígnias
update private.battle_partidas set resultado = '{"trocou":true}' where tentativa = 1;
do $$ declare i text[]; begin
  i := public.insignias_semana_herbario('00000000-0000-0000-0000-0000000000a1');
  assert i @> array['semana_cheia', 'plano_certeiro', 'botanica'], 'nível 1 das três: ' || i::text;
  assert public.insignias_semana_herbario('00000000-0000-0000-0000-0000000000b2') = '{}', 'a outra conta não tem nada';
  assert (select stars from public.players where nick = 'Fã') = 100 and (select count(*) from public.star_log) = 0, 'nenhuma estrela';
end $$;
SQL
echo "OK missões da semana, herbário e insígnias (proposta 20261130)"
