-- TsuLiPa⭐World · Auditoria de 29/11/2026 (PR #135). APLICADA em produção em 30/11/2026 (migração auditoria_indices_e_medicao_20261129).
-- 1) Índices nas 4 ligações entre tabelas que o próprio Supabase aponta sem índice (concurso de visual).
--    Só acelera as buscas e o "apagar conta" (on delete cascade). Não muda nenhum dado nem regra.
--    Os 11 índices marcados como "nunca usados" ficam: a contagem zera a cada reinício e as tabelas são pequenas.
-- 2) Medição da abertura do site: em parte das visitas (1 em 5), o site manda quanto tempo a página levou para abrir,
--    se é celular, o idioma, a versão e quantos erros apareceram. Nada de conta, nick, e-mail ou id de aparelho.
--    Guarda 30 dias. Visitante e jogador podem mandar (como o ranking público); só o admin lê, e só o resumo.
--    Teto de 3.000 medições por dia, para ninguém lotar a tabela. Não mexe em economia, saves nem recompensas.
-- Teste local: supabase/tests/auditoria_20261129_pg.sh

create index if not exists concurso_inscricoes_user_id_idx on private.concurso_inscricoes (user_id);
create index if not exists concurso_premios_user_id_idx on private.concurso_premios (user_id);
create index if not exists concurso_votos_eleitor_idx on private.concurso_votos (eleitor);
create index if not exists concurso_votos_candidato_idx on private.concurso_votos (candidato);

create table if not exists private.medicoes_abertura (
  id bigserial primary key,
  dia date not null default public.hoje_br(),
  primeira_tela integer not null check (primeira_tela between 0 and 60000),   -- ms até a primeira imagem (FCP)
  pronto integer not null check (pronto between 0 and 120000),              -- ms até o DOMContentLoaded
  celular boolean not null,
  idioma text not null check (idioma in ('pt','en','es','id','ja','th')),
  versao text not null check (char_length(versao) <= 20),
  erros smallint not null default 0 check (erros between 0 and 50)
);
create index if not exists medicoes_abertura_dia_idx on private.medicoes_abertura (dia);
alter table private.medicoes_abertura enable row level security;   -- sem política: ninguém lê direto
revoke all on private.medicoes_abertura from public, anon, authenticated;

create or replace function public.medir_abertura(p jsonb)
returns json
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_fcp int; v_pronto int; v_erros int; v_idioma text; v_versao text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then return json_build_object('ok', false, 'erro', 'dados'); end if;
  begin
    v_fcp := round((p->>'primeira_tela')::numeric); v_pronto := round((p->>'pronto')::numeric);
    v_erros := least(50, greatest(0, coalesce(round((p->>'erros')::numeric), 0)));
  exception when others then return json_build_object('ok', false, 'erro', 'dados'); end;
  v_idioma := lower(coalesce(p->>'idioma', '')); v_versao := left(coalesce(p->>'versao', ''), 20);
  if v_fcp is null or v_pronto is null or v_fcp not between 0 and 60000 or v_pronto not between 0 and 120000
     or v_idioma not in ('pt','en','es','id','ja','th') or jsonb_typeof(p->'celular') <> 'boolean' then
    return json_build_object('ok', false, 'erro', 'dados');
  end if;
  if (select count(*) from private.medicoes_abertura where dia = public.hoje_br()) >= 3000 then
    return json_build_object('ok', false, 'erro', 'teto');
  end if;
  insert into private.medicoes_abertura (primeira_tela, pronto, celular, idioma, versao, erros)
    values (v_fcp, v_pronto, (p->>'celular')::boolean, v_idioma, v_versao, v_erros);
  if random() < 0.02 then delete from private.medicoes_abertura where dia < public.hoje_br() - 30; end if;
  return json_build_object('ok', true);
end $function$;

create or replace function public.admin_medicoes_abertura(p_dias integer default 7)
returns json
language sql
stable security definer
set search_path to 'public'
as $function$
  select case when not public.eh_admin() then json_build_object('ok', false) else json_build_object('ok', true,
    'grupos', (select coalesce(json_agg(t order by t.celular desc), '[]'::json) from (
      select m.celular, count(*) n,
             round(percentile_cont(0.5) within group (order by m.primeira_tela)) primeira_tela_p50,
             round(percentile_cont(0.75) within group (order by m.primeira_tela)) primeira_tela_p75,
             round(percentile_cont(0.5) within group (order by m.pronto)) pronto_p50,
             round(percentile_cont(0.75) within group (order by m.pronto)) pronto_p75,
             round(avg(m.erros)::numeric, 2) erros_media
      from private.medicoes_abertura m
      where m.dia > public.hoje_br() - greatest(1, least(coalesce(p_dias, 7), 30))
      group by m.celular) t)) end
$function$;

revoke all on function public.medir_abertura(jsonb) from public;
grant execute on function public.medir_abertura(jsonb) to anon, authenticated;
revoke all on function public.admin_medicoes_abertura(integer) from public, anon;
grant execute on function public.admin_medicoes_abertura(integer) to authenticated;
