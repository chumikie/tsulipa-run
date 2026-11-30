-- TsuLiPa⭐World · Concurso semanal do Photo⭐Studio! (30/11/2026, PR #135). APLICADA em produção em 30/11/2026 (migração studio_concurso_20261130).
--
-- O mural, os corações (1 por pessoa por foto, até 60 por dia, nunca na própria) e o tema da semana já existem
-- (20261114_studio_mural, 20261115_studio_tema_semana). Esta proposta só LÊ o que já é gravado e monta o placar:
--   • Concorre a foto do mural publicada no tema do dia em que foi publicada (a mesma regra do ★3 do tema).
--   • A semana do concurso é a semana do mural: segunda a domingo (Brasília), a mesma dos corações e da Capa.
--   • Placar parcial da semana atual (top 3) e pódio fechado da semana passada (top 3). Empate: quem publicou antes.
--   • Não grava nada, não dá estrelas, não muda corações nem a Capa. Contas bloqueadas ficam de fora.
-- O site usa public.studio_concurso() quando existe; sem ela, monta o parcial com os dados de studio_mural()
-- (mesma regra) e o mapa mostra a Capa da semana no lugar do vencedor.
-- Teste local: supabase/tests/studio_concurso_20261130_pg.sh

-- tema de um dia (o tema troca todo domingo; mesma régua de private.studio_tema_semana e do studio.js)
create or replace function private.studio_tema_de(d date)
returns text
language sql immutable
set search_path to ''
as $$
  select (array['neon','ceu','sol','flores','palco','close','fofura'])[((floor((d - date '2026-11-01') / 7.0)::int % 7) + 7) % 7 + 1];
$$;

create or replace function public.studio_concurso()
returns json
language sql stable security definer
set search_path to ''
as $f$
  with s as (select private.studio_semana(public.hoje_br()) as atual),
  posts as (
    select m.id, m.user_id, pl.nick, pl.avatar, m.escolhas, m.estrelas, m.dia, m.criado,
      (select count(*) from private.studio_coracoes h where h.post_id = m.id)::int as coracoes,
      case when m.dia >= (select atual from s) then 'atual' else 'passada' end as semana
    from private.studio_mural m
    join public.players pl on pl.id = m.user_id and not coalesce(pl.bloqueado, false)
    where m.dia >= (select atual from s) - 7
      and private.studio_no_tema(m.escolhas, private.studio_tema_de(m.dia))
  ),
  r as (
    select p.*, row_number() over (partition by semana order by coracoes desc, criado asc) as pos from posts p
  )
  select pg_catalog.json_build_object(
    'ok', true,
    'tema', private.studio_tema_de(public.hoje_br()),
    'inicio', (select atual from s),
    'parcial', coalesce((select pg_catalog.json_agg(pg_catalog.json_build_object('pos', pos, 'id', id, 'nick', nick, 'avatar', avatar,
        'escolhas', escolhas, 'estrelas', estrelas, 'coracoes', coracoes, 'minha', user_id = (select auth.uid())) order by pos)
        from r where semana = 'atual' and pos <= 3), '[]'::json),
    'passada', coalesce((select pg_catalog.json_agg(pg_catalog.json_build_object('pos', pos, 'id', id, 'nick', nick, 'avatar', avatar,
        'escolhas', escolhas, 'estrelas', estrelas, 'coracoes', coracoes, 'minha', user_id = (select auth.uid())) order by pos)
        from r where semana = 'passada' and pos <= 3 and coracoes > 0), '[]'::json),
    'minha_pos', (select pos from r where semana = 'atual' and user_id = (select auth.uid()) order by pos limit 1),
    'concorrentes', (select count(*) from r where semana = 'atual')
  )
  where (select auth.uid()) is not null
$f$;

revoke all on function private.studio_tema_de(date) from public, anon, authenticated;
revoke all on function public.studio_concurso() from public, anon;
grant execute on function public.studio_concurso() to authenticated, service_role;
