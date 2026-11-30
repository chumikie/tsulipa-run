-- TsuLiPa⭐World · Missões da semana e herbário no servidor + 3 insígnias (30/11/2026, PR #135). APLICADA em produção em 30/11/2026 (migração semana_herbario_insignias_20261130).
--
-- 1) Missões da semana (public.missoes_semana / public.missoes_semana_pegar)
--    O progresso sai do que cada jogo JÁ grava no banco (corridas, músicas, partidas, dias de Café/Handshake, fotos do
--    mural, corações, cenas do Duo), então vale em qualquer aparelho e não dá para inventar jogo. Toda segunda (Brasília)
--    saem 3 missões, uma de cada grupo, sorteadas por conta. Pegar o prêmio só marca aqui que foi pego e devolve qual
--    comidinha é: a comida entra na lancheira do pet no aparelho (o pet é salvo do lado do jogador, como hoje).
--    Nenhuma estrela, nenhum saldo: não mexe em players.stars nem em star_log.
-- 2) Herbário (public.herbario_meu / public.herbario_cruzar)
--    Cruzar 2 flores diferentes que a conta tem em private.jardim_flores (não gasta nenhuma), uma descoberta por dia,
--    6 híbridos possíveis. Antes ficava só no aparelho; aqui passa a contar para a insígnia Botânica.
-- 3) Insígnias: Semana cheia (semanas com as 3 missões pegas), Plano certeiro (vitórias do Idol⭐Battle! em que o
--    Plano B trocou os cards; depende da proposta 20261130_battle_plano_b.sql) e Botânica (híbridos no herbário).
--    Para valer, public.insignias(uuid) precisa somar  || public.insignias_semana_herbario(p_id)  à lista, sobre a
--    definição de produção (pg_get_functiondef), como na proposta 20261129_insignias_jogos.sql.
-- Teste local: supabase/tests/semana_herbario_20261130_pg.sh (também roda no CI).

create schema if not exists private;

-- ===== Missões da semana =====
create table if not exists private.missoes_semana_pegas (
  user_id uuid not null references public.players(id) on delete cascade,
  semana date not null,
  chave text not null,                 -- a chave da missão, ou 'bonus' (as 3 da semana)
  pegou_em timestamptz not null default now(),
  primary key (user_id, semana, chave)
);
alter table private.missoes_semana_pegas enable row level security;

-- Segunda-feira da semana de hoje (Brasília)
create or replace function public.semana_br() returns date
language sql stable set search_path to 'public'
as $f$ select (public.hoje_br() - ((extract(isodow from public.hoje_br())::int) - 1)) $f$;

-- Catálogo: chave, grupo, meta, comida, quantidade
create or replace function private.missoes_semana_catalogo()
returns table (chave text, grupo text, meta int, comida text, qtd int)
language sql immutable set search_path to ''
as $f$ values
  ('corra10','A',10,'dango',2), ('cante4','A',4,'dango',2), ('jogos5','A',5,'dango',2),
  ('battle4','B',4,'redvelvet',1), ('cafe3','B',3,'redvelvet',1), ('hand3','B',3,'redvelvet',1),
  ('studio3','C',3,'gyoza',3), ('coracao5','C',5,'gyoza',3), ('duo4','C',4,'gyoza',3)
$f$;

-- As 3 da semana para uma conta: uma por grupo, pelo md5 de (semana, conta, grupo)
create or replace function private.missoes_semana_lista(p_id uuid, p_semana date)
returns text[] language sql stable set search_path to ''
as $f$
  select array_agg(escolha order by grupo) from (
    select grupo, (array_agg(chave order by chave))[1 + (('x' || substr(md5(p_semana::text || '|' || p_id::text || '|' || grupo), 1, 7))::bit(28)::int % count(*)::int)] escolha
    from private.missoes_semana_catalogo() group by grupo
  ) g
$f$;

-- Progresso de uma missão na semana, contado nos registros que os jogos já guardam
create or replace function private.missoes_semana_progresso(p_id uuid, p_semana date, p_chave text)
returns int language plpgsql stable security definer set search_path to ''
as $f$
declare ini timestamptz := (p_semana::timestamp + interval '3 hours'); fim timestamptz := ((p_semana + 7)::timestamp + interval '3 hours');
begin
  return case p_chave
    when 'corra10' then (select count(*) from public.runs where user_id = p_id and finished_at >= ini and finished_at < fim and coalesce(score, 0) > 0)
    when 'cante4' then (select count(*) from private.kt_runs where player_id = p_id and finished_at >= ini and finished_at < fim)
    when 'battle4' then (select count(*) from private.battle_partidas where player_id = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'cafe3' then (select count(*) from private.cafe_resultados where user_id = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'hand3' then (select count(*) from private.handshake_resultados where user_id = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'studio3' then (select count(*) from private.studio_mural where user_id = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'coracao5' then (select count(*) from public.coracoes where de = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'duo4' then (select count(*) from public.duo_log where de = p_id and dia >= p_semana and dia < p_semana + 7)
    when 'jogos5' then (
      (select (exists(select 1 from public.runs where user_id = p_id and finished_at >= ini and finished_at < fim and coalesce(score, 0) > 0))::int)
      + (select (exists(select 1 from private.kt_runs where player_id = p_id and finished_at >= ini and finished_at < fim))::int)
      + (select (exists(select 1 from private.battle_partidas where player_id = p_id and dia >= p_semana and dia < p_semana + 7))::int)
      + (select (exists(select 1 from private.cafe_resultados where user_id = p_id and dia >= p_semana and dia < p_semana + 7))::int)
      + (select (exists(select 1 from private.handshake_resultados where user_id = p_id and dia >= p_semana and dia < p_semana + 7))::int)
      + (select (exists(select 1 from private.studio_mural where user_id = p_id and dia >= p_semana and dia < p_semana + 7))::int)
      + (select (exists(select 1 from public.duo_log where de = p_id and dia >= p_semana and dia < p_semana + 7))::int))
    else 0 end;
end $f$;

create or replace function public.missoes_semana()
returns jsonb language plpgsql stable security definer set search_path to ''
as $f$
declare u uuid := auth.uid(); s date := public.semana_br(); r jsonb := '[]'::jsonb; k text; c record;
begin
  if u is null then return jsonb_build_object('ok', false, 'erro', 'login'); end if;
  foreach k in array private.missoes_semana_lista(u, s) loop
    select * into c from private.missoes_semana_catalogo() x where x.chave = k;
    r := r || jsonb_build_array(jsonb_build_object('k', k, 'meta', c.meta, 'comida', c.comida, 'qtd', c.qtd,
      'prog', least(c.meta, private.missoes_semana_progresso(u, s, k)),
      'pegou', exists(select 1 from private.missoes_semana_pegas p where p.user_id = u and p.semana = s and p.chave = k)));
  end loop;
  return jsonb_build_object('ok', true, 'semana', s, 'lista', r,
    'bonus', exists(select 1 from private.missoes_semana_pegas p where p.user_id = u and p.semana = s and p.chave = 'bonus'));
end $f$;

create or replace function public.missoes_semana_pegar(p_chave text)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare u uuid := auth.uid(); s date := public.semana_br(); c record; lista text[]; bonus jsonb := null; n int;
begin
  if u is null then return jsonb_build_object('ok', false, 'erro', 'login'); end if;
  lista := private.missoes_semana_lista(u, s);
  if not (p_chave = any(lista)) then return jsonb_build_object('ok', false, 'erro', 'missao'); end if;
  select * into c from private.missoes_semana_catalogo() x where x.chave = p_chave;
  if private.missoes_semana_progresso(u, s, p_chave) < c.meta then return jsonb_build_object('ok', false, 'erro', 'incompleta'); end if;
  insert into private.missoes_semana_pegas (user_id, semana, chave) values (u, s, p_chave) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'erro', 'ja'); end if;
  if (select count(*) from private.missoes_semana_pegas p where p.user_id = u and p.semana = s and p.chave = any(lista)) = 3 then
    insert into private.missoes_semana_pegas (user_id, semana, chave) values (u, s, 'bonus') on conflict do nothing;
    get diagnostics n = row_count;
    if n = 1 then bonus := jsonb_build_object('comida', 'tiramisu', 'qtd', 1); end if;
  end if;
  return jsonb_build_object('ok', true, 'comida', c.comida, 'qtd', c.qtd, 'bonus', bonus);
end $f$;

-- ===== Herbário =====
create table if not exists private.herbario (
  user_id uuid not null references public.players(id) on delete cascade,
  hibrido text not null check (hibrido in ('sakura_tulipa','sakura_girassol','sakura_lunar','tulipa_girassol','tulipa_lunar','girassol_lunar')),
  dia date not null,
  primary key (user_id, hibrido)
);
alter table private.herbario enable row level security;

create or replace function public.herbario_meu()
returns jsonb language sql stable security definer set search_path to ''
as $f$
  select case when auth.uid() is null then jsonb_build_object('ok', false, 'erro', 'login') else jsonb_build_object('ok', true,
    'herb', coalesce((select jsonb_object_agg(hibrido, dia) from private.herbario where user_id = auth.uid()), '{}'::jsonb),
    'cruzou_hoje', exists(select 1 from private.herbario where user_id = auth.uid() and dia = public.hoje_br())) end
$f$;

create or replace function public.herbario_cruzar(p_a text, p_b text)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare u uuid := auth.uid(); ordem text[] := array['sakura','tulipa','girassol','lunar']; ia int; ib int; k text;
begin
  if u is null then return jsonb_build_object('ok', false, 'erro', 'login'); end if;
  ia := array_position(ordem, p_a); ib := array_position(ordem, p_b);
  if ia is null or ib is null or ia = ib then return jsonb_build_object('ok', false, 'erro', 'par'); end if;
  if (select count(*) from private.jardim_flores where user_id = u and flor in (p_a, p_b) and qtd > 0) < 2 then
    return jsonb_build_object('ok', false, 'erro', 'flores'); end if;
  k := case when ia < ib then p_a || '_' || p_b else p_b || '_' || p_a end;
  perform pg_advisory_xact_lock(hashtext('herbario:' || u::text));
  if exists(select 1 from private.herbario where user_id = u and hibrido = k) then return jsonb_build_object('ok', false, 'erro', 'ja', 'hibrido', k); end if;
  if exists(select 1 from private.herbario where user_id = u and dia = public.hoje_br()) then return jsonb_build_object('ok', false, 'erro', 'hoje'); end if;
  insert into private.herbario (user_id, hibrido, dia) values (u, k, public.hoje_br());
  return jsonb_build_object('ok', true, 'hibrido', k, 'total', (select count(*) from private.herbario where user_id = u));
end $f$;

-- ===== Insígnias =====
create or replace function public.insignias_semana_herbario(p_id uuid)
returns text[] language sql stable security definer set search_path to 'public'
as $f$
  with c as (
    select
      (select count(*) from private.missoes_semana_pegas where user_id = p_id and chave = 'bonus') semanas,
      (select count(*) from private.battle_partidas where player_id = p_id and vitoria and coalesce(resultado->>'trocou', '') = 'true') planos,
      (select count(*) from private.herbario where user_id = p_id) hibridos
  )
  select array_remove(array[
    case when semanas >= 12 then 'semana_cheia:3' when semanas >= 4 then 'semana_cheia:2' when semanas >= 1 then 'semana_cheia' end,
    case when planos >= 20 then 'plano_certeiro:3' when planos >= 5 then 'plano_certeiro:2' when planos >= 1 then 'plano_certeiro' end,
    case when hibridos >= 6 then 'botanica:3' when hibridos >= 4 then 'botanica:2' when hibridos >= 2 then 'botanica' end
  ], null)
  from c
$f$;

revoke all on function public.semana_br() from public, anon;
grant execute on function public.semana_br() to authenticated;
revoke all on function private.missoes_semana_catalogo() from public, anon, authenticated;
revoke all on function private.missoes_semana_lista(uuid, date) from public, anon, authenticated;
revoke all on function private.missoes_semana_progresso(uuid, date, text) from public, anon, authenticated;
revoke all on function public.missoes_semana() from public, anon;
grant execute on function public.missoes_semana() to authenticated;
revoke all on function public.missoes_semana_pegar(text) from public, anon;
grant execute on function public.missoes_semana_pegar(text) to authenticated;
revoke all on function public.herbario_meu() from public, anon;
grant execute on function public.herbario_meu() to authenticated;
revoke all on function public.herbario_cruzar(text, text) from public, anon;
grant execute on function public.herbario_cruzar(text, text) to authenticated;
revoke all on function public.insignias_semana_herbario(uuid) from public, anon, authenticated;   -- só de dentro de insignias()
