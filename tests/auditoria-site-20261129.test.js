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
const idx=ler('index.html');
assert(idx.includes('<link rel="canonical" href="https://tsulipa-world.vercel.app/">'),'endereço canônico');
assert(idx.includes('<link rel="preconnect" href="https://fsggtvgbyhchblyazgmt.supabase.co" crossorigin>'),'conexão antecipada com o Supabase');
const man=JSON.parse(ler('manifest.json'));
assert.equal(man.id,'./');assert.equal(man.start_url,'./');assert.equal(man.lang,'pt-BR');
console.log('auditoria 29/11: cabeçalhos, contraste, busca e PWA ok');
