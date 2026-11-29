'use strict';
// Um desenho de boneco só (auditoria 29/11/2026): o drawChar do site (centerrun.js) é a fonte; o Karaoke⭐Time! e a
// Sora⭐Jump recebem uma cópia exata, entre marcadores, junto com os ajudantes de que ele precisa.
// Antes as cópias eram mantidas à mão e já estavam velhas (sem chapéu de palha, sem cor da meia, cabelos do desenho antigo).
// Uso: node tools/sincronizar-drawchar.cjs            → atualiza as duas páginas
//      node tools/sincronizar-drawchar.cjs --conferir → só confere (sai com erro se alguma página estiver diferente)
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const PAGINAS=['karaoke-time.html','sora-jump.html'];
const INICIO='/* ==== drawChar do site: cópia gerada por tools/sincronizar-drawchar.cjs a partir de centerrun.js. Não edite aqui. ==== */';
const FIM='/* ==== fim da cópia do drawChar do site ==== */';

function funcao(txt,nome){
  const i=txt.indexOf('function '+nome+'(');
  if(i<0)throw new Error('não achei function '+nome);
  let d=0,k=txt.indexOf('{',txt.indexOf(')',i));
  for(;k<txt.length;k++){const ch=txt[k];if(ch==='{')d++;else if(ch==='}'){d--;if(!d)break;}}
  return {ini:i,fim:k+1,txt:txt.slice(i,k+1)};
}
function bloco(){
  const cr=fs.readFileSync(path.join(root,'centerrun.js'),'utf8');
  const principal=fs.readFileSync(path.join(root,'index-principal.js'),'utf8');
  const decl=principal.match(/^var CHAR_DRAW_RAMP_CACHE=new Map\(\),CHAR_DRAW_STATIC_ASSETS=null;$/m);
  if(!decl)throw new Error('declaração de CHAR_DRAW_RAMP_CACHE mudou no index-principal.js');
  return [INICIO,decl[0],funcao(cr,'charDrawVerticalRamp').txt,funcao(cr,'charDrawStaticAssets').txt,funcao(cr,'drawChar').txt,FIM].join('\n');
}
function aplicar(txt,novo){
  const a=txt.indexOf(INICIO);
  if(a>=0){const b=txt.indexOf(FIM,a);if(b<0)throw new Error('marcador de fim sumiu');return txt.slice(0,a)+novo+txt.slice(b+FIM.length);}
  const f=funcao(txt,'drawChar');   // primeira vez: troca a cópia antiga feita à mão
  return txt.slice(0,f.ini)+novo+txt.slice(f.fim);
}
const conferir=process.argv.includes('--conferir');
const novo=bloco();let ruim=0;
for(const p of PAGINAS){
  const arq=path.join(root,p),txt=fs.readFileSync(arq,'utf8'),depois=aplicar(txt,novo);
  if(conferir){if(depois!==txt){ruim++;console.log('✗ '+p+': cópia do drawChar diferente do centerrun.js (rode node tools/sincronizar-drawchar.cjs)');}else console.log('✓ '+p);}
  else if(depois!==txt){fs.writeFileSync(arq,depois);console.log('✓ '+p+' atualizado');}else console.log('· '+p+' já estava igual');
}
process.exit(ruim?1:0);
