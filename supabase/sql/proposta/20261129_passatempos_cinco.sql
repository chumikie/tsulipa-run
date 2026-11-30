-- TsuLiPa⭐World · Passatempos: 5 tipos, os 3 primeiros do dia pagam (29/11/2026, PR #135). APLICADA em produção em 30/11/2026 (migração passatempos_cinco_20261129).
-- Entram 'plateia' (Chamada da plateia) e 'quiz' (Quiz da semana). A economia não muda: continua ★5 por passatempo e
-- no máximo 3 pagos por dia (★15), como hoje; o 4º e o 5º ficam registrados, sem estrela.
-- Base: supabase/migrations/20261121220000_conquistas_perfil.sql. A leitura do banco foi negada nesta sessão, então
-- ANTES DE APLICAR: pg_get_functiondef de public.passatempo_feito e public.passatempos_hoje em produção e conferir que
-- só muda o que está marcado com "29/11". Teste local: supabase/tests/novidades_20261129_pg.sh

alter table private.passatempos drop constraint if exists passatempos_tipo_check;
alter table private.passatempos add constraint passatempos_tipo_check check (tipo in ('caca', 'dif', 'lab', 'plateia', 'quiz'));   -- 29/11

create or replace function public.passatempos_hoje()
 returns json language sql stable security definer set search_path to 'public'
as $$
  select json_build_object(
    'feitos', coalesce((select json_agg(tipo order by em) from private.passatempos where user_id = auth.uid() and dia = public.hoje_br()), '[]'::json),
    'total', (select count(*) from private.passatempos where user_id = auth.uid()),
    'premio', 5,
    'pagos_por_dia', 3);   -- 29/11
$$;

create or replace function public.passatempo_feito(p_tipo text)
 returns json language plpgsql security definer set search_path to 'public'
as $$
declare v_uid uuid := auth.uid(); v_stars int; v_pago boolean := false; v_hoje int;
begin
  if v_uid is null then return json_build_object('ok', false, 'erro', 'login'); end if;
  if p_tipo is null or p_tipo not in ('caca', 'dif', 'lab', 'plateia', 'quiz') then return json_build_object('ok', false, 'erro', 'tipo'); end if;   -- 29/11
  perform 1 from public.players where id = v_uid and not coalesce(bloqueado, false) for update;
  if not found then return json_build_object('ok', false, 'erro', 'sem_conta'); end if;
  select count(*) into v_hoje from private.passatempos where user_id = v_uid and dia = public.hoje_br();   -- 29/11: quantos já fez hoje
  insert into private.passatempos (user_id, dia, tipo) values (v_uid, public.hoje_br(), p_tipo) on conflict do nothing;
  if found and v_hoje < 3 then   -- 29/11: só os 3 primeiros do dia pagam
    v_pago := true;
    update public.players set stars = stars + 5, updated_at = now() where id = v_uid returning stars into v_stars;
    insert into public.star_log (user_id, delta, reason) values (v_uid, 5, 'passatempo');
  end if;
  return json_build_object('ok', true, 'pago', v_pago, 'premio', case when v_pago then 5 else 0 end, 'stars', v_stars,
    'total', (select count(*) from private.passatempos where user_id = v_uid));
end $$;

revoke all on function public.passatempos_hoje() from public, anon;
revoke all on function public.passatempo_feito(text) from public, anon;
grant execute on function public.passatempos_hoje() to authenticated;
grant execute on function public.passatempo_feito(text) to authenticated;
