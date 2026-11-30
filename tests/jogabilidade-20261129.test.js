'use strict';
// Jogabilidade de 29/11/2026: metas em cadeia e ondas no Center⭐Run!, prévia do confronto no Idol⭐Battle!,
// pet que sente o que você joga (+ buquê do Bloom) e dueto com a oshi no Karaoke (treino).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(root,f),'utf8');
const LANGS=['pt','en','es','id','th','ja'];
function trecho(fonte,ini,fim){const i=fonte.indexOf(ini);assert(i>=0,'achar '+ini);const j=fonte.indexOf(fim,i);assert(j>i,'fim de '+ini);return fonte.slice(i,j);}

// ── Center⭐Run!: metas na medida e ondas de velocidade ──
const corrida=ler('centerrun-corrida.js');
const ctxR={Math};vm.createContext(ctxR);
vm.runInContext(trecho(corrida,'function crMetaEscala','function crMetaNova')+trecho(corrida,'var CR_ONDA','var crOndaAviso'),ctxR);
const alvos=rec=>{ctxR.best=rec;return ['pontos','estrelas','pulos','carta'].map(k=>ctxR.crMetaAlvo(k,0));};
assert.deepEqual(alvos(0),[1500,15,12,1],'iniciante: metas do tamanho de antes');
assert.deepEqual(alvos(12000),[5400,30,24,1],'recorde médio: metas maiores');
const forte=alvos(40000);assert(forte[0]>=18000&&forte[3]===2,'recorde alto: 2 cartas e pontos proporcionais');
ctxR.best=0;assert(ctxR.crMetaAlvo('estrelas',2)>ctxR.crMetaAlvo('estrelas',0),'a 3ª meta pede mais que a 1ª');
for(let f=0;f<3000;f+=7)assert.equal(ctxR.crOnda(f),1,'sem onda no começo');
let menor=1;for(let f=3000;f<3000+2100*3;f++){const v=ctxR.crOnda(f);assert(v<=1&&v>=.85-1e-9,'onda só desacelera');menor=Math.min(menor,v);}
assert(Math.abs(menor-.85)<.01,'respiro chega a 85%');
for(const k of ['Meta {i}/3','Por um triz!','Pouso perfeito!','Respiro','Acelera!','Pegue {n} cartas'])
  assert((corrida.match(new RegExp("'"+k.replace(/[{}!/]/g,'\\$&')+"'\\s*:",'g'))||[]).length>=5,'texto em 5 idiomas além do pt: '+k);
assert(/function jump\(\)[\s\S]{0,600}crTrizDecolou\(\)/.test(ler('centerrun.js')+corrida)||corrida.includes('crTrizDecolou'),'decolagem marca o por um triz');

// ── Idol⭐Battle!: prévia do confronto ──
const battle=ler('battle.js');
assert(battle.includes("previaHtml(emArena?alvo.idols:estado.rival,emArena)"),'prévia aparece no escalar (rival do dia e Arena)');
assert(/ordem do rival é sorteada/.test(battle),'avisa que a ordem do rival do dia é sorteada a cada partida (como o servidor faz)');
const prev=new vm.Script(trecho(battle,'var PREVIA_TR=','function previaHtml'));const ctxB={};vm.createContext(ctxB);prev.runInContext(ctxB);
for(const l of LANGS){const t=ctxB.PREVIA_TR[l];assert(t&&t.length===9&&t.every(Boolean),'prévia em '+l);}
// a conta do rival do dia: quantos dos 3 o card vence, "?" para o atributo escondido
const ctxP={ATR:['canto','danca','carisma'],unit:['A','B','C'],estado:{cards:[1]},LANG:'pt',
  lang:()=>'pt',esc:s=>String(s),ico:()=>'',nomeRound:i=>['Canto','Dança','Carisma'][i],
  cardDe:n=>({A:{canto:7,danca:1,carisma:1},B:{canto:1,danca:8,carisma:1},C:{canto:1,danca:1,carisma:9}})[n],
  valor:(c,i)=>c[['canto','danca','carisma'][i]],oculto:c=>c.oc};
vm.createContext(ctxP);vm.runInContext(trecho(battle,'var PREVIA_TR=','function valor(c,i)')+';this.previaHtml=previaHtml;',ctxP);
const rivais=[{nick:'R1',canto:5,danca:9,carisma:3,oc:0},{nick:'R2',canto:9,danca:7,carisma:4,oc:2},{nick:'R3',canto:6,danca:8,carisma:10,oc:1}];
const h=ctxP.previaHtml(rivais,false);
assert(h.includes('A 7</b> · Ganha de 1 dos 3 · 1 com ?'),'canto: vence R3 (6), perde de R2 (9), R1 escondido');
assert(h.includes('C 9</b> · Ganha de 1 dos 3 · 1 com ?'),'carisma: vence R1 (3), perde de R3 (10), R2 escondido');
const ha=ctxP.previaHtml(rivais,true);
assert(ha.includes('A 7</b> × <b>? R1'),'Arena: rodada a rodada, escondido como ?');
assert(ha.includes('class="bp-v"')&&ha.includes('C 9</b> × <b>10 R3'),'Arena: carisma 9 × 10 perde');

// ── Pet sente o que você joga ──
function carregarPet(pet){
  const ouvintes={},avisos=[];let salvo=0;
  const ctx={LANG:'pt',Math,Date,JSON,petData:pet?{ativo:'tsu',pets:{tsu:pet}}:null,
    petLoad(){},petAtivo(){return ctx.petData&&ctx.petData.pets.tsu;},petSave(){salvo++;},petTick(){},
    contaAviso:t=>avisos.push(t),setTimeout:()=>0,TW_HUMOR:{ouvir:f=>{ouvintes.humor=f;}},document:{addEventListener:(n,f)=>{ouvintes[n]=f;},getElementById:()=>null}};
  ctx.window=ctx;vm.createContext(ctx);vm.runInContext(ler('tw-pet-vida.js'),ctx);
  return {ctx,ouvintes,avisos,salvo:()=>salvo};
}
const pet={nome:'Chu',fome:50,energia:50,humor:50,higiene:50};const P=carregarPet(pet);
P.ouvintes['tw-corrida-fim']({detail:{pontos:1000,teste:false}});
assert.deepEqual([pet.humor,pet.energia,pet.fome],[58,44,46],'corrida: +8 humor, −6 energia, −4 fome');
P.ouvintes['tw-corrida-fim']({detail:{pontos:1000,teste:true}});P.ouvintes['tw-corrida-fim']({detail:{pontos:0}});
assert.equal(pet.humor,58,'corrida de teste ou sem pontos não conta');
for(let i=0;i<8;i++)P.ouvintes['tw-corrida-fim']({detail:{pontos:500}});
assert.equal(P.ctx.petData.vida.corrida,5,'no máximo 5 corridas por dia');
P.ouvintes['tw-foto-salva']({});assert.equal(pet.humor,Math.min(100,58+4*8+5),'foto: +5 humor');
const humor0=pet.humor,energia0=pet.energia;P.ouvintes.humor('humor','karaoke',false);
assert.deepEqual([pet.humor,pet.energia],[Math.min(100,humor0+6),Math.max(0,energia0-3)],'karaoke confirmado: +6 humor, −3 energia');
P.ouvintes.humor('humor','karaoke',true);P.ouvintes.humor('humor','run',false);assert.equal(P.ctx.petData.vida.karaoke,1,'só karaoke confirmado (não fraco) conta');
assert.equal(P.ctx.TW_PET_VIDA.podeBuque(),'');assert(P.ctx.TW_PET_VIDA.buque());
assert.equal(P.ctx.TW_PET_VIDA.podeBuque(),'buqueJa','buquê: 1 por dia');assert.equal(P.ctx.TW_PET_VIDA.buque(),false);
assert(P.avisos.some(t=>/Chu ganhou um buquê/.test(t)),'avisa com o nome do pet');
pet.humor=99;P.ctx.petData.vida.foto=0;P.ouvintes['tw-foto-salva']({});assert.equal(pet.humor,100,'nunca passa de 100');
const S=carregarPet(null);S.ouvintes['tw-corrida-fim']({detail:{pontos:1000}});
assert.equal(S.ctx.TW_PET_VIDA.podeBuque(),'semPet','sem pet adotado: nada acontece');
const vidaSrc=ler('tw-pet-vida.js');
assert(!/star|estrela|contaRpc|localStorage/i.test(vidaSrc.replace(/\/\*[\s\S]*?\*\//,'')),'não mexe em estrelas, servidor nem chaves novas');
for(const k of ['corrida','foto','buque','buqueBt','buqueJa','semPet'])for(const l of LANGS)
  assert((vidaSrc.split('\n').find(x=>x.trim().startsWith(k+':{'))||'').match(new RegExp('[{,]'+l+':[\'"]')),'texto '+k+' em '+l);
const idx=ler('index.html');
assert(/pet\.js\?v=\d+"><\/script><script src="\.\/tw-pet-vida\.js\?v=\d+">/.test(idx),'carrega logo depois do pet.js');
const bloom=ler('bloom.js');
assert(bloom.includes('data-bloom="buque"')&&bloom.includes("if(a==='buque')"),'Bloom oferece o buquê');

// ── Karaoke: dueto com a oshi (treino) ──
const show=ler('karaoke-show.js');
assert(show.includes("practice=mode===true||rehearsal||!!trecho||mode==='dueto'"),'dueto é treino: sem tentativa e sem ranking');
assert(show.includes("if(mode==='dueto')duetoPreparar(run);"),'só o modo dueto divide as frases');
assert(show.includes('if(!r.trecho&&!r.dueto)lastResult=resultado;'),'dueto não muda o recorde da sessão');
const ctxK={D:{LANG:()=>'pt'},document:{documentElement:{getAttribute:()=>'pati'}},Math,Date};vm.createContext(ctxK);
vm.runInContext(trecho(show,'var DUETO_TR=','function duetoTick')+';this.duetoPreparar=duetoPreparar;this.DUETO_TR=DUETO_TR;',ctxK);
for(const l of LANGS)assert(ctxK.DUETO_TR[l].length===5&&ctxK.DUETO_TR[l].every(Boolean),'dueto em '+l);
const run={notes:Array.from({length:64},(_,i)=>({idx:i,lane:i%4}))};ctxK.duetoPreparar(run);
assert(run.notes.every(n=>Math.floor(n.idx/16)%2===0),'você canta as frases pares');
assert(run.dueto.notas.every(n=>Math.floor(n.idx/16)%2===1)&&run.dueto.notas.length===32,'a oshi canta as ímpares');
assert.equal(run.dueto.oshi.nome,'Pati','usa a oshi escolhida');
assert(ler('karaoke-arena.js').includes('if(s.dueto){'),'a arena desenha as notas da oshi');

console.log('jogabilidade 29/11: metas/ondas, prévia do Battle, pet que sente os jogos e dueto ok');
