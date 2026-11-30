-- Plano B (proposta 20261130_battle_plano_b.sql): roda depois de checks_torcida.sql, no PostgreSQL descartável.
do $tests$
declare
 a uuid:='00000000-0000-0000-0000-00000000000a';
 r jsonb; r2 jsonb; d date; i integer; perdeu1 integer:=0; ganhou1 integer:=0;
 un jsonb:='["Bia","Cecilia","Duda"]'::jsonb; estrelas0 bigint; premios integer;
begin
 if has_function_privilege('anon','public.battle_jogar(jsonb,uuid,boolean)','execute')
   or not has_function_privilege('authenticated','public.battle_jogar(jsonb,uuid,boolean)','execute')
   or has_function_privilege('anon','public.battle_jogar(jsonb,uuid)','execute')
   or not has_function_privilege('authenticated','public.battle_jogar(jsonb,uuid)','execute') then
   raise exception 'grants do Plano B'; end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 select stars into estrelas0 from public.players where id=a;
 -- 12 dias × 5 partidas com Plano B: a regra vale nos dois sentidos
 for i in 0..59 loop
   d:='2026-12-01'::date + (i/5);
   update private.dia_teste set dia=d;
   r:=public.battle_jogar(un,('00000000-0000-0000-0001-'||lpad(i::text,12,'0'))::uuid,true);
   if r->>'ok'<>'true' then raise exception 'Plano B falhou: %',r; end if;
   if (r->>'plano_b')::boolean is not true then raise exception 'resultado sem plano_b: %',r; end if;
   if (r->'rodadas'->0->>'meu')<>'Bia' then raise exception '1ª rodada nunca troca: %',r; end if;
   if (r->'rodadas'->0->>'ganhou')::boolean then
     ganhou1:=ganhou1+1;
     if (r->>'trocou')::boolean or r->'rodadas'->1->>'meu'<>'Cecilia' or r->'rodadas'->2->>'meu'<>'Duda' then
       raise exception 'trocou sem perder a 1ª: %',r; end if;
   else
     perdeu1:=perdeu1+1;
     if not (r->>'trocou')::boolean or r->'rodadas'->1->>'meu'<>'Duda' or r->'rodadas'->2->>'meu'<>'Cecilia' then
       raise exception 'perdeu a 1ª e não trocou: %',r; end if;
     if (r->'rodadas'->1->>'tipo')<>'danca' or (r->'rodadas'->2->>'tipo')<>'carisma' then
       raise exception 'a rodada continua com o atributo dela: %',r; end if;
   end if;
   r2:=public.battle_jogar(un,('00000000-0000-0000-0001-'||lpad(i::text,12,'0'))::uuid,true);
   if r2<>r then raise exception 'Plano B não é idempotente'; end if;
 end loop;
 if perdeu1=0 or ganhou1=0 then raise exception 'amostra sem os dois casos (perdeu %, ganhou %)',perdeu1,ganhou1; end if;
 -- 5 por dia e no máximo um prêmio de ★5 por dia, como antes
 if public.battle_jogar(un,'00000000-0000-0000-0002-000000000001',true)->>'erro'<>'limite' then raise exception 'limite 5/dia'; end if;
 select count(*) into premios from private.battle_partidas where player_id=a and dia>='2026-12-01' and premio=5;
 if premios>12 then raise exception 'mais de um prêmio por dia'; end if;
 if (select stars from public.players where id=a)<>estrelas0+premios*5 then raise exception 'estrelas não batem com os prêmios'; end if;
 -- a assinatura antiga nunca troca
 update private.dia_teste set dia='2027-01-15';
 for i in 0..4 loop
   r:=public.battle_jogar(un,('00000000-0000-0000-0003-'||lpad(i::text,12,'0'))::uuid);
   if r->>'ok'<>'true' or (r->>'trocou')::boolean or (r->>'plano_b')::boolean
     or r->'rodadas'->1->>'meu'<>'Cecilia' then raise exception 'assinatura antiga mudou: %',r; end if;
 end loop;
 raise notice 'Plano B: % partidas perderam a 1ª e trocaram, % ganharam e mantiveram', perdeu1, ganhou1;
end $tests$;
