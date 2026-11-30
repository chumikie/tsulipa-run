'use strict';
// Auditoria do projeto (29/11/2026): cabeçalhos de proteção, contraste do texto secundário e arquivos básicos de busca/PWA.
// Trava o que foi corrigido para não voltar sem querer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(root,f),'utf8');

// 1) Cabeçalhos de proteção em todas as rotas
const vercel=JSON.parse(ler('vercel.json'));
const geral=vercel.headers.find(h=>h.source==='/(.*)');
assert(geral,'vercel.json tem um bloco de cabeçalhos para todas as rotas');
const cab=Object.fromEntries(geral.headers.map(h=>[h.key.toLowerCase(),h.value]));
assert.equal(cab['x-content-type-options'],'nosniff');
assert.equal(cab['referrer-policy'],'strict-origin-when-cross-origin');
assert.equal(cab['x-frame-options'],'SAMEORIGIN');
assert(/frame-ancestors 'self'/.test(cab['content-security-policy'])&&/object-src 'none'/.test(cab['content-security-policy']),'CSP só com regras que não bloqueiam scripts');
assert(!/script-src|default-src/.test(cab['content-security-policy']),'CSP não restringe scripts (o site usa scripts embutidos)');
assert(/camera=\(self\)/.test(cab['permissions-policy'])&&/microphone=\(self\)/.test(cab['permissions-policy']),'câmera (fotos) e microfone (Karaoke) continuam liberados para o próprio site');

// 2) Contraste do texto secundário no tema claro (WCAG AA 4,5:1 sobre o chip #eef6fd)
function lum(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function contraste(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
for(const [f,re] of [['centerrun.css',/^:root\{[^}]*--sub:(#[0-9a-f]{6})/m],['karaoke-time-base.css',/^:root\{[^}]*--sub:(#[0-9a-f]{6})/m],['sora-jump.html',/^:root\{[^}]*--sub:(#[0-9a-f]{6})/m]]){
  const m=ler(f).match(re);assert(m,f+' define --sub no tema claro');
  assert(contraste(m[1],'#eef6fd')>=4.5,f+': --sub '+m[1]+' com contraste '+contraste(m[1],'#eef6fd').toFixed(2)+' sobre o chip');
}
assert(!ler('sora-embed.css').includes('#5b7fa6'),'Sora embutida sem o cinza-azulado antigo');
assert(/\.hubvolta\{color:#c4a4ff\}/.test(ler('hub.css'))&&contraste('#c4a4ff','#1c3a63')>=4.5,'"← Início" legível no tema escuro');

// 3) Busca e app instalável
assert(/Sitemap: https:\/\/tsulipa-world\.vercel\.app\/sitemap\.xml/.test(ler('robots.txt')),'robots.txt aponta o sitemap');
assert(ler('sitemap.xml').includes('<loc>https://tsulipa-world.vercel.app/</loc>'),'sitemap lista a página inicial');
const idx=require('./index-montado.js')();
assert(idx.includes('<link rel="canonical" href="https://tsulipa-world.vercel.app/">'),'endereço canônico');
assert(idx.includes('<link rel="preconnect" href="https://fsggtvgbyhchblyazgmt.supabase.co" crossorigin>'),'conexão antecipada com o Supabase');
const man=JSON.parse(ler('manifest.json'));
assert.equal(man.id,'./');assert.equal(man.start_url,'./');assert.equal(man.lang,'pt-BR');
console.log('auditoria 29/11: cabeçalhos, contraste, busca e PWA ok');

// 4) Supabase do CDN com integridade (SRI): se o arquivo do jsDelivr mudar, o navegador não roda
const SRI='sha384-4gGeyPSquYHrZEJmJCQzoCNHpg6DDGf2QladEfZjglbzKQ9rnJtLT7kDFMJS3LIN';
assert(idx.includes('supabase-js@2.39.0/dist/umd/supabase.js" integrity="'+SRI+'" crossorigin="anonymous"'),'index.html: supabase-js com SRI');
assert(ler('sora-jump.html').includes("script.integrity='"+SRI+"';script.crossOrigin='anonymous';"),'sora-jump.html: supabase-js com SRI');
for(const f of ['index.html','sora-jump.html','karaoke-time.html']){const t=ler(f);const n=(t.match(/supabase-js@/g)||[]).length,c=(t.match(new RegExp(SRI.replace(/[+/]/g,'\\$&'),'g'))||[]).length;assert(c>=n,f+': todo supabase-js do CDN tem integridade');}

// 5) Fotografia das funções de admin que só existiam no banco: texto igual ao do banco e checagem de admin primeiro
const crypto=require('node:crypto');
const foto=ler('supabase/sql/aplicado/20261129_fotografia_funcoes_admin.sql');
assert(/NÃO É MIGRAÇÃO\. NÃO EXECUTAR\./.test(foto),'fotografia avisa que não é para executar');
const blocos=[...foto.matchAll(/-- md5: ([0-9a-f]{32})\n(CREATE OR REPLACE FUNCTION public\.(admin_\w+)[\s\S]*?\$function\$\n);/g)];
assert.equal(blocos.length,10,'as 10 funções de admin que estavam fora do repositório');
for(const [,md5,def,nome] of blocos){
  assert.equal(crypto.createHash('md5').update(def).digest('hex'),md5,nome+': texto igual ao lido do banco');
  assert(/SECURITY DEFINER/.test(def)&&/SET search_path TO 'public'/.test(def),nome+': definer com search_path fixo');
  const corpo=def.split(/AS \$function\$\n/)[1].replace(/^declare[^\n]*\n/,'').replace(/^begin\n/,'');
  assert(/^\s*(if not public\.eh_admin\(\)|select case when not public\.eh_admin\(\))/.test(corpo),nome+': checa eh_admin() antes de tudo');
}
console.log('auditoria 29/11: SRI e fotografia das funções de admin ok');

// 6) Versões de cache iguais em todo lugar: o mesmo arquivo nunca é carregado com ?v= diferentes (páginas, módulos e testes).
// Para subir uma versão em todos os lugares de uma vez: node tools/versao.cjs arquivo.js
{
  const {spawnSync}=require('node:child_process');
  const todos=new Set();for(const f of ['index.html','karaoke-time.html','sora-jump.html'])for(const m of ler(f).matchAll(/\.\/([A-Za-z0-9_./-]+\.(?:js|css))\?v=\d+/g))todos.add(m[1]);
  const r=spawnSync(process.execPath,[path.join(root,'tools/versao.cjs'),'--conferir',...todos],{cwd:root,encoding:'utf8'});
  assert.equal(r.status,0,'versões divergentes:\n'+r.stdout.split('\n').filter(l=>l.startsWith('⚠')).join('\n'));
  console.log('auditoria 29/11: '+todos.size+' arquivos com a mesma versão em todo lugar');
}

// 7) Script principal num arquivo próprio, carregado no mesmo ponto e do mesmo jeito (sem defer/async)
{
  const cru=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const tags=cru.match(/<script[^>]*index-principal\.js[^>]*><\/script>/g)||[];
  assert.equal(tags.length,1,'index-principal.js carregado uma vez');
  assert(!/defer|async|type=/.test(tags[0]),'carregado como o script embutido era: na hora, em ordem');
  assert(!/<script>\s*window\.TW_JOGOS_SEM_LOGIN/.test(cru),'o código não ficou duplicado no index.html');
  assert(fs.readFileSync(path.join(root,'index-principal.js'),'utf8').includes('window.TW_JOGOS_SEM_LOGIN = false;'),'conteúdo no arquivo novo');
  console.log('auditoria 29/11: script principal em index-principal.js');
}

// 8) Medição da abertura: só no site no ar, 1 em 5 visitas, sem dado pessoal, sem guardar nada no aparelho
{
  const vm=require('node:vm');
  const fonte=ler('tw-medicao.js');
  assert(!/localStorage|sessionStorage|document\.cookie|nick|email|contaJ|deviceId|did\b/.test(fonte.replace(/\/\*[\s\S]*?\*\//g,'')),'medição não lê nem guarda dado pessoal');
  function roda(host,sorteio){
    const enviados=[],ouv={};
    const doc={readyState:'complete',querySelector:()=>({getAttribute:()=>'./index-principal'+'.js?v=7'})};
    const win={LANG:'ja',addEventListener:(t,f)=>{ouv[t]=f;},setTimeout:f=>f(),matchMedia:()=>({matches:true}),
      performance:{getEntriesByType:()=>[{domContentLoadedEventEnd:2301.6}],getEntriesByName:()=>[{startTime:1840.2}]},
      _supabase:{rpc:(n,a)=>{enviados.push([n,a]);return Promise.resolve({});}}};
    vm.runInNewContext(fonte,{window:win,document:doc,location:{protocol:'https:',hostname:host},Math:Object.assign(Object.create(Math),{random:()=>sorteio})});
    return {enviados,ouv,win};
  }
  assert.equal(roda('localhost',0).enviados.length,0,'fora do site no ar não manda');
  assert.equal(roda('tsulipa-world.vercel.app',0.5).enviados.length,0,'fora do sorteio não manda');
  const r=roda('tsulipa-world.vercel.app',0.1);
  assert.equal(JSON.stringify(r.enviados),JSON.stringify([['medir_abertura',{p:{primeira_tela:1840,pronto:2302,celular:true,idioma:'ja',versao:'7',erros:0}}]]));
  assert.deepEqual([...Object.keys(r.enviados[0][1].p)].sort(),['celular','erros','idioma','primeira_tela','pronto','versao'],'só estes campos');
  const mig=ler('supabase/migrations/20261129120000_auditoria_indices_e_medicao.sql');
  assert(/APLICADA em produção em 30\/11\/2026/.test(mig.split('\n')[0]),'migração marcada como aplicada (30/11)');
  assert(/grant execute on function public\.medir_abertura\(jsonb\) to anon, authenticated/.test(mig)&&/revoke all on function public\.admin_medicoes_abertura\(integer\) from public, anon/.test(mig),'visitante manda, só admin lê');
  const priv=ler('privacidade.html');
  for(const t of ['Velocidade do site','Kecepatan situs','Site speed','Velocidad del sitio','ความเร็วของเว็บ','サイトの速さ'])assert(priv.includes(t),'privacidade explica a medição: '+t);
  assert(/function admAbertura\(\)/.test(ler('admin.js')),'admin mostra o resumo');
  console.log('auditoria 29/11: medição da abertura só no ar, por sorteio, sem dado pessoal');
}

// 9) Contorno dos bonecos: a escala é arredondada antes de virar chave do cache (ruído de ponto flutuante assava de novo)
assert(/k = Math\.round\(k \* 1e6\) \/ 1e6;/.test(ler('perfil.js')),'escala do contorno arredondada');

// 10) Política de scripts da página inicial: só arquivos do site, o Supabase do jsDelivr e os embutidos conhecidos (hash)
{
  const {spawnSync}=require('node:child_process');
  const r=spawnSync(process.execPath,[path.join(root,'tools/csp.cjs'),'--conferir'],{cwd:root,encoding:'utf8'});
  assert.equal(r.status,0,'CSP desatualizada (rode node tools/csp.cjs): '+r.stderr);
  const v=JSON.parse(ler('vercel.json'));
  for(const rota of ['/','/index.html','/:lang(en|es|id|ja|th)']){
    const h=v.headers.find(x=>x.source===rota);assert(h,'CSP na rota '+rota);
    const pol=h.headers.find(x=>x.key==='Content-Security-Policy').value;
    assert(/^script-src 'self' https:\/\/cdn\.jsdelivr\.net 'sha256-/.test(pol)&&!/unsafe-inline|unsafe-eval/.test(pol)&&/script-src-attr 'none'/.test(pol),'CSP estrita em '+rota);
  }
  // atributos on*="…" seriam bloqueados: nenhum no HTML nem nos HTML montados em JS da página inicial
  const semComentario=t=>t.replace(/<!--[\s\S]*?-->/g,'');
  assert(!/<[a-z][^>]*\son[a-z]+\s*=/i.test(semComentario(ler('index.html'))),'index.html sem on*=');
  for(const f of fs.readdirSync(root).filter(f=>/\.js$/.test(f))){
    const t=ler(f).replace(/\/\*[\s\S]*?\*\//g,'');
    assert(!/['"`][^'"`\n]*<[a-z][^>'"`]*\son(click|change|input|load|error|submit|key\w+|mouse\w+|touch\w+|pointer\w+|focus|blur)\s*=\s*\\?["']/i.test(t),f+': HTML com on*= (use addEventListener)');
  }
  console.log('auditoria 29/11: CSP da página inicial em dia, sem atributos on*');
}

// 11) Páginas por idioma: /en /es /id /ja /th geradas do index.html, com canônico próprio e alternativas
{
  const {spawnSync}=require('node:child_process');
  const r=spawnSync(process.execPath,[path.join(root,'tools/idiomas-url.cjs'),'--conferir'],{cwd:root,encoding:'utf8'});
  assert.equal(r.status,0,'páginas por idioma desatualizadas (rode node tools/idiomas-url.cjs):\n'+r.stdout);
  const v=JSON.parse(ler('vercel.json'));
  assert(v.rewrites.some(x=>x.source==='/:lang(en|es|id|ja|th)'&&x.destination==='/idiomas/:lang.html'),'rewrite /en → idiomas/en.html');
  assert(v.redirects.some(x=>x.source==='/:lang(en|es|id|ja|th)/'&&x.destination==='/:lang'),'/en/ vira /en (sem barra os caminhos ./ continuam na raiz)');
  for(const l of ['en','es','id','ja','th']){
    const h=ler('idiomas/'+l+'.html');
    assert(h.startsWith('<!DOCTYPE html>'),l+': começa pelo doctype');
    assert(h.includes('data-idioma-url="'+l+'"')&&h.includes('<link rel="canonical" href="https://tsulipa-world.vercel.app/'+l+'">'),l);
    assert(ler('sitemap.xml').includes('<loc>https://tsulipa-world.vercel.app/'+l+'</loc>'),'sitemap: '+l);
  }
  assert.equal((ler('index.html').match(/<link rel="alternate" hreflang=/g)||[]).length,7,'hreflang: 6 idiomas + x-default');
  const prin=ler('index-principal.js');
  assert(/LANG=document\.documentElement\.getAttribute\('data-idioma-url'\)\|\|localStorage\.getItem\('brs48cr_lang'\)/.test(prin),'idioma do endereço vem primeiro');
  assert(/twIdUrl=document\.documentElement&&document\.documentElement\.getAttribute\('data-idioma-url'\);if\(twIdUrl!==LANG\)localStorage\.setItem\('brs48cr_lang',LANG\)/.test(prin),'idioma do endereço não vira preferência gravada');
  console.log('auditoria 29/11: páginas por idioma em dia');
}
