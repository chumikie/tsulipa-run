'use strict';
// Política de scripts (CSP) da página inicial (auditoria 29/11/2026).
// Na página inicial o navegador só roda: arquivos do próprio site, o Supabase do jsDelivr e os scripts embutidos
// cujo conteúdo bate com um hash conhecido. Um script injetado por alguém (XSS) não tem hash e é bloqueado.
// Toda mudança num <script> embutido do index.html muda o hash: rode  node tools/csp.cjs  para atualizar o vercel.json.
// node tools/csp.cjs --conferir   → só confere (o teste usa isto).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const ROTAS=['/','/index.html','/:lang(en|es|id|ja|th)','/idiomas/(.*)'];   // a página inicial e as versões por idioma

function inlines(html){
  const comentarios=[];for(const m of html.matchAll(/<!--[\s\S]*?-->/g))comentarios.push([m.index,m.index+m[0].length]);
  const dentro=i=>comentarios.some(([a,b])=>i>=a&&i<b);
  const out=[];
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
    if(dentro(m.index)||/\bsrc=/.test(m[1])||!m[2].length)continue;
    out.push(m[2]);
  }
  return out;
}
function hashes(){
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  return [...new Set(inlines(html).map(c=>"'sha256-"+crypto.createHash('sha256').update(c,'utf8').digest('base64')+"'"))];
}
function politica(){
  return ["script-src 'self' https://cdn.jsdelivr.net "+hashes().join(' '),"script-src-attr 'none'","frame-ancestors 'self'","base-uri 'self'","object-src 'none'"].join('; ');
}
function aplicar(vercel){
  const v=JSON.parse(JSON.stringify(vercel));const pol=politica();
  v.headers=v.headers.filter(h=>!ROTAS.includes(h.source)||!h.headers.some(x=>x.key==='Content-Security-Policy'));
  // depois do bloco geral "/(.*)": numa mesma chave, a Vercel usa o último que casa com a rota
  const i=v.headers.findIndex(h=>h.source==='/(.*)');
  v.headers.splice(i+1,0,...ROTAS.map(r=>({source:r,headers:[{key:'Content-Security-Policy',value:pol}]})));
  return v;
}
module.exports={inlines,hashes,politica,ROTAS};
if(require.main===module){
  const arq=path.join(root,'vercel.json'),antes=fs.readFileSync(arq,'utf8');
  const depois=JSON.stringify(aplicar(JSON.parse(antes)),null,2)+'\n';
  if(process.argv.includes('--conferir')){
    if(depois!==antes){console.error('✗ vercel.json desatualizado: rode node tools/csp.cjs');process.exit(1);}
    console.log('✓ CSP da página inicial com '+hashes().length+' scripts embutidos conhecidos');
  }else{fs.writeFileSync(arq,depois);console.log('✓ vercel.json atualizado ('+hashes().length+' hashes)');}
}
