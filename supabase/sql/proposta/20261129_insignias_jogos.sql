-- TsuLiPa⭐World · Insígnias para os jogos que ainda não davam nenhuma (29/11/2026, PR #135). APLICADA em produção em 30/11/2026 (migração insignias_jogos_20261129).
-- Voz de Ouro (Karaoke⭐Time!), Mão Verde (Bloom⭐Garden!), Arena Invicta (Idol⭐Battle!), Clique Perfeito
-- (Photo⭐Studio!) e Aperto de Mão (Handshake⭐Event!), com níveis 1–3 como as demais. Só contam o que cada jogo já
-- grava; não dão estrela nem mexem em saldo (valem só os pontos de conquista, como toda insígnia).
-- Os níveis são um ponto de partida: conferir no banco quantas partidas cada jogo tem antes de aplicar.
-- Para valer, public.insignias(uuid) precisa somar  || public.insignias_jogos_novas(p_id)  à lista; a leitura do banco
-- foi negada nesta sessão, então faça isso sobre a definição de produção (pg_get_functiondef), não sobre a cópia antiga
-- em supabase/sql/aplicado. Teste local: supabase/tests/novidades_20261129_pg.sh

create or replace function public.insignias_jogos_novas(p_id uuid)
returns text[]
language sql
stable
security definer
set search_path to 'public'
as $function$
  with c as (
    select
      (select count(*) from private.kt_runs where player_id = p_id and finished_at is not null) musicas,
      (select coalesce(sum(qtd), 0) from private.jardim_flores where user_id = p_id)
        + (select count(*) from private.jardim_usos where user_id = p_id) flores,
      (select count(*) from private.battle_partidas where player_id = p_id and vitoria) vitorias,
      (select count(*) from private.studio_mural where user_id = p_id) fotos,
      (select coalesce(sum(acertos), 0) from private.handshake_resultados where user_id = p_id) fas
  )
  select array_remove(array[
    case when musicas >= 200 then 'karaoke_voz:3' when musicas >= 50 then 'karaoke_voz:2' when musicas >= 10 then 'karaoke_voz' end,
    case when flores >= 500 then 'jardim_flores:3' when flores >= 100 then 'jardim_flores:2' when flores >= 20 then 'jardim_flores' end,
    case when vitorias >= 100 then 'battle_arena:3' when vitorias >= 25 then 'battle_arena:2' when vitorias >= 5 then 'battle_arena' end,
    case when fotos >= 100 then 'studio_clique:3' when fotos >= 25 then 'studio_clique:2' when fotos >= 5 then 'studio_clique' end,
    case when fas >= 1000 then 'hs_aperto:3' when fas >= 250 then 'hs_aperto:2' when fas >= 50 then 'hs_aperto' end
  ], null)
  from c
$function$;

revoke all on function public.insignias_jogos_novas(uuid) from public, anon, authenticated;   -- só chamada de dentro de insignias()
