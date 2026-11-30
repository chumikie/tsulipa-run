-- TsuLiPa⭐World · Liga as insígnias novas da PR #135 em public.insignias(uuid). APLICADA em produção em 30/11/2026 (migração insignias_somar_20261130).
--
-- Por quê: 20261129_insignias_jogos.sql e 20261130_semana_herbario_insignias.sql criam funções que calculam insígnias
-- novas, mas nenhuma delas aparece no perfil enquanto public.insignias(uuid) não somar o resultado. Editar essa função
-- à mão sobre uma cópia antiga apagaria o que outra pessoa tenha mudado no banco. Este bloco lê a definição QUE ESTÁ NO
-- BANCO (pg_get_functiondef), acha a linha-âncora e encaixa as duas somas logo depois dela, sem tocar no resto.
--
-- Segurança:
--   • Se a âncora não existir exatamente uma vez, para com erro e não muda nada (alguém mexeu: revisar à mão).
--   • Se a soma já estiver lá, não repete (pode rodar de novo).
--   • Soma só as funções que existem: aplicar antes as duas propostas que quiser ligar.
--   • Mantém dono, SECURITY DEFINER e grants (create or replace preserva os privilégios).
-- Ordem: 20261129_insignias_jogos.sql e/ou 20261130_semana_herbario_insignias.sql → este arquivo.
-- Teste local: supabase/tests/propostas_cadeia_20261130_pg.sh

do $$
declare
  def text;
  ancora constant text := '|| coalesce((select insignias_jogos from pl), ''{}'')';
  soma text := '';
  n int;
begin
  select pg_get_functiondef('public.insignias(uuid)'::regprocedure) into def;

  if to_regprocedure('public.insignias_jogos_novas(uuid)') is not null
     and position('public.insignias_jogos_novas(p_id)' in def) = 0 then
    soma := soma || E'\n      || public.insignias_jogos_novas(p_id)';
  end if;
  if to_regprocedure('public.insignias_semana_herbario(uuid)') is not null
     and position('public.insignias_semana_herbario(p_id)' in def) = 0 then
    soma := soma || E'\n      || public.insignias_semana_herbario(p_id)';
  end if;

  if soma = '' then
    raise notice 'insignias(): nada a somar (já ligado ou funções novas ausentes)';
    return;
  end if;

  n := (length(def) - length(replace(def, ancora, ''))) / length(ancora);
  if n <> 1 then
    raise exception 'insignias(): âncora encontrada % vezes (esperado 1); revisar a definição à mão', n;
  end if;

  execute replace(def, ancora, ancora || soma);
  raise notice 'insignias(): somado%', replace(soma, E'\n      ', ' ');
end $$;
