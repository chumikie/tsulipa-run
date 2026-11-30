'use strict';
// Novidades de 29/11/2026: Chamada da plateia e Quiz da semana nos passatempos (teto diário de ★ inalterado),
// insígnias dos jogos que não tinham nenhuma e o tema da semana na lista de jogos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(root,f),'utf8');

function carregar(lang){
  const ctx={LANG:lang,console,Math,Date,JSON,Promise,setTimeout,performance:{now:()=>0},
    localStorage:{getItem:()=>null,setItem:()=>{}},
    document:{addEventListener(){},createElement:()=>({}),body:{appendChild(){}}},Event:function(){}};
  ctx.window=ctx;ctx.window.addEventListener=()=>{};ctx.window.dispatchEvent=()=>{};
  vm.createContext(ctx);vm.runInContext(ler('tw-passatempos.js'),ctx);return ctx.TW_PASSA;
}
const P=carregar('pt');
const fonte=ler('tw-passatempos.js');
assert(/TIPOS = \['caca', 'dif', 'lab', 'plateia', 'quiz'\], PAGOS = 3/.test(fonte),'5 passatempos, 3 pagos por dia');

// Chamada da plateia: 16 falas, iguais para todo mundo no dia, em batidas crescentes
const a=P._montarPlateia(),b=P._montarPlateia();
assert.equal(a.deixas.length,16);
assert.equal(JSON.stringify(a.deixas),JSON.stringify(b.deixas),'mesmo dia, mesma sequência');
for(let i=1;i<16;i++)assert(a.deixas[i].b>a.deixas[i-1].b,'batidas em ordem');
assert(a.fim>a.deixas[15].b*a.beat,'a partida acaba depois da última fala');

// Quiz: 5 perguntas diferentes, 3 opções, uma certa, textos nos 6 idiomas
const q=P._montarQuiz();
assert.equal(q.length,5);assert.equal(new Set(q.map(x=>x.p.pt)).size,5,'perguntas sem repetir');
for(const x of q){assert.equal(x.o.length,3);assert(x.c>=0&&x.c<3);}
for(const x of P._quiz){
  for(const l of ['pt','en','es','id','th','ja']){assert(x.p[l],'pergunta em '+l+': '+x.p.pt);for(const o of x.o)assert(o[l],'opção em '+l+': '+x.p.pt);}
  assert.equal(new Set(x.o.map(o=>o.pt)).size,3,'opções diferentes: '+x.p.pt);
}
for(const l of ['en','es','id','th','ja']){const T=carregar(l);for(const k of ['plateia','quiz','plaDica','quizDica','escolha','extra'])assert.notEqual(T.t(k),carregar('pt').t(k),k+' traduzido em '+l);}

// Insígnias novas: no perfil, com níveis, e calculadas na proposta de servidor
const perf=ler('perfil.js'),prop=ler('supabase/sql/proposta/20261129_insignias_jogos.sql');
for(const k of ['karaoke_voz','jardim_flores','battle_arena','studio_clique','hs_aperto']){
  assert(perf.includes("['"+k+"',"),'PERF_INS: '+k);assert(new RegExp(k+':\\[\\d+, \\d+, \\d+, ').test(perf),'PERF_TIERS: '+k);
  assert(prop.includes("'"+k+":3'"),'servidor calcula o nível 3 de '+k);
}
assert(/APLICADA em produção em 30\/11\/2026/.test(prop.split('\n')[0])&&/APLICADA em produção em 30\/11\/2026/.test(ler('supabase/sql/proposta/20261129_passatempos_cinco.sql').split('\n')[0]),'propostas marcadas como aplicadas (30/11)');
assert(/if found and v_hoje < 3 then/.test(ler('supabase/sql/proposta/20261129_passatempos_cinco.sql')),'servidor paga só os 3 primeiros do dia');

// Tema da semana na lista de jogos, com selo onde ele vale
const cel=ler('tw-celular.js');
assert(/twc-tema-semana/.test(cel)&&/comTema = \{cafe:1, handshake:1\}/.test(cel),'tema da semana na lista de jogos');
assert.equal((cel.match(/temaSem:'/g)||[]).length,6,'texto do tema nos 6 idiomas');
console.log('novidades 29/11: plateia, quiz, insígnias dos jogos e tema da semana ok');
