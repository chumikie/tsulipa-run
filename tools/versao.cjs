'use strict';
// Sobe a versão de cache (?v=) de um ou mais arquivos em todo lugar que os carrega, de uma vez (auditoria 29/11/2026).
// Uso: node tools/versao.cjs hub.css tw-celular.js        (ou --conferir: só lista onde cada arquivo aparece e com qual versão)
// Procura nas páginas, nos módulos que carregam outros módulos e nos testes que fixam a versão, e sobe todas juntas
// para o MAIOR número encontrado + 1, para nenhuma cópia ficar para trás.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const conferir=process.argv.includes('--conferir');
const alvos=process.argv.slice(2).filter(a=>!a.startsWith('--'));
if(!alvos.length){console.error('Uso: node tools/versao.cjs arquivo.js [arquivo.css …] [--conferir]');process.exit(2);}
const ONDE=[];
for(const f of fs.readdirSync(root))if(/\.(html|js)$/.test(f))ONDE.push(f);
for(const f of fs.readdirSync(path.join(root,'tests')))if(/\.(js|cjs)$/.test(f))ONDE.push('tests/'+f);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let falhou=false;
for(const alvo of alvos){
  if(!fs.existsSync(path.join(root,alvo))){console.error('✗ '+alvo+' não existe');falhou=true;continue;}
  const re=new RegExp('(^|[^A-Za-z0-9_./-])((?:\\./)?'+esc(alvo)+'\\?v=)(\\d+)','g');
  const achados=[];let maior=0;
  for(const f of ONDE){const t=fs.readFileSync(path.join(root,f),'utf8');for(const m of t.matchAll(re)){achados.push([f,+m[3]]);maior=Math.max(maior,+m[3]);}}
  if(!achados.length){console.log('· '+alvo+': nenhum ?v= encontrado');continue;}
  if(conferir){const vs=[...new Set(achados.map(a=>a[1]))];console.log((vs.length>1?'⚠ ':'· ')+alvo+': '+achados.map(a=>a[0]+'='+a[1]).join(', '));if(vs.length>1)falhou=true;continue;}
  const nova=maior+1,mexidos=new Set();
  for(const [f] of achados){if(mexidos.has(f))continue;const p=path.join(root,f),t=fs.readFileSync(p,'utf8');const n=t.replace(re,(m0,a,b)=>a+b+nova);if(n!==t){fs.writeFileSync(p,n);mexidos.add(f);}}
  console.log('✓ '+alvo+': ?v='+maior+' → ?v='+nova+' em '+[...mexidos].join(', '));
}
process.exit(falhou?1:0);
