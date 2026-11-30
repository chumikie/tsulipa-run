// Rodada de 30/11: truques do pet, caça do bairro, sintonia do Duo, looks completos,
// missões da semana no servidor, herbário, insígnias, entrada/saída do rival,
// carta de poder do Center⭐Run! e moldura do tema nas polaroids.
const assert=require('assert'),fs=require('fs'),path=require('path');
const ler=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const L6=['pt','en','es','id','th','ja'];

const sala=ler('pet-sala.js'),pet=ler('pet.js');
['PET_TRUQUES','PET_TRUQUE_TR','petTruqueTxt','petTruquesSabe','petTruque','petTruqueMov','petTruqueConferir'].forEach(n=>{
  assert.ok(sala.includes('//←'+n),'pet-sala.js sem marcador de '+n);
  assert.ok(pet.includes('//→'+n),'pet.js sem marcador de '+n);
});
const truq=sala.slice(sala.indexOf('PET_TRUQUES'),sala.indexOf('//←PET_TRUQUE_TR'));
assert.ok(!/fome|energia|humor|stars|estrelas/i.test(truq.replace(/\/\/.*$/gm,'')),'truque não mexe em status nem estrelas');
console.log('truques: marcadores e sem mexer em status ok');

const caca=ler('tw-caca.js');
assert.ok(caca.includes("'tw_caca_bairro_v1'"),'chave da caça');
assert.ok(/inv/.test(caca)&&/dango/.test(caca)&&/tiramisu/.test(caca),'recompensas em comidinha');
assert.ok(!/stars|addStars|estrelas\s*\+/.test(caca),'caça não dá estrelas');
L6.forEach(l=>assert.ok(new RegExp('\\b'+l+'\\s*:').test(caca),'caça sem '+l));
console.log('caça do bairro ok');

const duo=ler('duo.js');
assert.ok(duo.includes("'tw_duo_sintonia_v1'")&&/DUO_SINT_DIAS\s*=\s*\[1,\s*3,\s*6,\s*10,\s*15\]/.test(duo),'níveis da sintonia');
L6.forEach(l=>assert.ok(duo.slice(duo.indexOf('DUO_SINT_TR')).includes(l+':'),'sintonia sem '+l));
console.log('sintonia ok');

const looks=ler('tw-loja-looks.js');
assert.ok(!/desconto|preco\s*\*|price\s*\*/i.test(looks.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'')),'looks sem desconto: cada peça no preço normal');
L6.forEach(l=>assert.ok(looks.includes(l+':'),'looks sem '+l));
console.log('looks ok');

const sql=ler('supabase/sql/proposta/20261130_semana_herbario_insignias.sql');
assert.ok(/APLICADA em produção em 30\/11\/2026/.test(sql.split('\n')[0]),'proposta marcada como aplicada (30/11)');
assert.ok(/revoke[\s\S]*from\s+(public|anon)/i.test(sql)&&/grant execute[\s\S]*to authenticated/i.test(sql),'grants');
console.log('proposta SQL ok');

const bat=ler('battle.js');
assert.ok(/function entradaRival/.test(bat)&&/function saidaRival/.test(bat),'entrada e saída do rival');
L6.forEach(l=>assert.ok(bat.slice(bat.indexOf('RIVAL_PALCO_TR')).includes(l+':'),'rival sem '+l));
const cr=ler('centerrun-corrida.js');
['fever','ima','alien','gigante','unit'].forEach(k=>assert.ok(new RegExp(k+'\\s*:').test(cr.slice(cr.indexOf('CR_PODER'))),'CR_PODER sem '+k));
assert.ok(ler('tw-marca.js').includes('twMolduraTema')&&ler('studio.js').includes('twMolduraTema')&&cr.includes('twMolduraTema'),'moldura do tema nas duas polaroids');
console.log('battle, cartas de poder e moldura ok');
