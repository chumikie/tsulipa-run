'use strict';
// 30/11/2026: lista de desejos e provador completo na Zipper⭐Shop!, missões da semana (comidinhas para o pet),
// Plano B no Idol⭐Battle! (proposta de servidor), cruzar flores / herbário / enfeite do Café e o clima das ondas.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(root,f),'utf8');
const LANGS=['pt','en','es','id','th','ja'];
function trecho(fonte,ini,fim){const i=fonte.indexOf(ini);assert(i>=0,'achar '+ini);const j=fonte.indexOf(fim,i);assert(j>i,'fim de '+ini);return fonte.slice(i,j);}
function armazenamento(){const m={};return {getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);},_m:m};}

// ── Missões da semana ──
function carregarMissoes(comPet){
  const avisos=[],ouvintes={},ls=armazenamento();
  const pet={nome:'Chu',fome:50,energia:50,humor:50,higiene:50};
  const ctx={LANG:'pt',Math,Date,JSON,Event:function(n){this.type=n;},localStorage:ls,contaJ:{id:'conta-1',nick:'Idol'},
    setTimeout:()=>0,petData:comPet?{pets:{tsu:pet},inv:{}}:null,petLoad(){},petAtivo(){return comPet?pet:null;},petSave(){ctx.salvou=(ctx.salvou||0)+1;},
    TW_HUMOR:{ouvir:f=>{ouvintes.humor=f;}},TW_CELULAR:{toast:t=>avisos.push(t)},
    document:{addEventListener:(n,f)=>{ouvintes[n]=f;}}};
  ctx.window=ctx;ctx.dispatchEvent=()=>{};vm.createContext(ctx);vm.runInContext(ler('tw-missoes-semana.js'),ctx);
  return {ctx,ouvintes,avisos,API:ctx.TW_MISSOES_SEMANA,ls};
}
{
  const A=carregarMissoes(true),M=A.API._M;
  const e=A.API.estado();
  assert.equal(e.lista.length,3);
  assert.equal(JSON.stringify(e.lista.map(k=>M[k][0])),'["A","B","C"]','uma missão de cada tipo');
  assert.equal(JSON.stringify(A.API._sorteio(e.semana,'conta-1')),JSON.stringify(e.lista),'a mesma conta tem as mesmas missões a semana toda');
  assert(Object.values(M).every(m=>['dango','redvelvet','gyoza'].includes(m[3][0])),'prêmio é sempre comidinha, nunca estrela');
  {const src=ler('tw-missoes-semana.js').replace(/\/\*[\s\S]*?\*\//,'');
   assert(!/starT|stars/.test(src),'não mexe em estrelas');
   const rpcs=[...src.matchAll(/contaRpc\('([a-z_]+)'/g)].map(m=>m[1]);
   assert.deepEqual([...new Set(rpcs)].sort(),['missoes_semana','missoes_semana_pegar'],'no servidor, só as duas funções das missões (30/11)');}
  // fraco não conta; jogo confirmado conta
  A.ouvintes.humor('humor','run',true);
  assert.equal(JSON.stringify(A.API.estado().prog),'{}','evento fraco não conta');
  // completa as 3 e pega as comidinhas
  for(const k of e.lista){const c=M[k][2];for(let i=0;i<12;i++){
    if(c.metas)A.ouvintes['tw-corrida-metas']();
    else if(c.distintos)A.ouvintes.humor('humor',['run','karaoke','sora','cafe','handshake','studio'][i%6],false);
    else if(c.dias){const d=A.API.estado();d.dias=['2026-11-30','2026-12-01','2026-12-02','2026-12-03'];A.ls._m.tw_missoes_semana_v1=JSON.stringify({'conta-1':d});break;}
    else A.ouvintes.humor('humor',c.ev,false);}}
  const pegou=e.lista.map(k=>A.API.pegar(k));
  assert.equal(JSON.stringify(pegou),'[true,true,true]');
  const inv=A.ctx.petData.inv,esperado={};
  for(const k of e.lista){const p=M[k][3];esperado[p[0]]=(esperado[p[0]]||0)+p[1];}esperado.tiramisu=1;
  assert.deepEqual(JSON.parse(JSON.stringify(inv)),esperado,'comidinhas na lancheira + Tiramisu por fechar as 3');
  assert.equal(A.API.pegar(e.lista[0]),false,'não pega duas vezes');
  assert(A.avisos.some(t=>/lancheira do pet/.test(t)));
  // sem pet: a missão fica esperando
  const B=carregarMissoes(false),k0=B.API.estado().lista[0],c0=M[k0][2];
  for(let i=0;i<12;i++){if(c0.distintos)B.ouvintes.humor('humor',['run','karaoke','sora','cafe','handshake','studio'][i%6],false);else B.ouvintes.humor('humor',c0.ev,false);}
  assert.equal(B.API.pegar(k0),false);assert(B.avisos.some(t=>/Adote um pet/.test(t)));
  assert.match(B.API.itemHtml(),/data-missao-semana="/,'continua com o botão Pegar');
  const src=ler('tw-missoes-semana.js');
  for(const k of Object.keys(M).concat(['tit','pegar','pegou','bonus','semPet','ate']))for(const l of LANGS)
    assert(new RegExp('\\b'+k+':\\{[^\\n]*\\b'+l+":['\"]").test(src),'texto '+k+' em '+l);
}

// ── Lista de desejos ──
{
  const ls=armazenamento(),avisos=[];
  const ctx={LANG:'pt',JSON,Math,localStorage:ls,contaJ:{id:'c1'},starT:100,setTimeout:()=>0,Event:function(){},dispatchEvent(){},
    PERF_LOJA:[['rock','🎸','Rockstar',320]],perfLojaInfo:k=>k==='rock'?['rock','🎸','Rockstar',320]:null,perfLojaDono:()=>ctx.donoDe,donoDe:[],
    shopExtraInfo:k=>k==='hat_palha'?['hat_palha','👒','Chapéu de Palha',70,'acc']:null,lojaTem:k=>ctx.donoDe.includes(k),
    TW_CELULAR:{toast:t=>avisos.push(t)},document:{readyState:'complete',addEventListener(){},querySelectorAll:()=>[]}};
  ctx.window=ctx;vm.createContext(ctx);vm.runInContext(ler('tw-loja-desejos.js'),ctx);
  const D=ctx.TW_DESEJOS;
  assert.equal(D.alternar('roupa_rock'),true);assert.equal(D.alternar('hat_palha'),true);
  assert.deepEqual(Array.from(D.lista()),['roupa_rock','hat_palha']);
  const h=D.itemHtml();assert.match(h,/Rockstar/);assert.match(h,/faltam ★220/);assert.match(h,/Chapéu de Palha/);
  ctx.starT=60;assert.equal(D.podeLevar(),null,'★60 não dá para nada');
  ctx.starT=80;assert.equal(D.podeLevar().k,'hat_palha','★80 já dá o chapéu');
  ctx.donoDe=['hat_palha'];assert.deepEqual(Array.from(D.lista()),['roupa_rock'],'comprou, sai da lista');
  for(let i=0;i<8;i++)D.alternar('roupa_rock'+i);
  assert(D.lista().length<=6);
  const src=ler('tw-loja-desejos.js');for(const k of ['tit','falta','da','loja','por','add','rem','cheia','pode'])for(const l of LANGS)
    assert(new RegExp('\\b'+k+':\\{[^\\n]*\\b'+l+":'").test(src),'texto '+k+' em '+l);
}
const idx=ler('index.html');
assert(/tw-missoes-semana\.js\?v=\d+"><\/script><script defer src="\.\/tw-loja-desejos\.js\?v=\d+"><\/script>(<script defer src="\.\/tw-loja-looks\.js\?v=\d+"><\/script>)?<script defer src="\.\/tw-semana\.js/.test(idx),'carregam antes do "Esta semana"');
const semana=ler('tw-semana.js');assert(semana.includes('TW_MISSOES_SEMANA.itemHtml()')&&semana.includes('TW_DESEJOS.itemHtml()'));

// ── Provador completo ──
const shop=ler('shop.js'),duo=ler('duo-base.js');
const ctxS={LANG:'pt'};vm.createContext(ctxS);vm.runInContext(trecho(shop,'var SHOP_FALA_TR=','function shopFalar')+';this.T=SHOP_FALA_TR;',ctxS);
for(const l of LANGS)assert(ctxS.T[l].length===7&&ctxS.T[l].every(Boolean),'falas da atendente em '+l);
const ctxP={};vm.createContext(ctxP);vm.runInContext(trecho(shop,'function shopExtraProvavel','function shopProvarExtra')+';this.p=shopExtraProvavel;this.a=shopExtraAplicar;',ctxP);
assert(['pose_x','expr_4','det_coelho','det_tulipa','det_torrada','hat_palha'].every(k=>ctxP.p(k))&&!ctxP.p('duo_selfie'),'só o que aparece no Idol pode ser provado');
const av={pose:'v',expr:3,c:{}};ctxP.a(av,'hat_palha');ctxP.a(av,'expr_6');assert.equal(av.c.hat,'palha');assert.equal(av.expr,6);
assert(duo.includes('data-provar2="')&&shop.includes("if(shopProvaExtra && comProva!==false) shopExtraAplicar(av, shopProvaExtra);"));
assert(shop.includes("if(typeof lojaTem === 'function' && !lojaTem(shopProvaExtra)) return;"),'salvar com extra não comprado é bloqueado');

// ── Idol⭐Battle!: Plano B ──
const battle=ler('battle.js'),sql=ler('supabase/sql/proposta/20261130_battle_plano_b.sql');
assert(/APLICADA em produção em 30\/11\/2026/.test(sql.split('\n')[0])&&/pg_get_functiondef/.test(sql),'aplicada em 30/11, com o aviso de conferência registrado');
assert(sql.includes("if v_i=1 and coalesce(p_plano_b,false) and v_vitorias=0 then"),'troca só se perdeu a 1ª');
assert(sql.includes("as $fn$ select public.battle_jogar(p_unit, p_requisicao, false) $fn$"),'assinatura antiga = sem Plano B');
assert(/revoke all on function public\.battle_jogar\(jsonb,uuid,boolean\) from public,anon;/.test(sql)&&/grant execute on function public\.battle_jogar\(jsonb,uuid,boolean\) to authenticated;/.test(sql));
assert(ler('supabase/tests/battle/rodar.sh').includes('checks_plano_b.sql'),'Plano B testado no Postgres do CI');
assert(battle.includes("if(comPlano&&e&&e.code==='PGRST202'){planoBIndisp=true;planoB=false;return contaRpc('battle_jogar',{p_unit:unit.slice(),p_requisicao:requisicao});}"),'sem a função nova: mesma requisição, sem Plano B');
const ctxB={};vm.createContext(ctxB);vm.runInContext(trecho(battle,'var PLANO_B_TR=','function planoTxt')+';this.T=PLANO_B_TR;',ctxB);
for(const l of LANGS)assert(ctxB.T[l].length===6&&ctxB.T[l].every(Boolean),'Plano B em '+l);
assert(battle.includes("(servidor&&!revanche&&!emArena?planoBHtml():'')"),'só no rival do dia oficial');

// ── Bloom: cruzar, herbário e enfeite ──
const bloom=ler('bloom.js');
const ctxF={LANG:'pt'};vm.createContext(ctxF);
vm.runInContext("var ORDEM=['sakura','tulipa','girassol','lunar'];"+trecho(bloom,'  var HIB = {','  function hibNome')+';this.HIB=HIB;this.hk=hibChave;this.X=EXTRA_TR;',ctxF);
assert.equal(Object.keys(ctxF.HIB).length,6,'6 híbridos, um por par');
assert.equal(ctxF.hk('tulipa','sakura'),'sakura_tulipa');assert.equal(ctxF.hk('lunar','girassol'),'girassol_lunar');assert.equal(ctxF.hk('sakura','sakura'),'');
for(const k of Object.keys(ctxF.HIB)){const p=k.split('_');assert(ctxF.HIB[k].forma===p[0]||ctxF.HIB[k].forma===p[1],'forma de um dos pais: '+k);for(const l of LANGS)assert(ctxF.HIB[k].nome[l],'nome de '+k+' em '+l);}
for(const l of LANGS)assert(ctxF.X[l].length===12&&ctxF.X[l].every(Boolean),'textos do cruzamento em '+l);
{const cz=trecho(bloom,'  function cruzar(){','  function extraHtml');assert(!/jardim_/.test(cz)&&[...cz.matchAll(/rpc\('([a-z_]+)'/g)].every(m=>m[1]==='herbario_cruzar'),'cruzar só chama herbario_cruzar (não gasta flor)');}
assert(bloom.includes("if(ex.cruzou === hojeBR()){ cruzaMsg = xt(5); ui(); return; }"),'uma descoberta por dia');
assert(ler('cafe.js').includes('window.TW_BLOOM_ENFEITE.desenhar(x, enf, vx, pb - 12.4 * k, 3.3 * k)'),'o vasinho do Café usa o enfeite');

// ── Center⭐Run!: clima das ondas e festa da 3ª meta ──
const corrida=ler('centerrun-corrida.js');
assert(corrida.includes("crOndaClima();   // 30/11")&&corrida.includes('crFestaDesenhar();\n  crMetaDesenhar();'),'véu e festa desenhados');
assert(corrida.includes("if(crMeta.i === 2){ crFestaComecar(); try{ document.dispatchEvent(new CustomEvent('tw-corrida-metas')); }catch(_){} }"),'3ª meta: festa e aviso para a missão da semana');
assert(/prefers-reduced-motion/.test(trecho(corrida,'function crOndaClima','var crFesta')),'faixas somem com movimento reduzido');

console.log('30/11: desejos, provador, missões da semana, Plano B, cruzamento/enfeite e clima das ondas ok');
