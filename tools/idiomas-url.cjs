'use strict';
// Páginas por idioma (auditoria 29/11/2026): /en, /es, /id, /ja e /th abrem o site já no idioma, e o Google passa a
// achar o jogo em cada língua. Cada uma é uma cópia do index.html com: <html lang> e data-idioma-url, descrição e
// cartão de compartilhamento traduzidos, endereço canônico próprio. As cópias ficam em idiomas/<l>.html e a Vercel
// serve /<l> com elas (vercel.json → rewrites). Sem barra no fim: assim "./arquivo.js" continua valendo a raiz.
// Toda mudança no index.html pede: node tools/idiomas-url.cjs   (o teste confere com --conferir)
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const SITE='https://tsulipa-world.vercel.app';
const IDIOMAS={
  en:{lang:'en',locale:'en_US',desc:'TsuLiPa⭐World: run in Center⭐Run!, sing in Karaoke⭐Time!, care for your pet, grow flowers in Bloom⭐Garden!, make the photo of the day in Photo⭐Studio! and compete in Idol⭐Battle! A free, ad-free fan game of TsuLiPa (BRS48).'},
  es:{lang:'es',locale:'es_LA',desc:'TsuLiPa⭐World: corre en Center⭐Run!, canta en Karaoke⭐Time!, cuida a tu mascota, planta flores en Bloom⭐Garden!, arma la foto del día en Photo⭐Studio! y compite en Idol⭐Battle! Un juego de fans de TsuLiPa (BRS48), gratis y sin anuncios.'},
  id:{lang:'id',locale:'id_ID',desc:'TsuLiPa⭐World: berlari di Center⭐Run!, bernyanyi di Karaoke⭐Time!, rawat hewan peliharaanmu, tanam bunga di Bloom⭐Garden!, buat foto hari ini di Photo⭐Studio! dan bertanding di Idol⭐Battle! Game penggemar TsuLiPa (BRS48), gratis dan tanpa iklan.'},
  ja:{lang:'ja',locale:'ja_JP',desc:'TsuLiPa⭐World：Center⭐Run!で走って、Karaoke⭐Time!で歌って、ペットのお世話、Bloom⭐Garden!でお花を育て、Photo⭐Studio!で今日の一枚を作り、Idol⭐Battle!で勝負！TsuLiPa（BRS48）のファンゲーム。無料・広告なし。'},
  th:{lang:'th',locale:'th_TH',desc:'TsuLiPa⭐World: วิ่งใน Center⭐Run! ร้องเพลงใน Karaoke⭐Time! ดูแลสัตว์เลี้ยง ปลูกดอกไม้ใน Bloom⭐Garden! ทำรูปประจำวันใน Photo⭐Studio! และแข่งใน Idol⭐Battle! เกมแฟนเมดของ TsuLiPa (BRS48) ฟรีและไม่มีโฆษณา'},
};
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function trocar(html,de,para,nome){if(html.split(de).length!==2)throw new Error('ponto de troca mudou no index.html: '+nome);return html.replace(de,()=>para);}
function gerar(l){
  const I=IDIOMAS[l];let h=fs.readFileSync(path.join(root,'index.html'),'utf8');
  h=trocar(h,'<html lang="pt-BR">','<html lang="'+I.lang+'" data-idioma-url="'+l+'">','html lang');
  h=h.replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(I.desc)+'">');
  h=h.replace(/<meta property="og:description" content="[^"]*">/,()=>'<meta property="og:description" content="'+esc(I.desc.replace(/^TsuLiPa⭐World[:：]\s*/,''))+'">');
  h=trocar(h,'<meta property="og:locale" content="pt_BR">','<meta property="og:locale" content="'+I.locale+'">','og:locale');
  h=trocar(h,'<link rel="canonical" href="'+SITE+'/">','<link rel="canonical" href="'+SITE+'/'+l+'">','canônico');
  h=trocar(h,'<meta property="og:url" content="'+SITE+'/">','<meta property="og:url" content="'+SITE+'/'+l+'">','og:url');
  // o aviso entra logo depois do <!DOCTYPE html> (antes dele, o navegador entraria em modo de compatibilidade)
  return trocar(h,'<head>','<head>\n<!-- Gerado por tools/idiomas-url.cjs a partir do index.html. Não edite aqui. -->','head');
}
function alternativas(){
  return ['<link rel="alternate" hreflang="pt-BR" href="'+SITE+'/">']
    .concat(Object.keys(IDIOMAS).map(l=>'<link rel="alternate" hreflang="'+IDIOMAS[l].lang+'" href="'+SITE+'/'+l+'">'))
    .concat(['<link rel="alternate" hreflang="x-default" href="'+SITE+'/">']).join('');
}
module.exports={IDIOMAS,gerar,alternativas};
if(require.main===module){
  const conferir=process.argv.includes('--conferir');let ruim=0;
  const idx=path.join(root,'index.html');let h=fs.readFileSync(idx,'utf8');
  const alt=alternativas(),antigo=h.match(/<link rel="alternate" hreflang="pt-BR"[^\n]*?hreflang="x-default" href="[^"]*">/);
  const novoIdx=antigo?h.replace(antigo[0],()=>alt):trocar(h,'<link rel="canonical" href="'+SITE+'/">','<link rel="canonical" href="'+SITE+'/">'+alt,'canônico');
  if(novoIdx!==h){if(conferir){ruim++;console.log('✗ index.html sem as alternativas de idioma');}else fs.writeFileSync(idx,novoIdx);}
  fs.mkdirSync(path.join(root,'idiomas'),{recursive:true});
  for(const l of Object.keys(IDIOMAS)){
    const arq=path.join(root,'idiomas',l+'.html'),txt=gerar(l),atual=fs.existsSync(arq)?fs.readFileSync(arq,'utf8'):'';
    if(txt!==atual){if(conferir){ruim++;console.log('✗ idiomas/'+l+'.html desatualizado: rode node tools/idiomas-url.cjs');}else{fs.writeFileSync(arq,txt);console.log('✓ idiomas/'+l+'.html');}}
  }
  if(conferir&&!ruim)console.log('✓ páginas por idioma em dia');
  process.exit(ruim?1:0);
}
