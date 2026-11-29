-- TsuLiPa⭐World · Fotografia das funções de admin que só existiam no banco (29/11/2026, auditoria da PR #135)
-- NÃO É MIGRAÇÃO. NÃO EXECUTAR. Registro de leitura (pg_get_functiondef), sem nenhuma mudança no banco.
-- Por quê: das 23 funções public.admin_* do banco, estas 10 não tinham o código em supabase/migrations nem em supabase/sql.
-- Conferido na leitura: todas são SECURITY DEFINER com search_path fixo, a primeira coisa que fazem é checar
-- public.eh_admin(), e o EXECUTE é só de authenticated e service_role (anon e public sem acesso).
-- Cada bloco abaixo é exatamente o texto do banco; o md5 do texto está na linha "-- md5:" e é cobrado pelo teste
-- tests/auditoria-site-20261129.test.js. Se alguém mudar a função no banco, atualize esta fotografia junto.

-- md5: 92dc5b4942b3fee98f8d85a31b449fc2
CREATE OR REPLACE FUNCTION public.admin_acao(p_acao text, p_alvo text, p_valor text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid; novo text; tent int := 0;
begin
  if not public.eh_admin() then return json_build_object('ok', false, 'erro', 'admin'); end if;
  if p_acao = 'apagar_recado' then
    delete from public.recados where id = p_alvo::bigint; return json_build_object('ok', found);
  elsif p_acao = 'recados_on' then
    insert into public.config values ('recados_on', to_jsonb(coalesce(p_valor, 'true')::boolean)) on conflict (chave) do update set valor = excluded.valor;
    return json_build_object('ok', true, 'on', coalesce(p_valor, 'true')::boolean);
  end if;
  select id into uid from public.players where lower(nick) = lower(btrim(coalesce(p_alvo, '')));
  if uid is null then return json_build_object('ok', false, 'erro', 'perfil'); end if;
  if p_acao = 'limpar_frase' then
    update public.players set frase = '' where id = uid; return json_build_object('ok', true);
  elsif p_acao = 'bloquear' then
    if exists (select 1 from public.admins where user_id = uid) then return json_build_object('ok', false, 'erro', 'admin'); end if;
    update public.players set bloqueado = coalesce(p_valor, 'true')::boolean where id = uid; return json_build_object('ok', true);
  elsif p_acao = 'renomear' then
    loop
      novo := 'Idol' || lpad((floor(random() * 10000))::int::text, 4, '0'); tent := tent + 1;
      exit when not exists (select 1 from public.players where lower(nick) = lower(novo)) or tent > 20;
    end loop;
    update public.players set nick = novo where id = uid;
    update public.leaderboard set name = novo where user_id = uid;
    return json_build_object('ok', true, 'nick', novo);
  elsif p_acao = 'duo_on' then   -- tirar/devolver do Moon⭐Duo! e dos outdoors
    update public.players set duo_on = coalesce(p_valor, 'true')::boolean where id = uid; return json_build_object('ok', true);
  elsif p_acao = 'limpar_foto' then   -- foto do perfil volta a ser a automática (some dos outdoors até escolher outra)
    update public.players set avatar = null where id = uid; return json_build_object('ok', true);
  end if;
  return json_build_object('ok', false, 'erro', 'acao');
end $function$
;

-- md5: 77d5111a1ba3902dc9cae5ff2d2a18d8
CREATE OR REPLACE FUNCTION public.admin_aviso(p_texto text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.eh_admin() then return json_build_object('ok', false, 'erro', 'admin'); end if;
  insert into public.config values ('aviso', to_jsonb(left(btrim(coalesce(p_texto, '')), 140))) on conflict (chave) do update set valor = excluded.valor;
  insert into public.admin_log (admin, acao, motivo) values (auth.uid(), 'aviso', left(coalesce(p_texto, ''), 80));
  return json_build_object('ok', true);
end $function$
;

-- md5: 4c1ed8113080b39f55405b731a861db3
CREATE OR REPLACE FUNCTION public.admin_contas()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when not public.eh_admin() then '[]'::json else (select coalesce(json_agg(t order by lower(t.nick)), '[]'::json) from (
    select p.nick, p.best, p.stars, p.created_at desde, p.updated_at ativo, coalesce(p.bloqueado, false) bloqueado,
           greatest(p.corridas_total, (select count(*) from public.leaderboard l where l.user_id = p.id)) corridas
    from public.players p) t) end
$function$
;

-- md5: 1b2a500c78f5aaff76ee71feb295fa88
CREATE OR REPLACE FUNCTION public.admin_dar(p_nick text, p_tipo text, p_valor text, p_motivo text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid; v integer; usado integer; antes integer; depois integer; ins text[];
begin
  if not public.eh_admin() then return json_build_object('ok', false, 'erro', 'admin'); end if;
  select id into uid from public.players where lower(nick) = lower(btrim(coalesce(p_nick, '')));
  if uid is null then return json_build_object('ok', false, 'erro', 'perfil'); end if;
  if p_tipo = 'estrelas' then
    v := nullif(btrim(coalesce(p_valor, '')), '')::integer;
    if v is null or v = 0 or abs(v) > 2000 then return json_build_object('ok', false, 'erro', 'valor'); end if;
    select coalesce(sum(abs(valor::integer)), 0) into usado from public.admin_log
      where admin = auth.uid() and acao = 'estrelas' and (created_at at time zone 'America/Sao_Paulo')::date = public.hoje_br();
    if usado + abs(v) > 10000 then return json_build_object('ok', false, 'erro', 'teto', 'usado', usado); end if;
    select stars into antes from public.players where id = uid for update;
    update public.players set stars = greatest(0, stars + v), updated_at = now() where id = uid returning stars into depois;
    if depois <> antes then insert into public.star_log (user_id, delta, reason) values (uid, depois - antes, left('admin:' || coalesce(p_motivo, ''), 40)); end if;
  elsif p_tipo = 'item' then
    if (select preco from public.visual_preco(p_valor)) is null then return json_build_object('ok', false, 'erro', 'item'); end if;
    update public.players set visuais = array_append(visuais, p_valor), updated_at = now() where id = uid and not (p_valor = any(visuais));
  elsif p_tipo = 'insignia' then
    if p_valor not in ('esp_evento', 'esp_destaque', 'esp_fundador') then return json_build_object('ok', false, 'erro', 'insignia'); end if;
    select insignias_extra into ins from public.players where id = uid;
    update public.players set insignias_extra = case when p_valor = any(ins) then array_remove(ins, p_valor) else array_append(ins, p_valor) end where id = uid;
  else return json_build_object('ok', false, 'erro', 'acao');
  end if;
  insert into public.admin_log (admin, acao, alvo, valor, motivo) values (auth.uid(), p_tipo, p_nick, p_valor, left(coalesce(p_motivo, ''), 80));
  return json_build_object('ok', true, 'stars', depois);
end $function$
;

-- md5: f283fa47205ff4b9f3d8347ba38e241d
CREATE OR REPLACE FUNCTION public.admin_extra()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when not public.eh_admin() then json_build_object('ok', false) else json_build_object('ok', true,
    'aviso', (select valor #>> '{}' from public.config where chave = 'aviso'),
    -- só os presentes criados pela moderação (os do Moon⭐Duo! entre jogadores não aparecem aqui)
    'presentes', (select coalesce(json_agg(t order by t.id desc), '[]'::json) from (select pr.id, pr.estrelas, pr.item, pr.camarim, pr.mensagem, pr.expira,
                  (select count(*) from public.presentes_resgates r where r.presente_id = pr.id) resgates
                  from public.presentes pr where pr.ativo and pr.expira > now() and coalesce(pr.mensagem, '') not like 'duo:%') t),
    'log', (select coalesce(json_agg(t), '[]'::json) from (select l.acao, l.alvo, l.valor, l.motivo, l.created_at from public.admin_log l order by l.id desc limit 20) t)) end
$function$
;

-- md5: 8c09096ac5565fcdd66ff5d368594520
CREATE OR REPLACE FUNCTION public.admin_extrato(p_nick text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when not public.eh_admin() then json_build_object('ok', false) else json_build_object('ok', true,
    'stars', (select stars from public.players where lower(nick) = lower(btrim(coalesce(p_nick, '')))),
    'lista', (select coalesce(json_agg(t), '[]'::json) from (select s.delta, s.reason, s.created_at from public.star_log s join public.players p on p.id = s.user_id
              where lower(p.nick) = lower(btrim(coalesce(p_nick, ''))) order by s.created_at desc limit 50) t)) end
$function$
;

-- md5: bbf9da686b34bcc3bd9192711d283ac2
CREATE OR REPLACE FUNCTION public.admin_missoes_completar()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare it json; n int := 0; tot int := 0; p public.players; v_dia date := public.hoje_br();
begin
  if not public.eh_admin() then return json_build_object('ok', false, 'erro', 'admin'); end if;
  for it in select x from json_array_elements(public.missoes()) x loop
    if not (it->>'feito')::boolean then
      insert into public.missoes_feitas (user_id, dia, k, premio) values (auth.uid(), v_dia, it->>'k', (it->>'premio')::int) on conflict do nothing;
      if found then n := n + 1; tot := tot + (it->>'premio')::int; end if;
    end if;
  end loop;
  if tot > 0 then
    update public.players set stars = stars + tot, updated_at = now() where id = auth.uid();
    insert into public.star_log (user_id, delta, reason) values (auth.uid(), tot, 'missao_admin');
  end if;
  select * into p from public.players where id = auth.uid();
  return json_build_object('ok', true, 'feitas', n, 'premio', tot, 'stars', p.stars);
end;
$function$
;

-- md5: b10098e851feffd4466d82725bfd6daa
CREATE OR REPLACE FUNCTION public.admin_painel()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.eh_admin() then return json_build_object('ok', false); end if;
  return json_build_object('ok', true, 'recados_on', public.recados_globais_on(),
    'recados', (select coalesce(json_agg(t), '[]'::json) from (select r.id, a.nick de, b.nick para, r.texto, r.created_at from public.recados r join public.players a on a.id = r.de join public.players b on b.id = r.para order by r.created_at desc limit 40) t),
    'frases', (select coalesce(json_agg(t), '[]'::json) from (select nick, frase from public.players where frase <> '' order by updated_at desc limit 30) t),
    'bloqueados', (select coalesce(json_agg(nick), '[]'::json) from public.players where bloqueado),
    'contas', (select count(*) from public.players));
end $function$
;

-- md5: 26d447e1a45b7aeee6e62dcd0e157c03
CREATE OR REPLACE FUNCTION public.admin_presente(p_acao text, p_estrelas integer DEFAULT 0, p_item text DEFAULT NULL::text, p_camarim text DEFAULT NULL::text, p_msg text DEFAULT ''::text, p_dias integer DEFAULT 7, p_id bigint DEFAULT NULL::bigint, p_nick text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare nid bigint; alvo uuid;
begin
  if not public.eh_admin() then return json_build_object('ok', false, 'erro', 'admin'); end if;
  if p_acao = 'criar' then
    if nullif(btrim(coalesce(p_nick, '')), '') is not null then
      select id into alvo from public.players where lower(nick) = lower(btrim(p_nick));
      if alvo is null then return json_build_object('ok', false, 'erro', 'perfil'); end if;
    end if;
    if coalesce(p_estrelas, 0) not between 0 and 2000 or coalesce(p_dias, 0) not between 1 and 30 then return json_build_object('ok', false, 'erro', 'valor'); end if;
    if nullif(p_item, '') is not null and (select preco from public.visual_preco(p_item)) is null then return json_build_object('ok', false, 'erro', 'item'); end if;
    if coalesce(p_estrelas, 0) = 0 and nullif(p_item, '') is null and nullif(p_camarim, '') is null and (alvo is null or btrim(coalesce(p_msg, '')) = '') then return json_build_object('ok', false, 'erro', 'vazio'); end if;
    insert into public.presentes (estrelas, item, camarim, mensagem, expira, para)
      values (coalesce(p_estrelas, 0), nullif(p_item, ''), left(nullif(p_camarim, ''), 40), left(coalesce(p_msg, ''), 140), now() + make_interval(days => p_dias), alvo) returning id into nid;
    insert into public.admin_log (admin, acao, alvo, valor, motivo) values (auth.uid(), case when alvo is null then 'presente' else 'presente_pessoal' end, p_nick, nid::text, left(coalesce(p_msg, ''), 80));
    return json_build_object('ok', true, 'id', nid);
  elsif p_acao = 'encerrar' then
    update public.presentes set ativo = false where id = p_id;
    insert into public.admin_log (admin, acao, valor) values (auth.uid(), 'presente_fim', p_id::text);
    return json_build_object('ok', true);
  end if;
  return json_build_object('ok', false, 'erro', 'acao');
end $function$
;

-- md5: 09304f1d32b94e9bcfb09dad8986c1b1
CREATE OR REPLACE FUNCTION public.admin_resumo()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when not public.eh_admin() then json_build_object('ok', false) else json_build_object('ok', true,
    'corridas', (select count(*) from public.leaderboard where (created_at at time zone 'America/Sao_Paulo')::date = public.hoje_br()),
    'jogadores', (select count(distinct user_id) from public.leaderboard where (created_at at time zone 'America/Sao_Paulo')::date = public.hoje_br()),
    'gacha', (select count(*) from public.gacha where dia = public.hoje_br()),
    'duo', (select count(*) from public.duo_log where dia = public.hoje_br()),
    'duo_pres', (select count(*) from public.duo_presentes where dia = public.hoje_br()),
    'missoes', (select count(*) from public.missoes_feitas where dia = public.hoje_br()),
    'estrelas', (select coalesce(sum(delta), 0) from public.star_log where delta > 0 and (created_at at time zone 'America/Sao_Paulo')::date = public.hoje_br()),
    'fora_duo', (select count(*) from public.players where not duo_on),
    'aniver', (select coalesce(json_agg(nick order by nick), '[]'::json) from public.players where public.aniver_hoje(aniver)),
    'duo_top', (select coalesce(json_agg(t), '[]'::json) from (select p.nick, count(*) n from public.duo_log d join public.players p on p.id = d.para where d.dia > public.hoje_br() - 7 group by p.nick order by n desc limit 5) t)
  ) end
$function$
;
