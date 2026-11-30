-- Idol⭐Battle!: Plano B (proposta de 30/11/2026). APLICADA em produção em 30/11/2026 (migração battle_plano_b_20261130).
-- O que muda: nova assinatura battle_jogar(p_unit, p_requisicao, p_plano_b). Com p_plano_b = true, se a
-- 1ª rodada for perdida, o 2º e o 3º card trocam de lugar antes de as rodadas 2 e 3 serem calculadas.
-- A versão de 2 argumentos passa a chamar a nova com p_plano_b = false: o resultado dela é idêntico ao de hoje.
-- Não muda prêmio (★5 na 1ª vitória do dia), limite (5 por dia), sorteio do rival, ±1 do dia nem torcida.
-- O resultado ganha 'plano_b' e 'trocou'. A tentativa continua idempotente pela requisição.
-- Base: supabase/sql/aplicado/20261114_idol_battle_v3_torcida.sql. Antes de aplicar, conferir com
-- pg_get_functiondef('public.battle_jogar(jsonb,uuid)'::regprocedure) que a produção ainda é essa versão.

create or replace function public.battle_jogar(p_unit jsonb, p_requisicao uuid, p_plano_b boolean)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $fn$
declare
 v_uid uuid:=auth.uid(); v_p public.players; v_dia date:=public.hoje_br();
 v_ja jsonb; v_tentativas integer; v_starter boolean; v_qtd integer;
 v_i integer; v_nick text; v_card public.players; v_rival jsonb; v_op jsonb;
 v_a jsonb; v_c int; v_d int; v_ch int; v_boost int; v_eu int; v_eles int;
 v_sorte int; v_pos int; v_venceu boolean; v_vitorias int:=0;
 v_rodadas jsonb:='[]'::jsonb; v_premio smallint:=0; v_result jsonb;
 v_tor text; v_bonus int;
 v_ordem jsonb:=p_unit; v_trocou boolean:=false;
begin
 if v_uid is null then return jsonb_build_object('ok',false,'erro','sem_conta'); end if;
 if p_requisicao is null or p_unit is null or jsonb_typeof(p_unit)<>'array'
   or jsonb_array_length(p_unit)<>3 then
   return jsonb_build_object('ok',false,'erro','unit'); end if;
 -- A mesma linha travada protege tentativas, prêmio e estrelas contra concorrência.
 select * into v_p from public.players
   where id=v_uid and not coalesce(bloqueado,false) for update;
 if not found then return jsonb_build_object('ok',false,'erro','sem_conta'); end if;
 select resultado into v_ja from private.battle_partidas
   where player_id=v_uid and requisicao=p_requisicao;
 if found then return v_ja; end if;
 select count(*) into v_tentativas from private.battle_partidas
   where player_id=v_uid and dia=v_dia;
 if v_tentativas>=5 then return jsonb_build_object('ok',false,'erro','limite'); end if;
 select count(*) into v_qtd from public.players p
   where p.avatar is not null and not coalesce(p.bloqueado,false)
     and private.cards_qtd(v_uid,lower(btrim(p.nick)))>0;
 v_starter:=v_qtd<3;
 if (select count(distinct lower(btrim(x.value))) from jsonb_array_elements_text(p_unit) x)<>3
    then return jsonb_build_object('ok',false,'erro','unit'); end if;
 v_rival:=private.battle_rival_dia(v_dia);
 -- v3: flor levada hoje para a torcida (uma por dia; vale para todas as partidas do dia).
 select t.flor into v_tor from private.battle_torcida t where t.player_id=v_uid and t.dia=v_dia;
 -- Ordem do rival sorteada por partida no servidor (random()), nunca derivada de
 -- dados públicos: assim ninguém calcula a ordem antes de jogar. O resultado fica
 -- gravado em battle_partidas, então a repetição da mesma requisição continua idempotente.
 v_pos:=floor(random()*3)::int;
 for v_i in 0..2 loop
   -- Plano B (30/11/2026): combinado ANTES do show. Se a 1ª rodada foi perdida (já com o ±1 do dia e a
   -- torcida), os cards da 2ª e da 3ª trocam de lugar antes de as rodadas restantes serem calculadas.
   -- A troca acontece aqui dentro, no meio do cálculo, então ninguém sabe antes se ela vai acontecer.
   if v_i=1 and coalesce(p_plano_b,false) and v_vitorias=0 then
     v_ordem:=jsonb_build_array(p_unit->0,p_unit->2,p_unit->1); v_trocou:=true;
   end if;
   v_nick:=btrim(v_ordem->>v_i);
   if v_nick is null or length(v_nick)>48 then return jsonb_build_object('ok',false,'erro','unit'); end if;
   if v_starter then
     if lower(v_nick) not in ('tsu','lirika','pati') then
       return jsonb_build_object('ok',false,'erro','unit'); end if;
     v_a:=jsonb_build_object('canto',5,'danca',5,'carisma',5);
   else
     select * into v_card from public.players
       where lower(btrim(nick))=lower(v_nick) and avatar is not null
       and not coalesce(bloqueado,false);
     if not found or private.cards_qtd(v_uid,lower(v_nick))<1 then
       return jsonb_build_object('ok',false,'erro','sem_card'); end if;
     v_a:=private.battle_atributos(v_card.id);
     v_boost:=least(2,greatest(0,private.cards_qtd(v_uid,lower(v_nick))-1));
     v_c:=(v_a->>'canto')::int;v_d:=(v_a->>'danca')::int;v_ch:=(v_a->>'carisma')::int;
     if v_c>=v_d and v_c>=v_ch then v_a:=jsonb_set(v_a,'{canto}',to_jsonb(least(10,v_c+v_boost)));
     elsif v_d>=v_ch then v_a:=jsonb_set(v_a,'{danca}',to_jsonb(least(10,v_d+v_boost)));
     else v_a:=jsonb_set(v_a,'{carisma}',to_jsonb(least(10,v_ch+v_boost))); end if;
   end if;
   v_op:=v_rival->mod(v_i+v_pos,3);
   v_eu:=(v_a->>(array['canto','danca','carisma'])[v_i+1])::int;
   v_eles:=(v_op->>(array['canto','danca','carisma'])[v_i+1])::int;
   -- "Dia bom/dia ruim": ±1 sorteado no servidor (random()), imprevisível para o cliente.
   v_sorte:=floor(random()*3)::int-1;
   v_bonus:=private.battle_torcida_bonus(v_tor,v_i);
   v_eu:=greatest(1,least(11,v_eu+v_sorte+v_bonus));
   v_venceu:=v_eu>v_eles;
   if v_venceu then v_vitorias:=v_vitorias+1; end if;
   v_rodadas:=v_rodadas || jsonb_build_array(jsonb_build_object(
     'tipo',(array['canto','danca','carisma'])[v_i+1],
     'meu',v_nick,'rival',v_op->>'nick','eu',v_eu,'eles',v_eles,'ganhou',v_venceu,'bonus',v_bonus));
 end loop;
 if v_vitorias>=2 and not exists(
   select 1 from private.battle_partidas
   where player_id=v_uid and dia=v_dia and premio=5) then
   update public.players set stars=stars+5,updated_at=now() where id=v_uid returning * into v_p;
   insert into public.star_log(user_id,delta,reason) values(v_uid,5,'battle_rival_dia');
   v_premio:=5;
 end if;
 v_result:=jsonb_build_object('ok',true,'dia',v_dia,'tentativas',v_tentativas+1,
   'rodadas',v_rodadas,'vitoria',v_vitorias>=2,'premio',v_premio,'stars',v_p.stars,'torcida',v_tor,
   'plano_b',coalesce(p_plano_b,false),'trocou',v_trocou);
 insert into private.battle_partidas(player_id,dia,tentativa,requisicao,unit,resultado,vitoria,premio)
 values(v_uid,v_dia,v_tentativas+1,p_requisicao,p_unit,v_result,v_vitorias>=2,v_premio);
 return v_result;
end $fn$;

-- A assinatura antiga vira um atalho para a nova, sem Plano B (mesmo comportamento de antes).
create or replace function public.battle_jogar(p_unit jsonb, p_requisicao uuid)
returns jsonb language sql volatile security definer set search_path to ''
as $fn$ select public.battle_jogar(p_unit, p_requisicao, false) $fn$;

revoke all on function public.battle_jogar(jsonb,uuid,boolean) from public,anon;
grant execute on function public.battle_jogar(jsonb,uuid,boolean) to authenticated;
revoke all on function public.battle_jogar(jsonb,uuid) from public,anon;
grant execute on function public.battle_jogar(jsonb,uuid) to authenticated;
