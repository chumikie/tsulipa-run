// 10ª rodada (30/11): abertura mais leve, primeiro minuto guiado, volta com presente, concurso do Studio e fila das propostas.
const assert=require('assert'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const L6=['pt','en','es','id','th','ja'];
const html=ler('index.html');

// abertura: estilos de telas fechadas não travam o 1º desenho; o que aparece na abertura continua bloqueando
const tarde=['pet','perfil','admin','shop','jornal','gacha','album','fa','handshake','cafe','duo','encontro','tw-weekly-podium','tw-mic-cd-popup','karaoke-popup','tw-ritmo','vida-cidade'];
tarde.forEach(f=>assert.match(html,new RegExp('<link rel="stylesheet" href="\\./'+f+'\\.css\\?v=\\d+" media="print" data-tarde>'),f+'.css tardio'));
['tw-celular','hub-polish','hub','centerrun','atualizacao2','tw-windows','index2-launch-ui','karaoke-tickets','tw-tema-cards','kt-fonts'].forEach(f=>
  assert.ok(!new RegExp('href="\\./'+f+'\\.(css)\\?v=\\d+"[^>]*data-tarde').test(html),f+' aparece na abertura: não pode ser tardio'));
const liga=html.indexOf("document.querySelectorAll('link[data-tarde]').forEach(function(l){l.media='all';})");
assert.ok(liga>0 && liga<html.indexOf('</head>'),'as folhas tardias valem logo depois do 1º desenho');
assert.match(html,/<script defer src="\.\/tw-lado\.js\?v=\d+"><\/script>/,'tw-lado fora do caminho crítico');
['centerrun.js','tw-celular.js'].forEach(f=>{const s=ler(f);const usos=s.match(/TW_LADO\.[a-z]+\(/g)||[];assert.ok(usos.length && /window\.TW_LADO &&|window\.TW_LADO&&/.test(s),f+' confere TW_LADO antes de usar');});
console.log('abertura mais leve ok');

// primeiro minuto
const cel=ler('tw-celular.js');
const pm=cel.slice(cel.indexOf('var PM = {'),cel.indexOf('function pmT('));
L6.forEach(l=>{const b=pm.slice(pm.indexOf(' '+l+':{'));['oT','oB','naoSei','cT','cB','correr','depois','pT','pL','pC','abrir','criar','agoraNao','bem'].forEach(k=>assert.ok(b.slice(0,1400).includes(k+':'),'primeiro minuto sem '+k+' em '+l));});
assert.match(cel,/data-f="tutPular"/,'dá para pular o caminho inteiro');
assert.match(cel,/addEventListener\('tw-corrida-fim'/,'o presente espera a 1ª corrida acabar');
assert.ok(!/stars|starT\s*[+=]|addStars/.test(pm),'o caminho não dá estrelas por conta própria');
assert.match(ler('tw-estreia.js'),/kit:function\(\)\{ kitVisto\[conta\(\)\] = false; kitConferir\(true\); \}/,'o presente é o kit de estreia do servidor');
console.log('primeiro minuto ok');

// volta com presente
const volta=ler('tw-volta.js');
assert.ok(volta.includes("CHAVE = 'tw_volta_v1'") && /AUSENCIA = 7, DIAS = 3/.test(volta),'7 dias fora, 3 dias de mimos');
assert.ok(!/contaRpc|stars|starT/.test(volta),'volta não passa pelo servidor nem dá estrelas');
{ const vm=require('vm'),ls={},w={LANG:'pt',localStorage:null};w.window=w;
  const ctx={window:w,document:{readyState:'complete',addEventListener(){},querySelector(){return null;}},localStorage:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ls[k]=v;}},setTimeout(){},Date,JSON,Math,String,Object,Array};
  vm.runInNewContext(volta.replace('typeof window !== \'undefined\' ? window : null','window'),ctx);
  const T=w.TW_VOLTA._TXT;['tit','fora','mudou','dia','pegar','ok','semPet','depois','fim'].forEach(k=>L6.forEach(l=>assert.ok(T[k][l],'volta: '+k+' sem '+l)));
  w.TW_VOLTA._MUDOU.forEach(m=>L6.forEach(l=>assert.ok(m[2][l],'novidade sem '+l)));
  assert.ok(JSON.parse(ls.tw_volta_v1).ultima,'1ª visita só anota a data'); }
assert.match(html,/<script defer src="\.\/tw-volta\.js\?v=\d+"><\/script>/);
console.log('volta com presente ok');

// concurso do Studio
const con=ler('tw-studio-concurso.js');
const rpcs=[...con.matchAll(/contaRpc\('([a-z_]+)'/g)].map(m=>m[1]).sort();
assert.deepEqual([...new Set(rpcs)],['studio_capa','studio_concurso'],'concurso só lê: '+rpcs);
L6.forEach(l=>assert.ok(con.includes('    '+l+':{tit:'),'concurso sem '+l));
assert.match(ler('studio.js'),/window\.studioNoTemaDe = function/,'mesma regra de tema do Studio');
assert.match(ler('tw-mapa.js'),/cena==='ceu'&&studioLigado\(\)&&window\.TW_CONCURSO/,'vitrine na rua do céu');
console.log('concurso ok');

// propostas: tudo que está na pasta aparece no LEIA-ME; as novas dizem que não foram aplicadas
const leia=ler('supabase/sql/proposta/LEIA-ME.md');
fs.readdirSync(path.join(raiz,'supabase/sql/proposta')).filter(f=>f.endsWith('.sql')).forEach(f=>assert.ok(leia.includes(f.replace(/\.sql$/,'')),'LEIA-ME não cita '+f));
['20261130_insignias_somar.sql','20261130_studio_concurso.sql'].forEach(f=>{const s=ler('supabase/sql/proposta/'+f);assert.match(s.split('\n')[0],/APLICADA em produção em 30\/11\/2026/);});
const soma=ler('supabase/sql/proposta/20261130_insignias_somar.sql');
assert.match(soma,/pg_get_functiondef\('public\.insignias\(uuid\)'::regprocedure\)/,'soma lê a função que está no banco');
assert.match(soma,/raise exception 'insignias\(\): âncora encontrada % vezes/,'para se não reconhecer a função');
const wf=ler('.github/workflows/validate-games.yml');
['propostas_cadeia_20261130_pg.sh','studio_concurso_20261130_pg.sh'].forEach(t=>assert.ok(wf.includes(t),'CI roda '+t));
console.log('propostas ok');
