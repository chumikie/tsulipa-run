'use strict';
// Comparação visual (auditoria 29/11/2026): fotografa as telas principais na versão de referência (a main) e na
// versão atual, no mesmo computador e na mesma hora, e mostra o que mudou. Os dois lados usam o mesmo roteiro de
// navegação (tests/telas.browser.cjs, modo QA_VISUAL: sem animação, sem canvas, sorteio fixo).
// Uso: NODE_PATH=… node tools/comparar-visual.cjs [--ref origin/main] [--saida /tmp/tw-visual] [--rigido]
//   --rigido: sai com erro se alguma tela mudar mais que 0,5% dos pixels (para mudanças que não deveriam mexer no visual)
const fs=require('node:fs'),path=require('node:path'),{execFileSync,spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const arg=(n,p)=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:p;};
const ref=arg('--ref','origin/main'),saida=path.resolve(arg('--saida','/tmp/tw-visual')),rigido=process.argv.includes('--rigido'),LIMITE=0.005;
fs.rmSync(saida,{recursive:true,force:true});fs.mkdirSync(saida,{recursive:true});
const base=path.join(saida,'ref-arvore');fs.mkdirSync(base);
execFileSync('bash',['-c','git -C "$1" archive "$2" | tar -x -C "$3"','_',root,ref,base]);
fs.copyFileSync(path.join(root,'tests/telas.browser.cjs'),path.join(base,'tests/telas.browser.cjs'));   // mesmo roteiro nos dois lados
function fotografar(arvore,dest){
  const r=spawnSync(process.execPath,[path.join(arvore,'tests/telas.browser.cjs'),dest],{cwd:arvore,env:Object.assign({},process.env,{QA_VISUAL:'1'}),encoding:'utf8',timeout:15*60e3});
  if(!fs.existsSync(path.join(dest,'fotos.json')))throw new Error('sem fotos em '+dest+'\n'+(r.stdout||'')+(r.stderr||''));
  return JSON.parse(fs.readFileSync(path.join(dest,'fotos.json'),'utf8'));
}
const A=fotografar(base,path.join(saida,'antes')),B=fotografar(root,path.join(saida,'depois'));
const nomes=A.filter(n=>B.includes(n)).sort();
(async()=>{
  const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage();
  const res=[];
  for(const n of nomes){
    const a='data:image/png;base64,'+fs.readFileSync(path.join(saida,'antes',n)).toString('base64');
    const d='data:image/png;base64,'+fs.readFileSync(path.join(saida,'depois',n)).toString('base64');
    const r=await p.evaluate(async([a,d])=>{
      const img=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src=s;});const [ia,id]=await Promise.all([img(a),img(d)]);
      const w=Math.max(ia.width,id.width),h=Math.max(ia.height,id.height);
      const px=i=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,w,h);};
      const pa=px(ia),pd=px(id),out=document.createElement('canvas');out.width=w;out.height=h;const ox=out.getContext('2d');ox.globalAlpha=.25;ox.drawImage(id,0,0);ox.globalAlpha=1;
      const marca=ox.getImageData(0,0,w,h);let dif=0;
      for(let i=0;i<pa.data.length;i+=4){const m=Math.max(Math.abs(pa.data[i]-pd.data[i]),Math.abs(pa.data[i+1]-pd.data[i+1]),Math.abs(pa.data[i+2]-pd.data[i+2]));
        if(m>24){dif++;marca.data[i]=255;marca.data[i+1]=0;marca.data[i+2]=110;marca.data[i+3]=255;}}
      ox.putImageData(marca,0,0);return {fracao:dif/(w*h),tamanhoIgual:ia.width===id.width&&ia.height===id.height,png:dif?out.toDataURL():null};
    },[a,d]);
    if(r.png)fs.writeFileSync(path.join(saida,'diferenca-'+n),Buffer.from(r.png.split(',')[1],'base64'));
    res.push({tela:n,mudou:Math.round(r.fracao*10000)/100+'%',tamanhoIgual:r.tamanhoIgual,acima:r.fracao>LIMITE||!r.tamanhoIgual});
  }
  await b.close();fs.rmSync(base,{recursive:true,force:true});   // a cópia da referência não vai para o artefato
  fs.writeFileSync(path.join(saida,'resumo.json'),JSON.stringify({ref,telas:res},null,1));
  const acima=res.filter(r=>r.acima);
  console.log('Comparação visual com '+ref+': '+res.length+' telas, '+acima.length+' com mudança acima de '+LIMITE*100+'%');
  for(const r of res)console.log((r.acima?'⚠ ':'· ')+r.tela+' '+r.mudou+(r.tamanhoIgual?'':' (tamanho mudou)'));
  console.log('Imagens: '+saida+' (antes/, depois/, diferenca-*.png em rosa)');
  process.exit(rigido&&acima.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
