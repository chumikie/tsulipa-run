
/* ================================================================
   ⚠️⚠️⚠️ CHAVES DE SAVE E DO BANCO — NUNCA RENOMEAR ⚠️⚠️⚠️
   O nome do jogo pode mudar; estas chaves NÃO. Renomear = apagar o
   progresso de todo mundo. Para algo novo, crie uma chave NOVA.
   brs48cr_best  → recorde            brs48cr_st   → saldo de estrelas ★
   brs48cr_char  → personagem ativo   brs48cr_cu2  → visual do "Você"
   brs48cr_ch2   → roupas de Tsu/Lirika/Pati      brs48cr_acc → item
   brs48cr_seen  → itens já vistos    brs48cr_nick → nome de Idol
   brs48cr_lang  → idioma             brs48cr_oshi → tema do Oshi
   brs48cr_did   → id do aparelho (ranking)
   brs48cr_lb / brs48cr_lw / brs48cr_ld → ranking local geral/semana/dia
   brs48cr_pet   → mini jogo de pets (camarim)
   brs48cr_sync  → hora da última mudança do save deste aparelho (nuvem, V2.1.3)
   brs48cr_tut   → tutorial da tela de início já visto (V2.1.3)
   Supabase: tabela "leaderboard" e função "top_scores"; tabela "players" (contas)
   ================================================================ */
	
const SUPABASE_URL = 'https://fsggtvgbyhchblyazgmt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2Fh68LqCpGannoF--zq1Ng_13dF9YMT';
let _supabase = null;
try {
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    _supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (e) { console.warn('Supabase indisponível:', e); }
	
/* ================================================================
   🧪 TEMPORÁRIO (só para teste): libera Sora⭐Jump! e Karaoke⭐Time!
   na página inicial sem "Entrar com Google". Nada de conta, save ou
   ranking online muda: só a porta de entrada dos cards.
   Para voltar ao normal: troque true por false.
   ================================================================ */
window.TW_JOGOS_SEM_LOGIN = false;   // true so para teste local; NUNCA true na main
	
/* (invólucro da IIFE principal removido em 02/11/2026: as funções viram globais para poderem morar em arquivos separados) */
// 29/11/2026: nas páginas por idioma (/en, /es, /id, /ja, /th) o idioma vem do endereço e não é gravado; trocar no menu continua gravando.
try{LANG=document.documentElement.getAttribute('data-idioma-url')||localStorage.getItem('brs48cr_lang')||'pt'}catch(e){}
if(LANG==='id'&&!window.TW_ID_PREVIEW_DATA)LANG='pt';
var DICT=window.TW_DICT;   // tabela em tw-i18n.js (ordem alfabética)




var cv=document.getElementById('c'),g=cv.getContext('2d'),W=720,H=380,GY=300,SC=1,K=1;
try{best=+localStorage.getItem('brs48cr_best')||0;sel=+localStorage.getItem('brs48cr_char')||0}catch(e){}
var bestEl=document.getElementById('best'),starT=0;try{starT=+localStorage.getItem('brs48cr_st')||0}catch(e){}
setBest();

var cw=document.getElementById('chars'),$=function(i){return document.getElementById(i)};
var SK=['#fbe5d8','#f1c9a5','#d9a074','#b97a50','#8d5a3b','#5e3b27'],CU=CH[3],accSel='';
var ACC=[['','Nenhum',0,0],['laco','Laço azul',RANKS[2][0],2],['mic','Microfone de palco',RANKS[3][0],3],['hibisco','Hibisco',RANKS[4][0],4],['sakura','Flor de cerejeira',RANKS[5][0],5],['tiaraS','Tiara de prata',RANKS[6][0],6],['tiaraO','Tiara dourada',RANKS[7][0],7],['estrela','Estrela',RANKS[8][0],8]];


// --- SISTEMA DE RANKING LOCAL ---



var local=[], lw={w:wk(),rows:[]}, ld={d:dk(),rows:[]}, tab='day';

try {
  var savedLd = JSON.parse(localStorage.getItem('brs48cr_ld') || 'null');
  if(savedLd && savedLd.d === dk() && Array.isArray(savedLd.rows)){
    ld = savedLd;
  }
} catch(e) {}







try{did=localStorage.getItem('brs48cr_did')||'';if(!did){did=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('d'+Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('brs48cr_did',did)}}catch(e){did='d'+Date.now()+Math.random().toString(36).slice(2)}




// --- CARREGAMENTO AUTOMÁTICO DO VISUAL E ROUPAS SALVAS ---
try {
  var savedChar = localStorage.getItem('brs48cr_char');
  if (savedChar !== null) {
    sel = +savedChar;
    if (sel < 0 || sel > 3) sel = 0;
  }
} catch(e) {}

try {
  var sv = JSON.parse(localStorage.getItem('brs48cr_cu2') || 'null');
  var cuCoresPadrao={hair:CU.hair,hair2:CU.hair2,skin:CU.skin,eye:CU.eye,outcol:CU.outcol};
  if(sv && typeof sv==='object' && !Array.isArray(sv)){
    for (var k in sv) {
      if(Object.prototype.hasOwnProperty.call(sv,k)) CU[k]=sv[k];
    }
    if(CU.det==='antena'||CU.det==='coracao'){if(!CU.mecha)CU.mecha=CU.det;CU.streak=!!CU.mecha;CU.det='';} // save antigo: conserva a peça no novo campo de Mecha
    if(CU.legcol!==undefined&&!(typeof CU.legcol==='string'&&/^#[0-9a-f]{6}$/i.test(CU.legcol))) delete CU.legcol;   // meias: só cor válida
    if(CU.baixo!==undefined&&CU.baixo!=='saia'&&CU.baixo!=='bermuda') delete CU.baixo;   // parte de baixo: saia ou bermuda
  }
  Object.keys(cuCoresPadrao).forEach(function(k){
    if(typeof CU[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(CU[k])) CU[k]=cuCoresPadrao[k];
  });
  CU.img = CU.hair;
} catch(e) {}
CU.n = 'Idol';   // personagem 3: "Idol" (antes "Você")

try {
  var sh = JSON.parse(localStorage.getItem('brs48cr_ch2') || 'null');
  if (sh && Array.isArray(sh)) {
    sh.forEach(function(item, idx) {
      if (item && CH[idx]) {
        if (item.out) CH[idx].out = item.out;
        if (item.outcol) CH[idx].outcol = item.outcol;
        if (item.legcol && /^#[0-9a-f]{6}$/i.test(item.legcol)) CH[idx].legcol = item.legcol;
        if (item.baixo === 'saia' || item.baixo === 'bermuda') CH[idx].baixo = item.baixo;   // parte de baixo escolhida
        if (item.hat) CH[idx].hat = item.hat;
        if (item.gl) CH[idx].gl = item.gl;
      }
    });
  }
} catch(e) {}
	
	

	
try{seen=+localStorage.getItem('brs48cr_seen')||1}catch(e){}


CH.forEach(function(c,i){
  var b=document.createElement('button');b.className='chip';b.innerHTML='<span style="background:'+c.img+'"></span>'+c.n;
  b.setAttribute('aria-pressed',i===sel);b.onclick=function(){pick(i)};cw.appendChild(b);
});
// O 4º personagem aparece com o nome de quem joga (conta ou apelido digitado); a chave interna continua "Idol"
function idolNomeVisivel(){
  var n=(typeof contaJ!=='undefined'&&contaJ&&contaJ.nick)||(($('nick')&&$('nick').value)||'').trim();
  // 20/11/2026: se o nome é igual ao de um membro (ex.: a conta "Tsu"), o 4º botão vira "Meu Idol" para não repetir
  var meu={pt:'Meu Idol',en:'My Idol',es:'Mi Idol',id:'Idol-ku',th:'ไอดอลของฉัน',ja:'マイアイドル'};
  if(n&&CH.some(function(c,i){return i<3&&String(c.n).toLowerCase()===String(n).trim().toLowerCase();}))return meu[LANG]||meu.pt;
  return n?String(n).slice(0,12):'Idol';
}
function idolChipNome(){
  var b=cw&&cw.children[3];if(!b)return;var sp=b.querySelector('span');
  b.textContent='';if(sp)b.appendChild(sp);b.appendChild(document.createTextNode(idolNomeVisivel()));
}
idolChipNome();
SK.forEach(function(sk){
  var b=document.createElement('button');b.className='sw';b.style.background=sk;b.setAttribute('aria-label','Tom de pele');
  b.setAttribute('aria-pressed',sk===CU.skin);b.onclick=function(){CU.skin=sk;[].forEach.call($('skins').children,function(x){x.setAttribute('aria-pressed',x===b)});saveCu()};
  $('skins').appendChild(b);
});

Object.keys(CF).forEach(function(id){
  var e=$(id), f=CF[id]; if(!e)return;
  if(e.type === 'color' || e.tagName === 'SELECT'){
    var padrao = f === 'legcol' ? '#1c1c30' : (e.type==='color'?'#ffffff':'');
    if(sel === 3) e.value = CU[f] || padrao;
    else e.value = CH[sel][f] || padrao;
  }
  e.oninput=e.onchange=function(){
    if(sel === 3){
      if(f==='hat'&&this.value==='tulipa'){CU.det='tulipa';CU.hat='';}
      else {CU[f] = this.value;if(f==='hat'&&CU.det==='tulipa')CU.det='';}
      if(f === 'hair'){ CU.img = this.value; cw.children[3].firstChild.style.background = this.value; }
    } else {
      CH[sel][f] = this.value;
    }
    saveCu();
    if(sel===3&&(f==='hat'||f==='det'))pick(3); // sincroniza Acessório/Detalhe após uma troca
  };
});

	
$('cstk').value=CU.mecha||(CU.streak?'uma':'');$('cstk').onchange=function(){CU.mecha=this.value;CU.streak=!!this.value;saveCu()};
cw.children[3].firstChild.style.background=CU.hair;
	try{accSel=localStorage.getItem('brs48cr_acc')||''}catch(e){}
pick(sel);refreshAcc();$('acc').onchange=function(){
  if(this.value==='torrada'){CU.det='torrada';accSel='';saveCu();}
  else {if(CU.det==='torrada'){CU.det='';saveCu();}accSel=this.value;}
  try{localStorage.setItem('brs48cr_acc',accSel)}catch(e){}
  pick(3); // Item Torrada é vestido pelo detalhe legado, sem alterar a chave da compra
};
$('acc').onfocus=function(){seen=ACC.filter(function(a){return best>=a[2]}).length;try{localStorage.setItem('brs48cr_seen',seen)}catch(e){}$('newb').hidden=true};
 try{nick=localStorage.getItem('brs48cr_nick')||''}catch(e){}
var nickIn = $('nick');
if(nickIn){
  nickIn.value = nick;
  if(!nick) nickIn.classList.add('chamativo');
  nickIn.oninput = function(){ if(typeof idolChipNome === "function") idolChipNome();
    nick = this.value.trim().slice(0, 12);
    this.classList.toggle('chamativo', !nick);
    this.classList.remove('aviso-erro'); // Limpa o estado de erro
    try{ localStorage.setItem('brs48cr_nick', nick); }catch(e){}
  };
}
	
var far,near,props,farW,nearW,propsW;




layout();window.addEventListener('resize',function(){if(state==='menu'){layout();reset()}else if(state==='play'&&window.matchMedia){cenaGirarTela()}});


var sfx={
  jump:function(){beep(380,.12);beep(560,.1,'square',.04,.06)},
  ufo:function(){
    [523,698,880,1175,1568,2093,1568,1175,1568,2093].forEach(function(f,i){beep(f,.09,'sine',.045,i*.055)});
    beep(110,.7,'triangle',.03);
  },
  photo:function(){beep(1200,.03,'square',.05); beep(800,.05,'sawtooth',.03,.04)},

 star: function() {
    if (OSHI === 'tsu') {
      // Tsu: Energético, espacial, caótico. (3 notas rápidas estilo "laser/arcade")
      beep(1046, .05, 'square', .05); 
      beep(1318, .05, 'square', .05, .03); 
      beep(1568, .08, 'square', .05, .06);
    } else if (OSHI === 'lirika') {
      beep(523, .1, 'triangle', .08); 
      beep(659, .1, 'triangle', .08, .08); 
      beep(784, .15, 'triangle', .08, .16);
    } else if (OSHI === 'pati') {
      beep(587, .1, 'sawtooth', .04); 
      beep(880, .15, 'square', .04, .06);
    } else {
      // O som padrão original (TsuLiPa genérico)
      beep(880, .07); 
      beep(1320, .1, 'square', .04, .06);
    }
  },
  card:function(){[660,880,1100,1480].forEach(function(f,i){beep(f,.1,'square',.05,i*.07)})},
  hit:function(){beep(160,.3,'sawtooth',.07);beep(90,.35,'sawtooth',.06,.1)},
  rank:function(){[523,659,784,1046,1319,1568,2093].forEach(function(f,i){beep(f,.1,'square',.05,i*.075);beep(f/2,.1,'triangle',.05,i*.075)})},
  over:function(){[659,622,587,523,392].forEach(function(f,i){beep(f,.22,'square',.05,i*.17);beep(f/2,.22,'triangle',.05,i*.17)})}
};
var TR={s0:mel,s1:[659,784,880,784,659,587,523,587,659,784,988,880,784,659,587,659],s2:[880,988,1047,988,880,784,880,1047,1175,1047,988,880,784,880,988,1175],s3:[1047,1319,1568,1319,1047,880,1047,1319,1568,1760,1568,1319,1175,1319,1568,2093],tense:[440,0,440,523,0,440,0,415,440,0,440,523,0,659,622,0],hard:[440,466,440,415,440,523,494,440,659,622,587,554,587,698,659,622],menu:men,alien:[1046,1174,1318,1567,1318,1174,1046,932,1046,1174,1318,1567,1864,1567,1318,1174],unit:[523, 659, 784, 1046, 659, 784, 1046, 1319, 784, 1046, 1319, 1568, 1046, 1319, 1568, 2093]},curT='';
TR.kawaii = [1046, 1318, 1568, 2093, 1568, 1318, 1046, 1318, 1568, 2093, 1568, 1318, 2093, 2637, 3136, 2637];

var muteB=document.getElementById('mute');
function twSomGeralAplicar(){
  if(window.TW_AUDIO){
    var a=window.TW_AUDIO.estado();muted=a.mudo;
    document.querySelectorAll('[data-tw-audio]').forEach(function(el){
      var papel=el.dataset.twAudio;
      if(papel==='som')el.checked=!a.mudo;
      else if(papel==='volume')el.value=a.volume;
      else el.textContent=a.volume+'%';
    });
  }
  muteB.textContent=muted?'🔇':'🔊';
  muteB.setAttribute('aria-pressed',String(muted));
  sync();
  if(typeof ovSomUI==='function')ovSomUI();
  if(muted){if(typeof hubMusicaParar==='function')hubMusicaParar();}
  else if(typeof hubTelaAberta==='function' && hubTelaAberta() && typeof hubMusicaTocar==='function')hubMusicaTocar();
}
if(window.TW_AUDIO)muted=window.TW_AUDIO.estado().mudo;
muteB.textContent=muted?'🔇':'🔊';muteB.setAttribute('aria-pressed',String(muted));
window.addEventListener('tw-audio',twSomGeralAplicar);
document.addEventListener('input',function(e){
  var papel=e.target.dataset && e.target.dataset.twAudio;
  if(!window.TW_AUDIO)return;
  if(papel==='som')window.TW_AUDIO.definir({mudo:!e.target.checked});
  else if(papel==='volume')window.TW_AUDIO.definir({volume:+e.target.value});
});
muteB.onclick=function(e){
  e.stopPropagation();
  if(window.TW_AUDIO)window.TW_AUDIO.definir({mudo:!muted});
  else{muted=!muted;twSomGeralAplicar();}
};

var P,obs,items,sp,score,fans,dist,frame=0,toast,toastT,rankI,shake,last,pw,shield,inv,held,sash,lastCard,lastS=0,dpw,pops=[],stars=0,lastUfo=0,finalExpr=0,nextX=0;
var cc = document.getElementById('cel').getContext('2d');

	















/* Faixas rasterizadas substituem gradientes idênticos reconstruídos em cada desenho.
   Os pequenos canvases são independentes do contexto de destino e compartilhados
   pelo jogo principal, Perfil, Hub, Gacha, Pet e prévias. */
var CHAR_DRAW_RAMP_CACHE=new Map(),CHAR_DRAW_STATIC_ASSETS=null;


var PET_DRAW_RAMP_CACHE=new Map();



var PALR=PAL.map(function(p){return p.map(hx)});
var pc = $('prev').getContext('2d'), pt = 0, twIndex2AvatarRaf = 0;


prevLoop();






var twIndex2BaseRaf = 0, twIndex2StageVisible = true, twIndex2AvatarVisible = true;
var twOverlayTopCache=null,twOverlayTopDirty=true;
(function twIndex2ObservarPalco(){
  var stage=document.getElementById('stage');if(!stage)return;
  function setVisible(v){
    v=!!v;if(v===twIndex2StageVisible)return;
    twIndex2StageVisible=v;
    if(v)twIndex2ResumeBaseFrames();else twIndex2PauseBaseFrames();
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(entries){
      var e=entries[0];setVisible(!!(e&&e.isIntersecting&&e.intersectionRatio>0));
    },{threshold:0}).observe(stage);
  }else{
    function check(){setVisible(twElementoVisivelNaJanela(stage));}
    window.addEventListener('scroll',check,{passive:true});
    window.addEventListener('resize',check);
    check();
  }
})();
(function twIndex2ObservarPreviaAvatar(){
 var canvas=document.getElementById('prev');if(!canvas)return;
 function setVisible(visible){
  visible=!!visible;
  if(visible===twIndex2AvatarVisible)return;
  twIndex2AvatarVisible=visible;
  if(visible&&state==='menu'&&!twIndex2BaseFramesPaused())twIndex2StartAvatarLoop();
  else if(twIndex2AvatarRaf){cancelAnimationFrame(twIndex2AvatarRaf);twIndex2AvatarRaf=0;}
 }
 if('IntersectionObserver' in window){
  new IntersectionObserver(function(entries){
   var e=entries[0];setVisible(!!(e&&e.isIntersecting&&e.intersectionRatio>0));
  },{threshold:0}).observe(canvas);
 }else{
  function check(){setVisible(twElementoVisivelNaJanela(canvas));}
  window.addEventListener('scroll',check,{passive:true});
  window.addEventListener('resize',check);check();
 }
})();

// Carregamento e compatibilidade de cache antigo de ranks
try {
  local = JSON.parse(localStorage.getItem('brs48cr_lb') || '[]');
  if(!Array.isArray(local)) local=[];
  local.forEach(function(r){if(typeof r.rankId==='undefined'){var idx=RANKS.findIndex(function(x){return x[1]===r.rank});r.rankId=idx>=0?idx:rankOf(r.score||0);}});
} catch(e) { local=[]; }
try {
  var savedLw = JSON.parse(localStorage.getItem('brs48cr_lw') || 'null');
  if(savedLw && savedLw.w === wk() && Array.isArray(savedLw.rows)){
    lw = savedLw;
    lw.rows.forEach(function(r){if(typeof r.rankId==='undefined'){var idx=RANKS.findIndex(function(x){return x[1]===r.rank});r.rankId=idx>=0?idx:rankOf(r.score||0);}});
  }
} catch(e) {}

reset();
state='menu';
twIndex2StartBaseLoop(true);


var menuTitleEl = document.getElementById('menu-title');
var tulipaLinkEl = document.getElementById('tulipa-link');

if(menuTitleEl) {
  menuTitleEl.onclick = function(e){
    // Se o usuário clicou especificamente na tulipa, deixa o link do YouTube agir livremente
    if(e.target && e.target.id === 'tulipa-link') {
      return; // Não interfere no link do vídeo
    }
    
    // Caso contrário, continua contando os cliques para abrir o modo teste oculto
    e.preventDefault();
    if(++titleClicks >= 10 && typeof contaAdmin === 'function' && contaAdmin()) {   // V2.1.3: só a moderação
      var tstwEl = $('tstw');
      if(tstwEl) tstwEl.hidden = false;
      document.body.classList.add('modo-teste');   // contorno rosa: modo teste ativo
    }
  };
}

// Teclado e toque são fontes independentes; um comando físico novo só dispara quando não há outro pressionado.
var crPointerPulo=null,crTeclasPulo=new Set();
function crPuloLivre(){return crPointerPulo===null&&!crTeclasPulo.size;}
function crPuloLimpar(){
  crPointerPulo=null;if(crTeclasPulo)crTeclasPulo.clear();held=false;
  if(typeof crPuloGuardado!=='undefined')crPuloGuardado=0;
  if(typeof crPuloSegura!=='undefined')crPuloSegura=0;
}
function crPuloTecla(e){
  if(e.code!=='Space'&&e.code!=='ArrowUp')return;
  var alvo=e.target||document.activeElement;
  if(alvo&&(alvo.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(alvo.tagName)))return;
  if(state!=='play'||paused||e.defaultPrevented)return;
  e.preventDefault();
  if(e.repeat||crTeclasPulo.has(e.code))return;
  var livre=crPuloLivre();crTeclasPulo.add(e.code);
  if(livre&&typeof jump==='function')jump();
}
function crPuloPointer(e){
  if(crPointerPulo!==null||state!=='play'||paused||e.isPrimary===false||(e.button!=null&&e.button!==0))return;
  var livre=crPuloLivre();crPointerPulo=e.pointerId;
  if(livre&&typeof jump==='function')jump();
}
function crPuloSoltarTecla(e){if(crTeclasPulo.delete(e.code)&&crPuloLivre())held=false;}
function crPuloSoltarPointer(e){if(e.pointerId===crPointerPulo){crPointerPulo=null;if(crPuloLivre())held=false;}}
document.addEventListener('keydown',crPuloTecla);
document.getElementById('stage').addEventListener('pointerdown',function(e){
  if(e.target.closest('button')||e.target.closest('.ov'))return;
  crPuloPointer(e);
});
document.getElementById('play').onclick=start;
document.getElementById('again').onclick=start;
$('pause').onclick=function(e){e.stopPropagation();setPause(!paused)};
$('resume').onclick=function(){setPause(false)};
document.addEventListener('keydown', function(e) {
  if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT')) return;
  if (!$('shr').hidden && e.code === 'Escape') { $('shr').hidden = true; return; }
  if (e.code === 'KeyP' || e.code === 'Escape') setPause(!paused);
});
document.addEventListener('visibilitychange',function(){
  if(document.hidden){setPause(true);twIndex2PauseBaseFrames();}
  else twIndex2ResumeBaseFrames();
});
window.addEventListener('pagehide',twIndex2PauseBaseFrames);
window.addEventListener('pageshow',twIndex2ResumeBaseFrames);
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.stage'))e.preventDefault()});
$('jb').addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();crPuloPointer(e)});
var twIdCarregamento=null, twIdiomaEscolhaToken=0;
function twIntegrarDicionariosId(){
  var dados=window.TW_ID_PREVIEW_DATA&&window.TW_ID_PREVIEW_DATA.central;
  if(!dados||!window.TW_DICT||!window.TW_DICT.id)return false;
  var destino=window.TW_DICT.id;
  Object.keys(dados.tables).forEach(function(nome){Object.keys(dados.tables[nome]).forEach(function(chave){destino[chave]=dados.tables[nome][chave];});});
  Object.keys(dados.rows).forEach(function(nome){
    var linhas=window.TW_I18N.rows[nome];
    if(linhas)linhas.forEach(function(linha){if(linha.length>5&&linha[5])destino[linha[0]]=linha[5];});
  });
  return true;
}
if(window.TW_ID_PREVIEW_DATA){
  twIntegrarDicionariosId();
  // Os itens do Center foram desenhados antes da mesclagem do catálogo ID.
  // Atualiza opções dinâmicas como "Estrela" sem exigir um segundo clique.
  refreshAcc();
}
function twCarregarIdiomaId(){
  if(window.TW_ID_PREVIEW_DATA)return Promise.resolve();
  if(twIdCarregamento)return twIdCarregamento;
  twIdCarregamento=new Promise(function(resolve,reject){
    var script=document.createElement('script');
    script.src='./translations/id/preview-data.js?v=8';
    script.onload=function(){twIntegrarDicionariosId()?resolve():reject(new Error('Catálogo ID indisponível'));};
    script.onerror=function(){reject(new Error('Falha ao carregar idioma ID'));};
    document.head.appendChild(script);
  }).catch(function(e){twIdCarregamento=null;throw e;});
  return twIdCarregamento;
}
function twSelecionarIdioma(novo){
  var token=++twIdiomaEscolhaToken;
  function aplicar(){
    // Se a pessoa escolheu outro idioma enquanto o ID carregava, não reverte a escolha.
    if(token!==twIdiomaEscolhaToken)return;
    LANG=novo;
    // na página de idioma (/en…), o idioma do próprio endereço não vira preferência gravada; outro escolhido no menu, sim
    try{var twIdUrl=document.documentElement&&document.documentElement.getAttribute('data-idioma-url');if(twIdUrl!==LANG)localStorage.setItem('brs48cr_lang',LANG)}catch(e){}
    if(LANG==='ja'&&typeof twFontesJa==='function')twFontesJa();
    if(typeof twA11yIdioma==='function')twA11yIdioma();
    // A home tem botões próprios: ambos só podem ser redesenhados com LANG definitivo.
    if(typeof hubMontar==='function')hubMontar();
    applyLang();
    // O painel de login é HTML gerado dinamicamente (inclui link de privacidade).
    if(typeof contaUI==='function')contaUI();
    setBest();
    refreshAcc();
    if(!$('lbmw').hidden)showLb($('lbm'));
    if(!$('over').hidden)showLb($('lbo'));
  }
  // EN/ES/TH/JA chegam em arquivos próprios (tw-i18n-base.js): baixa o idioma e só então troca.
  if(window.TW_I18N_PRONTO&&!window.TW_I18N_PRONTO(novo)){
    var btn=document.querySelector('.lang button[data-l="'+novo+'"]');if(btn)btn.disabled=true;
    window.TW_I18N_BAIXAR(novo).then(function(){if(btn)btn.disabled=false;aplicar();}).catch(function(e){if(btn)btn.disabled=false;console.warn(e);});
    return;
  }
  if(novo==='id'&&!window.TW_ID_PREVIEW_DATA){
    var idBtn=document.querySelector('.lang button[data-l="id"]');
    if(idBtn)idBtn.disabled=true;
    twCarregarIdiomaId().then(function(){
      if(idBtn)idBtn.disabled=false;
      aplicar();
    }).catch(function(e){
      if(idBtn)idBtn.disabled=false;
      console.warn(e);
    });
    return;
  }
  aplicar();
}
[].forEach.call(document.querySelectorAll('.lang button'),function(b){
  b.onclick=function(){twSelecionarIdioma(b.dataset.l);};
});


// --- SISTEMA DE PHOTOCARD POLAROID ---

$('cam').onclick = function(e){
  e.stopPropagation();
  if(state !== 'play') return;
  if(sfx.photo) sfx.photo();
  
  var fl = document.createElement('div');
  fl.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:9999;pointer-events:none;transition:opacity 0.4s ease-out;opacity:1';
  document.body.appendChild(fl);
  fl.getBoundingClientRect();
  fl.style.opacity = '0'; 
  setTimeout(function(){ fl.remove(); }, 400);

  setPause(true); 
  var u = safeCall(makeCard);
  $('shimg').src = u;
  $('shdl').href = u;
  $('shdl').download = 'tsulipa-photocard.png';
  $('shr').hidden = false;
  petPhoneMomentoDisponivel(typeof u === 'string' && u.startsWith('data:image/png;base64,') ? 'center' : '');
  petPhShow(true, 'run');   // Foto 2.0 também na corrida
};

// --- SISTEMA DE RENDERIZAÇÃO DO AVATAR EM PNG TRANSPARENTE (ALTA QUALIDADE 1000x1000) ---
$('dlAvatar').onclick = function(e) {
  e.preventDefault();
  if(sfx.photo) sfx.photo(); // Toca o som do flash da câmera!
  
  // Cria um canvas virtual de altíssima resolução (1000x1000)
  var cRender = document.createElement('canvas');
  cRender.width = 1000; 
  cRender.height = 1000;
  var xRender = cRender.getContext('2d');
  
  var og = g; 
  try {
  g = xRender; // Redireciona os desenhos para o canvas virtual
  
  g.save();
  var sc = 18.75; // Escala proporcional para 1000x1000
  
  // Posicionamento matemático (Centralizado no X=500, com pés tocando o fundo Y=1000)
  var drawX = 500 - (15 * sc); 
  var drawY = 1000 - (44 * sc); 
  
  g.translate(drawX, drawY);
  g.scale(sc, sc);
  
  // Sorteia a expressão de forma equilibrada para não esconder sempre os olhos!
  // Opções: 0 (Olhar normal mostrando a cor dos olhos), 1 (Sério/Focado), 2 (Sorrindo)
  var expressoesPossiveis = [0, 0, 1, 2]; // Dá mais peso ao '0' para destacar a cor dos olhos
  var expressaoSorteada = expressoesPossiveis[Math.floor(Math.random() * expressoesPossiveis.length)];
  
  // Desenha o personagem parado (run=0) com a expressão aleatória
  drawChar(CH[sel], 0, 0, 0, expressaoSorteada);
  g.restore();
  
  
  } finally { g = og; }
  
  // Força o download do PNG cristalino com fundo transparente e marca d'água
  var link = document.createElement('a');
  link.href = cRender.toDataURL('image/png');
  var nomeChar = CH[sel].n.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'avatar';
  link.download = 'tsulipa-render-hq-' + nomeChar + '.png';
  link.click();
};

$('shbtn').onclick=function(){quartetoFoto();var u=safeCall(makeShare);$('shdl').download='tsulipa-center-run.png';$('shimg').src=u;$('shdl').href=u;$('shr').hidden=false;petPhoneMomentoDisponivel(typeof u === 'string' && u.startsWith('data:image/png;base64,') ? 'center' : '');petPhShow(true,'share')};$('shx').onclick=function(){$('shr').hidden=true;petPhoneMomentoDisponivel('')};
$('shPhone').onclick=function(){
  if(!petPhoneMomentoFonte || petPhoneMomentoFonteDono !== petPhoneFotoChave() || !petPhoneMomentoGuardar(petPhoneMomentoFonte,$('shimg').src)){
    $('shPhone').textContent = petPhoneMomentoTexto(2); return;
  }
  $('shPhone').textContent = petPhoneMomentoTexto(1);$('shPhone').disabled=true;
};
document.addEventListener('keyup',crPuloSoltarTecla);
['pointerup','pointercancel'].forEach(function(ev){window.addEventListener(ev,crPuloSoltarPointer);});
window.addEventListener('blur',crPuloLimpar);
window.addEventListener('pagehide',crPuloLimpar);
document.addEventListener('visibilitychange',function(){if(document.hidden)crPuloLimpar();});
(function(){var done=false;function un(){if(done)return;done=true;ac();sync()}['pointerdown','keydown','touchend'].forEach(function(ev){document.addEventListener(ev,un,true)})})();
$('tomenu').onclick=function(){
  clearTimeout(overTimer);
  $('over').hidden=true;
  $('menu').hidden=false;
  $('pause').style.display='none';
  $('cam').style.display='none';
  $('jb').style.display='none';
  state='menu';crPuloLimpar();
  document.body.classList.remove('jogando');
  sync();
};
$('seelb').onclick=function(){var w=$('lbmw');w.hidden=!w.hidden;if(!w.hidden)showLb($('lbm'))};

document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.tabs button');
  if(!b)return;
  tab=b.dataset.t;
  if(!$('lbmw').hidden) showLb($('lbm'));
  if(!$('over').hidden) showLb($('lbo'));
});
 try{OSHI=localStorage.getItem('brs48cr_oshi')||''}catch(e){}
applyOshi(OSHI);
[].forEach.call(document.querySelectorAll('.oshi-sel button'), function(b){
  b.onclick = function(){ applyOshi(b.dataset.oshi); };
});

// --- DETALHE VISUAL DE KAOMOJI DINÂMICO ---
var visualKaoEl = document.getElementById('kaomoji-visual'), visualKaoTimer = 0;
if(visualKaoEl&&window.TWMotionLifecycle){
  TWMotionLifecycle.watchLoop(visualKaoEl,null,visualKaoIniciar,visualKaoParar);
}else if(visualKaoEl&&!document.hidden){
  // Fallback para uma falha de carregamento do controlador compartilhado.
  visualKaoIniciar();
  document.addEventListener('visibilitychange',function(){if(document.hidden)visualKaoParar();else visualKaoIniciar();});
}
	
// ================================================================
// --- MINI JOGO DE PETS: CAMARIM (V1 · etapa 1) ---
// Entrada pela patinha, adoção do primeiro pet, camarim com o
// personagem ativo, 4 necessidades em tempo real e carinho.
// Salvo em localStorage na chave brs48cr_pet.
// ================================================================

var PET_DICT = window.TW_I18N.tables.PET_DICT;;
Object.keys(PET_DICT).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT[l]).forEach(function(k){ DICT[l][k] = PET_DICT[l][k]; }); });

var petCv = $('petc'), petCtx = petCv.getContext('2d');

// ---------- Dados ----------



// ---------- Interface (HTML) ----------

// (Telas, coleção e adoção: ver o módulo BACKSTAGE⭐PET! V2 mais abaixo)

// ---------- Canvas do camarim ----------




// ---------- Carinho (tocar no pet) ----------
var petArrumoPointer=null;
petCv.addEventListener('pointerdown', function(e){
  if(petArrumoPointer!==null || e.isPrimary===false)return;
  var p = petAtivo(); if(!p) return;
  var r = petCv.getBoundingClientRect();
  var lx = (e.clientX - r.left) * 360 / r.width, ly = (e.clientY - r.top) * 220 / r.height;
  if(petArrumoAbaixo(lx, ly)){ petArrumoPointer=e.pointerId; try{ petCv.setPointerCapture(e.pointerId); }catch(err){} e.preventDefault(); return; }   // Arrumar o quarto
  if(petGameTap(lx, ly) || petRoomTap(lx, ly) || petLifeTap(lx, ly)) return;   // minijogo, tema e objetos do camarim
  if(lx > 70 && lx < 158 && ly > PET_FLOOR - 112 && ly < PET_FLOOR + 4){ petCharTap(); return; }   // tocou no personagem
  var cy = PET_FLOOR - 12 * PET_SC;
  if(Math.abs(lx - PET_X) > 40 || Math.abs(ly - cy) > 42) return;
  var now = Date.now();
  if(now - petLastPat < 600) return;    // evita spam de toques
  petLastPat = now;
  if(p.dorme){ petFx.push({ x:PET_X, y:cy - 30, t:0, s:'💤' }); petVoice(p); return; }
  petTick();
  p.humor = petClamp(p.humor + 4);
  petHop = 20; petSmile = 70; petLove = 50;
  petCuidadoReagir('carinho');
  petVontadeAtender('carinho');
  petVoice(p);   // Chu "nya~", Koali "kyu~", Pucchi "hmph!", Meu Pet "pi-pi!"
  petSave(true); petUI();
});

petCv.addEventListener('pointermove', function(e){
  if(!petArrastando || e.pointerId!==petArrumoPointer) return;
  var r = petCv.getBoundingClientRect();
  petArrumoMover((e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 220 / r.height);
  e.preventDefault();
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(t){ petCv.addEventListener(t, function(e){ if(e.pointerId!==petArrumoPointer)return;petArrumoPointer=null;return petArrumoSoltar(e); }); });

// ---------- Abrir / fechar ----------

$('petBtn').onclick = function(e){ e.preventDefault(); ac(); petSalaCarregar().then(function(){ petOpenUI(); }).catch(function(){}); };   // a sala do pet baixa no primeiro toque
$('petX').onclick = function(){ return petClose.apply(this, arguments); };
$('petWindowClose').onclick = function(){ $('petX').click(); };
$('petGo').onclick = function(){ return petAdopt.apply(this, arguments); };
document.addEventListener('keydown', function(e){ if(petOpen && $('shr').hidden && e.code === 'Escape'){ if(petPhoneOpen) petPhoneVoltar(); else petClose(); } });
$('petPhone').addEventListener('click', function(e){
  var b = e.target.closest('button[data-phone]'); if(!b || b.disabled) return;
  var k = b.dataset.phone;
  if(k === 'fechar') petPhoneFechar();
  else if(k === 'voltar') petPhoneVoltar();
  else if(k === 'fotos-aba') petPhoneFotosAbaAbrir(b.dataset.aba);
  else if(k === 'momento-abrir') petPhoneMomentoAbrir(b.dataset.momento);
  else if(k === 'desejo-ir' && window.TW_HUMOR) window.TW_HUMOR.rotaDesejo(b);
  else if(k === 'momento-quadro') petPhoneMomentoQuadro(b);
  else if(k === 'momento-voltar') petPhoneMomentoVoltar();
  else if(k === 'jornal-foto') petPhoneJornalAbrir(Number(b.dataset.foto));
  else if(k === 'jornal-voltar') petPhoneJornalVoltar();
  else if(k === 'jornal-atualizar') petPhoneJornalAtualizar();
  else if(k === 'tirar-selfie') petPhoneFotoTirar();
  else if(k === 'repetir-selfie') petPhoneFotoRepetir();
  else if(k === 'guardar-selfie') petPhoneFotoGuardar();
  else if(k === 'chat-abrir') petPhoneChatAbrir(b.dataset.conversa);
  else if(k === 'chat-responder') petPhoneChatResponder(Number(b.dataset.resposta));
  else if(k === 'carta-abrir') petCartaAbrir(b.dataset.carta);
  else if(k === 'abrir-album' || k === 'abrir-perfil') petPhoneExterno(k === 'abrir-album' ? 'album' : 'perfil');
  else if(['agenda','chat','fotos','cartas','humor'].indexOf(k) >= 0) petPhoneTelaAbrir(k);
});
document.addEventListener('visibilitychange',function(){if(document.hidden){petAlertParar();petAnimParar();if(petData){petTick();petSave();}}else{petAlertLigar();if(petOpen)petAnimLigar();}});
window.addEventListener('pagehide',function(){petAlertParar();if(petData){petTick();petSave();}});
window.addEventListener('pageshow',petAlertLigar);
petLoad();
petAlertLigar();
// --- FIM DO MINI JOGO DE PETS ---
// ================================================================
// --- MINI JOGO DE PETS: AÇÕES (V1 · etapa 2) ---
// Comer, banho, dormir/acordar, brincar e presente diário.
// Gasta estrelas do mesmo saldo da corrida (starT / brs48cr_st).
// ================================================================

var PET_DICT2 = window.TW_I18N.tables.PET_DICT2;;
Object.keys(PET_DICT2).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT2[l]).forEach(function(k){ DICT[l][k] = PET_DICT2[l][k]; }); });

// ---------- Utilidades ----------

// ---------- Presente diário (um item, nunca estrelas) ----------

// ---------- Ações ----------



// ---------- Botões de ação e menu de itens ----------


$('petActs').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b || b.disabled) return;
  var a = b.dataset.a;
  if(a === 'comer' || a === 'banho' || a === 'decorar' || a === 'visual' || a === 'brincar'){ petMenuK = petMenuK === a ? '' : a; petActUI(); beep(880, .05, 'triangle', .04); }
  else if(a === 'dormir') petToggleSleep();
  else if(a === 'cantar') petSing();
  else if(a === 'falar') petTalk();
  else if(a === 'truque') petTruque(false);
});
$('petLifeNav').addEventListener('click', function(e){
  var b = e.target.closest('button[data-life]');
  if(b) petLifeAbrir(b.dataset.life);
});
$('petLifePoses').addEventListener('click', function(e){
  var b = e.target.closest('button[data-pose]');
  if(b) petLifePoseEscolher(b.dataset.pose);
});
$('petLifeEstante').addEventListener('click', function(e){
  var b = e.target.closest('button[data-life]');
  if(b) petLifeAbrir(b.dataset.life);
});
$('petMenu').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b || b.disabled) return;
  if(petMenuK === 'decorar'){ petDecorClick(b.dataset.k); return; }
  if(petMenuK === 'visual'){ petDressClick(b.dataset.k); return; }
  if(petMenuK === 'brincar'){ petPlayClick(b.dataset.k); return; }
  petUseItem(petMenuK === 'comer' ? PET_FOOD : PET_BATH, b.dataset.k);
});

// ---------- Desenho das comidas e itens (procedural, cores pastel) ----------

// ---------- Animações no camarim (chamada dentro do petDrawRoom) ----------
// --- FIM DAS AÇÕES DO PET ---
// ================================================================
// --- MINI JOGO DE PETS: CÂMERA DO CAMARIM (V1 · etapa 3) ---
// Polaroid do personagem ativo com o pet, no humor do momento.
// Mesmo esquema do makeCard: canvas → toDataURL → tela #shr.
// ================================================================

var PET_DICT3 = window.TW_I18N.tables.PET_DICT3;;
Object.keys(PET_DICT3).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT3[l]).forEach(function(k){ DICT[l][k] = PET_DICT3[l][k]; }); });


$('petCam').onclick = function(e){
  e.stopPropagation();
  var p = petAtivo(); if(!p) return;
  if(sfx.photo) sfx.photo();
  var fl = document.createElement('div');
  fl.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:9999;pointer-events:none;transition:opacity 0.4s ease-out;opacity:1';
  document.body.appendChild(fl);
  fl.getBoundingClientRect();
  fl.style.opacity = '0';
  setTimeout(function(){ fl.remove(); }, 400);
  var u = petMakePhoto(); if(!u) return;
  $('shimg').src = u;
  $('shdl').href = u;
  $('shdl').download = 'tsulipa-camarim-' + ((p.nome || 'pet').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'pet') + '.png';
  $('shr').hidden = false;
  petPhoneMomentoDisponivel(typeof u === 'string' && u.startsWith('data:image/png;base64,') ? 'pet' : '');
  petPhShow(true);   // molduras e poses (Foto 2.0)
};
// --- FIM DA CÂMERA DO CAMARIM ---
// --- PAINEL DE TESTE DO PET (só aparece com o modo teste aberto: 10 cliques no título) ---
$('petDev').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b || !petData) return;
  var p = petAtivo(), d = b.dataset.d;
  if(d === 'st'){ starT += 100; try{ localStorage.setItem('brs48cr_st', starT); }catch(x){} setBest(); petSay('+100 ★'); }
  else if(d === 'h6'){   // simula 6 horas fora: o pet e as recargas "envelhecem"
    var dt = 6 * 36e5; p.t -= dt;
    if(petData.rec) Object.keys(petData.rec).forEach(function(k){ petData.rec[k] -= dt; });
    petTick(); petSay('⏩ +6h');
  }
  else if(d === 'gift'){ petData.dia = ''; petDaily(); }
  else if(d === 'meu'){ petDevUnlock = true; petSay('🔓 Meu Pet liberado (teste)'); }   // não mexe no recorde de verdade
  else if(d === 'reset'){
    try{ localStorage.removeItem(PET_KEY); }catch(x){}
    petData = null; petAnim = null; petMenuK = ''; petMsg = null;
    $('petDev').hidden = true; petShow(); return;
  }
  petSave(true); petUI();
});
// --- FIM DO PAINEL DE TESTE DO PET ---

// ================================================================
// --- BACKSTAGE⭐PET! V2: COLEÇÃO, MEU PET, EXPRESSÕES E DECORAÇÃO ---
// ================================================================

var PET_DICT5 = window.TW_I18N.tables.PET_DICT5;;
Object.keys(PET_DICT5).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT5[l]).forEach(function(k){ DICT[l][k] = PET_DICT5[l][k]; }); });
Object.keys(PET_DECOR_IMG).forEach(function(k){
  var im = new Image();
  im.onload = function(){ petBg = null; };   // redesenha o fundo quando a imagem carrega
  im.src = PET_DECOR_IMG[k];
  petDecorImgs[k] = im;
});

var PET_DICT4 = window.TW_I18N.tables.PET_DICT4;;
Object.keys(PET_DICT4).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT4[l]).forEach(function(k){ DICT[l][k] = PET_DICT4[l][k]; }); });

// ---------- Ajudantes ----------

// ---------- Telas: backstage, coleção e criador ----------


$('petPick').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return;
  var k = b.dataset.k, own = !!(petData && petData.pets[k]);
  beep(880, .06, 'triangle', .05);
  if(k === 'meu' && !own){
    if(!petMeuLiberado()){ petEsc = ''; petMarkPick(); petPickMsg('🔒 ' + tr('O Meu Pet é liberado quando você alcançar o Center (5000 pontos) na corrida!')); return; }
    petMkOpen(); return;
  }
  if(own){ petSwitch(k); return; }
  petEsc = k; $('petPickMsg').hidden = true; petMarkPick();
  if(petData && starT < PET_PRICE) petPickMsg(tr('Estrelas insuficientes') + ' (★ ' + starT + ' / ' + PET_PRICE + ')');
});



$('petColBtn').onclick = function(){ beep(880, .05, 'triangle', .04); petMenuK = ''; petView = 'col'; petShow(); };
$('petBack').onclick = function(){ petView = 'room'; petShow(); };
$('petMkEdit').onclick = function(){ petMkOpen(); };


// ---------- Criador do Meu Pet ----------



$('petMkOpts').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b || !petMk) return;
  var f = b.dataset.f, v = b.dataset.v;
  petMk[f] = f === 'bochecha' ? v === '1' : v;
  beep(988, .04, 'triangle', .04);
  petMakeUI();
});
$('petMkSave').onclick = function(){
  var cur = petData && petData.pets.meu;
  if(!petMk || (!cur && !petMeuLiberado())) return;
  var nm = ($('petMkName').value || '').trim().slice(0, 12) || tr('Meu Pet'), now = Date.now(), first = !petData;
  if(first){ petData = { v:1, ativo:'meu', donos:[], pets:{} }; petNormalize(); }
  else if(petData.ativo !== 'meu') petTick();
  var p = petData.pets.meu;
  if(!p){ p = petData.pets.meu = { fome:80, energia:80, humor:90, higiene:85, t:now, nasc:now }; petData.donos.push('meu'); }
  p.nome = nm; p.cfg = JSON.parse(JSON.stringify(petMk));
  if(petData.ativo !== 'meu'){ petData.ativo = 'meu'; p.t = now; }
  petSave(true);
  if(sfx.card) sfx.card();
  petView = 'room'; petShow();
  petFx.push({ x:PET_X, y:PET_FLOOR - 70, t:0, s:'✨' });
};
$('petMkCancel').onclick = function(){ petView = petData ? 'col' : 'col'; petShow(); };

// ---------- Rostos: expressões dos pets ----------

// ---------- Meu Pet: desenho por partes ----------

// ---------- Reações do personagem ----------

// ---------- Decoração: mural de pôsteres e quadros ----------
// --- FIM DO BACKSTAGE⭐PET! V2 ---
// ================================================================
// --- BACKSTAGE⭐PET! V2 · PACOTE A: SONS DO CAMARIM ---
// Faixa lofi chiptune do camarim, caixinha de música quando o pet dorme,
// vozinha de cada pet, voz do personagem e a ação 🎤 Cantar.
// Tudo usa o mesmo beep()/ac() do jogo e respeita o botão de som (muted).
// ================================================================



var PET_DICT6 = window.TW_I18N.tables.PET_DICT6;;
Object.keys(PET_DICT6).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT6[l]).forEach(function(k){ DICT[l][k] = PET_DICT6[l][k]; }); });


// ---------- Música do camarim (chamada pelo sync() e pelo music()) ----------

// ---------- Vozinha de cada pet ----------

// ---------- Voz do personagem ao ser tocado (combina com o jeito de cada uma) ----------

// ---------- 🎤 Cantar ----------
// --- FIM DOS SONS DO CAMARIM ---
// ================================================================
// --- BACKSTAGE⭐PET! V2 · PACOTE B: 💬 CONVERSAR ---
// Falas originais por personalidade, conforme o humor, a hora do dia
// (horário de Brasília) e o nome de Idol. "Blablablá" chiptune na voz do pet.
// +5 de humor no máximo uma vez por hora (fica em rec.falar, dentro do brs48cr_pet).
// ================================================================

PET_MK.pers = [['eletrico', '⚡', 'Elétrico'], ['sono', '💤', 'Dorminhoco'], ['marrento', '😤', 'Marrento']];
PET_MK_DEF.pers = 'eletrico';


var PET_DICT7 = window.TW_I18N.tables.PET_DICT7;;
Object.keys(PET_DICT7).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT7[l]).forEach(function(k){ DICT[l][k] = PET_DICT7[l][k]; }); });


// Traduções das falas (chave = fala em português)
var PET_FALAS_TR = window.TW_I18N.tables.PET_FALAS_TR;;
Object.keys(PET_FALAS_TR).forEach(function(l){ if(DICT[l]) Object.keys(PET_FALAS_TR[l]).forEach(function(k){ DICT[l][k] = PET_FALAS_TR[l][k]; }); });




// --- FIM DO 💬 CONVERSAR ---
// ================================================================
// --- BACKSTAGE⭐PET! V2.1 ---
// 1. Minijogos dentro do ⭐ Brincar (Ritmo e Pular corda), teto de ★50 por dia
// 2. Temas de camarim pela data (Halloween): item especial que liga o tema, só exibir, nada vai para o save
// 3. Evolução por estágios com os nomes dos ranks + acessórios exclusivos por estágio
// 4. Foto 2.0: molduras e poses
// 5. Bônus na corrida: o pet ativo é quem voa e entrega presentes
// Tudo novo fica DENTRO do brs48cr_pet (mini, xp, roupas) — nenhuma chave de save nova.
// ================================================================

var PET_DICT8 = window.TW_I18N.tables.PET_DICT8;;
Object.keys(PET_DICT8).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT8[l]).forEach(function(k){ DICT[l][k] = PET_DICT8[l][k]; }); });
[['en', 'Pet Gift!'], ['es', '¡Regalo de la Mascota!'], ['th', 'ของขวัญจากสัตว์เลี้ยง!'], ['ja', 'ペットからのプレゼント！']].forEach(function(t){ if(DICT[t[0]]) DICT[t[0]]['Presente do Pet!'] = t[1]; });


// ================================================================
// 3. EVOLUÇÃO POR ESTÁGIOS (vem primeiro porque os outros blocos dão pontos de cuidado)
// ================================================================
// Acessórios exclusivos: não se compram, chegam com a promoção (5º campo = estágio que libera)
PET_WARDROBE.push(['fita', '🎌', 'Faixa de treino', 0, 1], ['mic', '🎧', 'Headset', 0, 2], ['tiara', '✨', 'Tiara de estrelas', 0, 3], ['faixa', '🏅', 'Faixa de Center', 0, 4], ['aureola', '😇', 'Auréola', 0, 5]);


// ================================================================
// 1. MINIJOGOS DENTRO DO ⭐ BRINCAR
// ================================================================

// Sorvete de morango: comida especial que só aparece quando ganha (recorde nos minijogos)
PET_FOOD.push(['sorvete', 'Sorvete de morango', 0, 0, 40, 25, 5]);







document.addEventListener('keydown', function(e){
  if(!petOpen || !petGame || e.repeat) return;
  var c = e.code;
  if(petGame.fim){ if(c === 'Space' || c === 'Enter'){ petGameTap(0, 0); e.preventDefault(); } return; }
  if(petGame.k === 'ritmo'){
    var l = { ArrowLeft:0, KeyA:0, ArrowDown:1, ArrowUp:1, KeyS:1, KeyW:1, ArrowRight:2, KeyD:2 }[c];
    if(l !== undefined){ petHitLane(l); e.preventDefault(); }
  } else if(c === 'Space' || c === 'ArrowUp' || c === 'KeyW'){ petJump(); e.preventDefault(); }
});
document.addEventListener('visibilitychange', function(){ if(document.hidden && petGame && !petGame.fim) petGameEnd(); });

// ================================================================
// 2. TEMAS DE CAMARIM PELA DATA (horário de Brasília)
// Um item especial aparece no camarim; tocar nele liga/desliga o tema.
// Só exibir: não compra, não guarda (recarregou, volta ao normal).
// ================================================================
var PET_ABOBORA = { x:180, y:PET_FLOOR + 2 };

// ---------- Ganchos do camarim (chamados pelo petDrawRoom e pela foto) ----------

// ---------- 🎄 Tema de Natal (01/12 a 26/12) ----------
PET_TEMAS.push(['natal', '12-01', '12-26']);
[['en', 'Christmas theme!'], ['es', '¡Tema de Navidad!'], ['th', 'ธีมคริสต์มาส!'], ['ja', 'クリスマステーマ！']].forEach(function(t){ if(DICT[t[0]]) DICT[t[0]]['Tema de Natal!'] = t[1]; });

// ================================================================
// 4. FOTO 2.0: MOLDURAS, POSES E EXPRESSÕES (camarim e corrida)
// ================================================================

var PET_DICT10 = window.TW_I18N.tables.PET_DICT10;;
Object.keys(PET_DICT10).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT10[l]).forEach(function(k){ DICT[l][k] = PET_DICT10[l][k]; }); });
var PET_DICT11 = window.TW_I18N.tables.PET_DICT11;   // V3.1: Meu Camarim⭐Life!, chat do TsuPhone e TsuBuddy
Object.keys(PET_DICT11).forEach(function(l){ if(DICT[l]) Object.keys(PET_DICT11[l]).forEach(function(k){ DICT[l][k] = PET_DICT11[l][k]; }); });




// Escolha de moldura, pose e expressão na tela da foto (camarim e 📸 da corrida)
var petPhBox = document.createElement('div');
petPhBox.className = 'petph'; petPhBox.id = 'petPhOpts'; petPhBox.hidden = true;
(function(){ var pn = $('shr').querySelector('.panel'); if(pn) pn.insertBefore(petPhBox, pn.querySelector('.btns')); })();
petPhBox.addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return;
  var f = b.dataset.f, v = b.dataset.v;
  if(f === 'frame') petPhFrame = v; else if(f === 'pose') petPhPose = v; else petPhExpr = v;
  beep(988, .04, 'triangle', .04);
  var u = petPhMode === 'run' ? safeCall(makeCard) : petPhMode === 'share' ? safeCall(makeShare) : petMakePhoto();
  if(u){ $('shimg').src = u; $('shdl').href = u; }
  petPhUI();
});
// Some sozinha quando a tela da foto fecha (✕, Esc ou qualquer outro caminho)
if(window.MutationObserver) new MutationObserver(function(){ if($('shr').hidden){ petPhShow(false);petPhoneMomentoDisponivel(''); } }).observe($('shr'), { attributes:true, attributeFilter:['hidden'] });
window.addEventListener('pagehide',petPhoneMomentosLimpar);

// ---------- O pet nas fotos e no palco da corrida ----------

// ================================================================
// 5. BÔNUS NA CORRIDA: quem voa e entrega presentes é o seu pet ativo
// ================================================================
// --- FIM DO BACKSTAGE⭐PET! V2.1 ---
// ================================================================
// --- CENTER⭐RUN!: O CENÁRIO GANHA VIDA (V2.2) ---
// Nuvens lentas sombreadas pela paleta do momento, bando de pássaros em silhueta,
// grilo "cri cri" nas fases de noite e multidão de fãs que cresce com a pontuação.
// Tudo é desenhado a partir de dist/frame (sem listas novas): não mexe na jogabilidade.
// ================================================================

// ---------- Nuvens (duas camadas, a de trás mais lenta e transparente) ----------

// ---------- Pássaros em silhueta (um bando de vez em quando) ----------

// ---------- Multidão de fãs ao fundo (cresce: 2500, Center 5000 e 10000 pontos) ----------

// ---------- Grilo "cri cri" (só nas fases de noite, de vez em quando) ----------

// ---------- Polimento da V2 ----------
// --- FIM DO CENÁRIO VIVO ---
// ================================================================
// --- V2.1.2 · CONTA COM GOOGLE, ESTRELAS NO SERVIDOR E RANKING PROTEGIDO ---
// Sem login: o jogo continua igual (save no aparelho e ranking deste aparelho).
// Com login: nome de Idol único, estrelas e recorde guardados no Supabase e
// conferidos por funções no servidor (jogador, escolher_nome, importar_save,
// iniciar_corrida, terminar_corrida, gastar_estrelas, mini_run_start, mini_run_finish).
// As chaves brs48cr_* continuam as mesmas.
// ================================================================
 try{ perfMinhaCor = /^#[0-9a-f]{6}$/i.test(localStorage.getItem('brs48cr_cor') || '') ? localStorage.getItem('brs48cr_cor') : ''; }catch(e){}

var CONTA_DICT = window.TW_I18N.tables.CONTA_DICT;;
Object.keys(CONTA_DICT).forEach(function(l){ if(DICT[l]) Object.keys(CONTA_DICT[l]).forEach(function(k){ DICT[l][k] = CONTA_DICT[l][k]; }); });


// ---------- Caixa de login no menu (logo abaixo do nome de Idol) ----------
var contaSessaoToken=0,contaAuthUserId='',contaAuthEmail='',contaAuthPronta=!_supabase;

// ---------- Depois do login: carrega a conta, ou pede o nome e importa o save ----------
var contaOv = document.createElement('div');
contaOv.className = 'ov'; contaOv.id = 'contaOv'; contaOv.hidden = true; contaOv.style.zIndex = 10;
contaOv.innerHTML = '<div class="panel"><h2 id="contaTit"></h2><p id="contaTxt" style="font-size:13px"></p>' +
  '<input class="nick" id="contaNome" maxlength="12" autocomplete="off"><p id="contaErro" hidden style="color:var(--pink);font-weight:800;font-size:12px;margin:-4px 0 8px"></p>' +
  '<p id="contaQuem" hidden style="font-size:12px;opacity:.8;margin:2px 0 8px"></p>' +
  '<div class="btns"><button class="btn" id="contaOk"></button></div>' +
  '<div class="btns" style="margin-top:6px"><button class="btn alt" id="contaOutra" type="button"></button><button class="btn alt" id="contaDepois" type="button"></button></div></div>';
document.body.appendChild(contaOv);
// Saída do "Escolha seu nome": quem entrou com o e-mail errado do Google troca de conta; "Agora não" sai e volta a jogar como visitante.
$('contaOutra').onclick = function(){
  contaOv.hidden = true; contaSair();
  if(_supabase) _supabase.auth.signInWithOAuth({ provider:'google', options:{ redirectTo: location.origin + location.pathname, queryParams:{ prompt:'select_account' } } });
};
$('contaDepois').onclick = function(){ contaOv.hidden = true; contaSair(); };
$('contaOk').onclick = function(){
  var token=contaSessaoToken,v = $('contaNome').value.trim(), btn = this; btn.disabled = true;
  var erros = { em_uso:'Esse nome já está em uso.', tamanho:'Use de 2 a 12 caracteres.', caracteres:'Esse nome tem caracteres não permitidos.', reservado:'Esse nome é reservado.', sem_login:'Ainda conectando… tente de novo em instantes.' };
  contaRpc('escolher_nome', { p_nick:v }).then(function(r){
    if(token!==contaSessaoToken)return null;
    if(!r || !r.ok){ throw { msg: tr(erros[r && r.erro] || 'Não deu para falar com o servidor. Tente de novo.') + (r && r.erro === 'em_uso' ? ' ' + tr('Se esse nome é seu, você entrou com outra conta do Google. Toque em “Usar outra conta Google”.') : '') }; }
    var save = null; try{ save = JSON.parse(localStorage.getItem('brs48cr_pet') || 'null'); }catch(e){}
    return contaRpc('importar_save', { p_stars: Math.floor(starT) || 0, p_best: Math.floor(best) || 0, p_save: save ? { pet: save } : null });
  }).then(function(imp){
    if(token!==contaSessaoToken||!imp)return;
    return contaRpc('jogador').then(function(j){
      if(token!==contaSessaoToken)return;
      contaOv.hidden = true; btn.disabled = false;
      contaAplicar(j,token);
      contaAviso('☁️ ' + tr('Conta pronta!') + (imp && imp.importadas ? ' ★' + imp.importadas + ' ' + tr('estrelas importadas') : ''));
      if(sfx.rank) sfx.rank();
    });
  }).catch(function(err){
    if(token!==contaSessaoToken)return;
    btn.disabled = false;
    var e = $('contaErro'); e.textContent = (err && err.msg) || tr('Não deu para falar com o servidor. Tente de novo.'); e.hidden = false;
    if(sfx.hit) sfx.hit();
  });
};
$('contaNome').addEventListener('keydown', function(e){ if(e.key === 'Enter') $('contaOk').click(); e.stopPropagation(); });

// ---------- Estrelas e ranking conferidos no servidor (só com login) ----------

// ---------- Modo teste: começar a corrida já com parceiras (dupla, trio, quarteto) ----------

// Liga tudo quando a página abre
contaUI();
if(_supabase && _supabase.auth){
  _supabase.auth.onAuthStateChange(function(ev, sess){ if(ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') contaSessao(sess); });
}
// --- FIM DA CONTA ---
// ================================================================
// --- V2.1.3 · PERFIL, ESTÚDIO, MONTAR IDOL, LOJINHA, NUVEM E PRESENTE DA CONTA ---
// Perfil público (toque no nome do ranking online): foto, nome, oshi, frase, rank,
// corações, insígnias, Center Run, minijogos, pets e recados — sem estrelas.
// Perfil pessoal (botão com o rostinho, com login), em 3 abas:
//   Perfil       → o mesmo + estrelas, estatísticas, editar oshi/frase e recados
//   Montar Idol  → o montador do menu (ao vivo) + lojinha de roupas exclusivas
//   Estúdio      → Idol animado com visuais do jogo, poses, fundos e pet; o PNG
//                  só é gerado ao tocar em "Baixar PNG".
// Tudo que se compra é conferido no servidor (comprar_visual / salvar_avatar).
// Nuvem: pets, mural, guarda-roupa e recordes dos minijogos (brs48cr_pet) e o visual
// (brs48cr_cu2, brs48cr_ch2, brs48cr_acc, brs48cr_char). Vale o save mais recente;
// no 1º login num aparelho que já tem save, pergunta antes de trocar pelo da nuvem.
// ⚠️ Chave NOVA: brs48cr_sync = {"ms": hora da última mudança, "u": nome da conta}.
//    Nunca renomear. Nenhuma chave antiga muda de nome.
// ================================================================
var PERF_POSES = [   // as 4 primeiras são as da Foto 2.0 (grátis); as outras se compram (chave no servidor: pose_...)
  ['',       '🙂', 'Normal',     0],
  ['v',      '✌️', 'V',          0],
  ['coracao','🫰', 'Coração',    0],
  ['tchau',  '👋', 'Tchau',      0],
  ['mic',    '🎤', 'Microfone', 120],
  ['banzai', '🙌', 'Banzai Venus', 100],
  ['nyan',   '🐱', 'Nyan',      150],
  ['luz',    '💜', 'Lightstick', 150]
];
var PERF_FUNDOS = [   // chave no servidor: fundo_...
  ['basico',    '🌸', 'Básico',          0],
  ['',          '🔲', 'Sem fundo',       0],
  ['palco',     '🎤', 'Palco',          80],
  ['oshi',      '💖', 'Cor do cabelo',  60],
  ['ceu',       '☁️', 'Céu',            60],
  ['noite',     '🌙', 'Noite',          80],
  ['halloween', '🎃', 'Halloween',     150],
  ['temporada', '🗓️', 'Da temporada',    0]    // grátis: muda com o tema do momento (só aparece no período)
];
var PERF_LOJA = [   // roupas que só existem na lojinha (chave no servidor: roupa_...); o valor vai em "out" do personagem
  ['brasil',    '🇧🇷', 'Brasil',            150],
  ['tailandia', '🇹🇭', 'Tailândia',         150],
  ['indonesia', '🇮🇩', 'Indonésia',         150],   // SPR48; preço no banco só depois de aplicar a proposta 20261102140311
  ['pijama',    '😴', 'Yume',              180],   // pijama ("Yume wa Nigenai", estreia do Draft) — chave antiga mantida
  ['happi',     '🏮', 'Happi de Matsuri',  200],   // festival de verão japonês (happi + hachimaki)
  ['gingham',   '🧺', 'Teacher Teacher',   250],   // camisa xadrez de colégio — chave antiga mantida
  ['hipster',   '🌼', 'Hippie',            280],   // chave antiga "hipster" mantida (agora é a roupa Hippie)
  ['rock',      '🎸', 'Rockstar',          320],
  ['disco',     '🪩', 'Dancing High',      360],   // disco dourado — chave antiga mantida
  ['technopop', '⚡', 'Electric Party',    400],   // prata e neon (Unit Festival 2026) — chave antiga mantida
  ['decora',    '🍬', 'Decora kei',        450],
  ['alienfan',  '👽', 'Fantasia de alien', 500],
  ['vampiro',   '🧛', 'Halloween Night',   320, 'halloween'],
  ['rena',      '🦌', 'Suéter de rena',    300, 'natal'],
  ['reveillon', '🥂', 'Réveillon',         300, 'anonovo'],
  ['floral',    '🌺', 'Verão floral',      280, 'verao'],
  ['coracao',   '💝', 'Suéter de coração', 300, 'valentine'],
  ['outono',    '🍁', 'Sobretudo de outono', 320, 'outono'],
  ['sakura',    '🌸', 'Haori de sakura',   340, 'sakura'],
  ['puffer',    '❄️', 'Puffer de inverno', 340, 'inverno'],
  ['yukata',    '🎋', 'Yukata de Tanabata', 300, 'tanabata'],
  ['cardiga',   '🌼', 'Cardigã florido',   280, 'primavera'],
  ['jardineira', '🎈', 'Jardineira colorida', 260, 'criancas'],
  ['festa48',   '🎂', 'Festa 48',          348, 'aniversario']
];
PERF_OSHI_TIMES.forEach(function(t){ t[1].forEach(function(m){ PERF_OSHI[perfOshiKey(m[0])] = [m[1], m[0], m[2]]; }); });
var PERF_RANKVIS = { rank_center:7, rank_solo:8, rank_capitao:9, rank_ace:10, rank_kami:11 };
var PERF_TSL = ['#9b30d9', '#5cc72c', '#4169e1'];   // roxo Tsu, verde Lirika, azul Pati
var PERF_BASE = { n:'Idol', img:'#ff7eb6', hair:'#ff7eb6', hair2:'#4dd8ff', streak:false, skin:'#f1c9a5', eye:'#5a3b2e', back:'chanel', front:'lateral', det:'', gl:'', out:'', outcol:'#ffffff', legcol:'#1c1c30', baixo:'', hat:'', olho:'', boca:'', bochecha:'', sobrancelha:'' };
var PERF_CAMPOS = ['hair', 'hair2', 'streak', 'mecha', 'skin', 'eye', 'back', 'front', 'det', 'gl', 'out', 'outcol', 'legcol', 'baixo', 'hat', 'olho', 'boca', 'bochecha', 'sobrancelha', 'lado2'];

var PERF_DICT = window.TW_I18N.tables.PERF_DICT;;
var PERF_DICT2 = window.TW_I18N.tables.PERF_DICT2;;
var PERF_ADMIN_DICT = window.TW_I18N.tables.PERF_ADMIN_DICT;;
PERF_DICT2.en['Tailândia']='Thailand';
PERF_DICT2.es['Tailândia']='Tailandia';
PERF_DICT2.th['Tailândia']='ประเทศไทย';
PERF_DICT2.ja['Tailândia']='タイ';
[PERF_DICT, PERF_DICT2, PERF_ADMIN_DICT].forEach(function(D){ Object.keys(D).forEach(function(l){ if(DICT[l]) Object.keys(D[l]).forEach(function(k){ DICT[l][k] = D[l][k]; }); }); });


// ---------- O boneco do avatar (sempre o Idol, com os campos conferidos) ----------

// ---------- Lojinha: as roupas exclusivas (desenhadas pelo drawChar) ----------
var perfAntena = '';   // roupa que desenha algo depois do rosto: 'alien' (anteninhas), 'hachi' (faixa do happi), 'boho' (faixa Hippie) ou 'touca' (Pajama Drive)
perfLojaOpcoes();


// Texturas pequenas para os degradês-base do Perfil/Estúdio. Só a camada imóvel é armazenada;
// brilhos, partículas, luzes, bandeirinhas e movimentos continuam sendo desenhados a cada quadro.
var PERF_BG_TEXTURE_CACHE = new Map();

// ---------- Fundos do estúdio (t = quadro da animação) ----------

// Personagem com contorno suave (igual ao das fotos, com mais espaço em cima para auréola e antenas)
var perfCvC = null;
var perfCharPortrait = false; // foto/estudio: nao aplicar a animacao do Center Run

// Texturas dos halos do avatar: a textura radial é estática; escala/pulsação continuam por quadro.
var PERF_HALO_TEXTURE_CACHE = new Map();

// ---------- Desenha o Idol do avatar (fundo + efeito do visual + personagem + pet) ----------

// ---------- Poses novas (desenhadas pelo drawChar só quando charPose está ligado) ----------

// ---------- Tela do perfil ----------
var perfMontou = false, perfAtual = null, perfMeu = false, perfNickVis = '', perfGenAv = null, perfDono = [], perfBestConta = 0, perfAba = 'perfil', perfZoom = true, perfMeuAv = null;
var perfOv = document.createElement('div');
perfOv.className = 'ov perfov tw-window-overlay'; perfOv.id = 'perfOv'; perfOv.hidden = true;
perfOv.innerHTML = '<div class="panel perfp tw-window tw-window-surface" role="dialog" aria-modal="true"><button type="button" class="perfx tw-window-control tw-window-close" id="perfX">✕</button><div id="perfCorpo"></div></div>';
document.body.appendChild(perfOv);

// ---------- Aniversário do jogador (só dia e mês; o ano nunca é pedido) ----------
var perfAniverVer = false, perfMeuAniverHoje = false;
$('perfX').onclick = perfFechar;
perfOv.addEventListener('click', function(e){ if(e.target === perfOv) perfFechar(); });
document.addEventListener('keydown', function(e){
  if(e.code !== 'Escape') return;
  if(!perfConf.hidden){ e.stopImmediatePropagation(); return; }
  if(!perfOv.hidden){ e.stopImmediatePropagation(); perfFechar(); }
}, true);

perfOv.addEventListener('click', function(e){
  var t = e.target.closest('.perftabs button'); if(!t) return;
  perfAba = t.dataset.aba; perfProva = ''; beep(880, .04, 'triangle', .04); perfAbaMostrar();
});

// ---------- Insígnias ----------
perfOv.addEventListener('click', function(e){
  var b = e.target.closest('.perfin'); if(!b) return;
  perfInsSel = b.dataset.ins;
  var i = PERF_INS.filter(function(x){ return x[0] === perfInsSel; })[0], ok = b.classList.contains('ok');
  [].forEach.call(document.querySelectorAll('#perfIns .perfin'), function(x){ x.setAttribute('aria-pressed', x === b); });
  var dsc = $('perfInsDesc'); dsc.hidden = false;
  var nvS = perfInsNv(perfInsTem, i[0]), TI = PERF_TIERS[i[0]];
  dsc.innerHTML = '<b>' + i[1] + ' ' + escHtml(tr(i[2])) + (TI && nvS ? ' · ' + tr('Nível') + ' ' + nvS + '/3' : '') + '</b> · ' + escHtml(tr(i[3])) + (TI && nvS && nvS < 3 ? ' · ' + tr('Próximo nível') + ': ' + TI[nvS] + ' ' + tr(TI[3]) : '') + ' <em class="' + (ok ? 'ok' : '') + '">' + escHtml(tr(ok ? 'Conquistada!' : 'Bloqueada')) + '</em>';
  beep(ok ? 1175 : 523, .05, 'triangle', .04);
});

// ---------- Corações ----------

// ---------- Recados ----------
perfOv.addEventListener('click', function(e){
  if(e.target.id === 'perfRecOk'){
    var inp=$('perfRecTxt'),tx=inp.value.trim(),b=e.target,alvo=perfAtual&&perfAtual.nick,pedidoRecado=perfPedido;if(!tx||!alvo)return;
    b.disabled=true;
    contaRpc('deixar_recado',{p_nick:alvo,p_texto:tx}).then(function(r){
      var painelAtual=pedidoRecado===perfPedido&&!perfOv.hidden&&perfAtual&&perfAtual.nick===alvo;
      if(painelAtual)b.disabled=false;
      if(r&&r.ok){
        if(sfx.card)sfx.card();
        if(painelAtual){
          perfAbrir(alvo,true);
          var pedidoMensagem=perfPedido;twTimeoutVisivel(perfOv,function(){return !perfOv.hidden&&pedidoMensagem===perfPedido&&perfAtual&&perfAtual.nick===alvo;},function(){perfTopoMsg('💌 '+tr('Recado enviado!'));},400);
        }
        if(typeof hubAgendaSocialConfirmar==='function')hubAgendaSocialConfirmar('recado');
        if(typeof insConferir==='function')insConferir();return;
      }
      if(painelAtual){var m=$('perfRecMsg');m.textContent=tr(PERF_REC_ERRO[r&&r.erro]||'Não deu para falar com o servidor. Tente de novo.');m.hidden=false;if(sfx.hit)sfx.hit();}
    }).catch(function(){if(!perfOv.hidden&&perfAtual&&perfAtual.nick===alvo)b.disabled=false;});
    return;
  }
  var x = e.target.closest('.perfrecx[data-id]'); if(!x) return;
  x.disabled = true;
  (x.dataset.adm ? contaRpc('admin_acao', { p_acao:'apagar_recado', p_alvo:String(x.dataset.id) }) : contaRpc('apagar_recado', { p_id: +x.dataset.id })).then(function(r){
    if(r && r.ok){ var li = x.closest('li'); if(li) li.parentNode.removeChild(li); if(perfAtual && Array.isArray(perfAtual.recados)) perfAtual.recados = perfAtual.recados.filter(function(q){ return +q.id !== +x.dataset.id; }); }
    else x.disabled = false;
  }).catch(function(){ x.disabled = false; });
});
perfOv.addEventListener('keydown', function(e){ if(e.target.id === 'perfRecTxt'){ e.stopPropagation(); if(e.key === 'Enter') $('perfRecOk').click(); } if(e.target.id === 'perfBioFrase') e.stopPropagation(); });
perfOv.addEventListener('change', function(e){
  if(e.target.id === 'perfDuoOn'){ var on2 = e.target.checked; contaRpc('duo_ligado', { p_on: on2 }).then(function(){ if(perfAtual) perfAtual.duo_on = on2; }).catch(function(){ e.target.checked = !on2; }); return; }
  if(e.target.id !== 'perfRecOn') return;
  var on = e.target.checked;
  contaRpc('recados_ligados', { p_on: on }).then(function(){ if(perfAtual) perfAtual.recados_on = on; }).catch(function(){ e.target.checked = !on; });
});

// ---------- Oshi e frase do perfil ----------
perfOv.addEventListener('change',function(e){
  if(e.target.id!=='perfBioGrupo')return;
  var sel=$('perfBioTime'),g=perfGrupo(e.target.value);
  if(!sel)return;
  sel.innerHTML='<option value="">'+escHtml(tr('Sem time'))+'</option>'+g.times.map(function(t){return '<option value="'+escHtml(t.codigo)+'">'+escHtml(t.nome)+'</option>';}).join('');
});
perfOv.addEventListener('input',function(e){if(e.target.id==='perfBioEmoji'){
  // O servidor limita por caracteres (até 8), não por unidades UTF-16: sequências compostas válidas não podem ser cortadas no meio.
  if(!e.isComposing){var cp=Array.from(e.target.value);if(cp.length>8)e.target.value=cp.slice(0,8).join('');}
  perfEmojiSincronizar();}});
perfOv.addEventListener('click', function(e){
  var pe = e.target.closest && e.target.closest('[data-pemo]');
  if(pe){ var ip = $('perfBioEmoji'); if(ip){ip.value=pe.dataset.pemo;perfEmojiSincronizar();}return; }
});
perfOv.addEventListener('click', function(e){
  if(e.target.id !== 'perfBioOk') return;
  var pedidoPerfil=perfPedido;
  var b = e.target, os = $('perfBioOshi').value, fr = $('perfBioFrase').value;
  var ad = $('perfAnivDia'), am = $('perfAnivMes'), dia = ad && !ad.disabled ? +ad.value : 0, mes = am && !am.disabled ? +am.value : 0;
  var antes = perfAtual && perfAtual.aniver || '', novo = dia && mes ? ('0' + mes).slice(-2) + '-' + ('0' + dia).slice(-2) : '';
  if((dia && !mes) || (mes && !dia)){ var mm = $('perfBioMsg'); mm.hidden = false; mm.textContent = tr('Escolha o dia e o mês do aniversário.'); return; }
  b.disabled = true;
  var pAniv = novo && novo !== antes ? contaRpc('salvar_aniver', { p_dia: dia, p_mes: mes }) : Promise.resolve(null);
  pAniv.then(function(ra){
    if(perfOv.hidden||pedidoPerfil!==perfPedido)return;
    if(ra && !ra.ok) throw { aniv: ra.erro };
    if(ra && ra.ok){ perfAtual.aniver = ra.aniver; perfAtual.aniver_hoje = perfAniverVer = perfMeuAniverHoje = !!ra.hoje; if(ra.hoje && typeof aniverFesta === 'function')twTimeoutVisivel(perfOv,function(){return !perfOv.hidden&&perfMeu&&pedidoPerfil===perfPedido;},aniverFesta,900); }
    var em = $('perfBioEmoji') ? $('perfBioEmoji').value.trim() : '', co = $('perfBioCor') ? $('perfBioCor').value : '', ti = $('perfBioTime') ? $('perfBioTime').value : '', gr = $('perfBioGrupo') ? $('perfBioGrupo').value : 'BRS48';
    return contaRpc('salvar_grupo_estilo',{p_grupo:gr,p_time:ti,p_emoji:em,p_cor:co}).then(function(re){
      if(!re||!re.ok)throw {estilo:re&&re.erro};
      if(!perfOv.hidden&&pedidoPerfil===perfPedido){perfAtual.grupo=re.grupo;perfAtual.emoji=re.emoji;perfAtual.cor=re.cor;perfAtual.time=re.time;PERF_OSHI_JOG=null;perfGuardarCor(re.cor);}
      if(window.TW_CONQ&&TW_CONQ.perfilSalvo)TW_CONQ.perfilSalvo(re.emoji);   // o cartão do Início deixa de dizer "Falta: emoji"
      return contaRpc('salvar_bio',{p_oshi:os,p_frase:fr});
    });
  }).then(function(r){
    if(perfOv.hidden||pedidoPerfil!==perfPedido)return;
    b.disabled = false;
    var m = $('perfBioMsg'); m.hidden = false;
    if(r&&r.ok){perfAtual.oshi=os;perfAtual.frase=r.frase||'';m.textContent='✨ '+tr('Salvo!');if(sfx.card)sfx.card();twTimeoutVisivel(perfOv,function(){return !perfOv.hidden&&perfMeu&&pedidoPerfil===perfPedido;},perfMontar,700);}
    else m.textContent = tr(r && r.erro === 'palavras' ? 'Essa frase tem palavras que não são permitidas.' : 'Não deu para falar com o servidor. Tente de novo.');
  }).catch(function(e){ if(perfOv.hidden||pedidoPerfil!==perfPedido)return;b.disabled = false; var m = $('perfBioMsg'); m.hidden = false; m.textContent = tr(e && e.estilo === 'emoji' ? 'Use só emojis (até 8).' : e && e.aniv === 'trava' ? 'O aniversário só pode ser trocado 1 vez por ano.' : e && e.aniv === 'data' ? 'Essa data não existe.' : 'Não deu para falar com o servidor. Tente de novo.'); });
});


// ---------- Ranking dos minijogos do camarim (Ritmo e Pular corda) ----------

// ---------- Montar Idol (o mesmo montador do menu, gravando no Idol) ----------
// Zipper⭐Shop!: a lojinha como sessão própria (shop.js); as compras usam os mesmos botões da lojinha do perfil
var shopOv = document.createElement('div');
shopOv.className = 'ov shopov tw-window-overlay'; shopOv.id = 'shopOv'; shopOv.hidden = true; shopOv.innerHTML = shopHtml();
document.body.appendChild(shopOv);
$('shopX').onclick = shopFechar;
$('shopCv').addEventListener('click', shopReage);
document.addEventListener('tw-visual-favoritos',function(){if(!shopOv.hidden)shopLookUI();});
shopOv.addEventListener('click', function(e){ var aba=e.target.closest('[data-shop-aba]');if(aba){shopExibirAba(aba.dataset.shopAba);return;} if(e.target.id === 'shopFotoPerfil') shopFotoPerfil(); else if(e.target.id === 'shopSalvar') shopSalvar(); else if(e.target.id === 'shopPng') shopPng(e.target); else if(e.target.id === 'shopLookFoto') shopLookFoto(); else if(e.target.id === 'shopLookStudio') shopLookStudio(); else if(e.target.hasAttribute('data-shop-favorito')) shopLookStudio(+e.target.dataset.shopFavorito); else if(e.target.id==='shopLimparProva'){ if(shopProvaExtra)shopProvarExtra(shopProvaExtra); if(perfProva)shopProvar(perfProva); } else { var p2=e.target.closest&&e.target.closest('[data-provar2]'); if(p2)shopProvarExtra(p2.dataset.provar2); } });
// Montar Idol: os mesmos controles no perfil e na Zipper⭐Shop! (a loja redesenha o provador)
function montInput(e){ var el = e.target; if(!el.closest('#perfMont') || !el.dataset.m) return; if(el.type === 'color'){ perfMontMudou(el.dataset.m, el.value); if(!shopOv.hidden) shopProvador(); } }
function montChange(e){
  var el = e.target; if(!el.closest('#perfMont') || !el.dataset.m) return;
  perfMontMudou(el.dataset.m, el.type === 'checkbox' ? el.checked : el.value);
  if(!shopOv.hidden) shopProvador();
}
function montClique(e){
  var b = e.target.closest('#perfMont .sw'); if(!b) return;
  [].forEach.call(b.parentNode.children, function(x){ x.setAttribute('aria-pressed', x === b); });
  perfMontMudou('skin', b.dataset.v);
  if(!shopOv.hidden) shopProvador();
}
[perfOv, shopOv].forEach(function(ov){ ov.addEventListener('input', montInput); ov.addEventListener('change', montChange); ov.addEventListener('click', montClique); });

// Idol⭐News! (jornal.js): só leitura dos pódios da semana
var jornalOv = document.createElement('div');
jornalOv.className = 'ov jornalov tw-window-overlay'; jornalOv.id = 'jornalOv'; jornalOv.hidden = true;
jornalOv.innerHTML = '<div class="panel jornalp tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-label="Idol⭐News!"><button type="button" class="perfx tw-window-control tw-window-close" id="jornalX">✕</button><div id="jornalCorpo"></div></div>';
document.body.appendChild(jornalOv);
$('jornalX').onclick = function(){jornalFechar();};
jornalOv.addEventListener('click', function(e){ var b = e.target.closest('[data-jfoto]'); if(b){ jornalFotoAmpliar(+b.dataset.jfoto); return; } if(e.target.closest('#jnTrioCena')){ jornalTrioAmpliar(); return; } if(e.target.id === 'jnMusicaIr'){ jornalFechar(); var k = hubOv.querySelector('#hubCards [data-ir="karaoke"]'); if(k) k.click(); return; } b = e.target.closest('[data-jnperfil]'); if(b){ var nk = b.dataset.jnperfil; jornalFechar(); perfAbrir(nk); return; } b = e.target.closest('[data-jnapagar]'); if(b){ jornalPostApagar(+b.dataset.jnapagar); return; } if(e.target.id === 'jnPostOk') jornalPostar(e.target); });
jornalOv.addEventListener('change', function(e){ if(e.target.id === 'jnPostImg') jornalPostImagem(e.target.files && e.target.files[0]); });
// ---------- Lojinha de roupas (Montar Idol e Zipper⭐Shop!) ----------
function lojaRoupasClique(e){
  var b = e.target.closest('#perfLoja [data-vestir]');
  if(b){ perfMontMudou('out', b.dataset.vestir); perfMontUI(); if(!shopOv.hidden){ perfProva = ''; shopUI(); } if(sfx.card) sfx.card(); return; }
  b = e.target.closest('#perfLoja [data-comprar]');
  if(b){
    b.disabled = true;
    contaRpc('comprar_visual', { p_key: b.dataset.comprar }).then(function(r){
      if(r && typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e2){} setBest(); }
      var m = $('perfLojaMsg');
      if(!r || !r.ok){ m.textContent = tr(r && r.erro === 'saldo' ? 'Estrelas insuficientes' : r && r.erro === 'temporada' ? 'Essa roupa só se compra no período do tema.' : 'Não deu para falar com o servidor. Tente de novo.'); m.hidden = false; b.disabled = false; if(sfx.hit) sfx.hit(); return; }
      perfDono = Array.isArray(r.visuais) ? r.visuais : perfDono;
      perfLojaSincronizar();
      var k = b.dataset.comprar.slice(6);
      perfMontMudou('out', k); perfMontUI(); if(!shopOv.hidden) shopUI();
      m.textContent = '✨ ' + tr('Comprado!'); m.hidden = false;
      if(sfx.rank) sfx.rank();
      if(typeof insConferir === 'function') insConferir();   // pode ter liberado o Guarda-roupa completo
    }).catch(function(){ b.disabled = false; });
    return;
  }
  var c = e.target.closest('#perfLoja [data-provar]');
  if(c && !shopOv.hidden){shopProvar(c.dataset.provar);return;}
  if(c){ perfProva = perfProva === c.dataset.provar ? '' : c.dataset.provar; beep(988, .04, 'triangle', .04); perfLojaUI(); if(!shopOv.hidden) shopProvador(); }
}
perfOv.addEventListener('click', lojaRoupasClique);
shopOv.addEventListener('click', lojaRoupasClique);

// ---------- Estúdio de foto (só no seu perfil) ----------
perfOv.addEventListener('click', function(e){
  var b = e.target.closest('#perfGenOpts button');
  if(b){
    var f = b.dataset.f, v = b.dataset.v;
    if(f === 'pet'){
      var p = v && petData && petData.pets[v];
      perfGenAv.pet = p ? { k:v, acc:p.acc || '', bochecha:!!p.bochecha, cfg: v === 'meu' ? p.cfg : null } : null;
    } else perfGenAv[f] = f === 'expr' ? +v : v;
    beep(988, .04, 'triangle', .04);
    perfGenUI(); return;
  }
  var c = e.target.closest('.perfcompra'); if(c) perfComprar(c.dataset.k, c);
  if(e.target.closest('[data-irloja]')){ perfAba = 'montar'; perfAbaMostrar(); var pedidoLoja=perfPedido;twTimeoutVisivel(perfOv,function(){return !perfOv.hidden&&perfMeu&&perfAba==='montar'&&pedidoLoja===perfPedido;},function(){var l=$('perfLoja2');if(l&&l.scrollIntoView)l.scrollIntoView({behavior:'smooth',block:'center'});},80); }
});

// ---------- Rostinho no botão do perfil (menu) ----------

// ---------- Nome do ranking online (ou de um recado) → perfil público ----------
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('.lbn'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  perfAbrir(b.dataset.nick);
});

// ---------- Save na nuvem (pets, mural, guarda-roupa, minijogos e visual) ----------

var perfSync = window.TWPetSync.create({
  rpc: perfSalvarRpc,

  isEnabled: function(){ return !!(contaJ && perfSyncOn); },
  getNick: function(){ return contaJ ? contaJ.nick : ''; },
  getPayload: function(){ return { pet: perfJSON(perfLer('brs48cr_pet')), visual: perfVisualLocal() }; },
  getVersion: function(){ return perfCarimbo().ms; },
  setVersion: perfMarcar,
  readState: function(){ try{ return perfJSON(localStorage.getItem(PERF_SYNC_STATE)); }catch(e){ return null; } },
  writeState: function(s){ try{ localStorage.setItem(PERF_SYNC_STATE, JSON.stringify(s)); }catch(e){} },
  ignoreUnmarkedChanges: true,
  debounceMs:4000,
  maxWaitMs:25000,
  onState:function(status){perfSyncEstado=status;petSyncEstadoUI();}
});
/* Uma correção administrativa pode vencer um save antigo de outra aba/aparelho: quando o servidor
   avisa que rebaseou o save, busca o snapshot da nuvem e alinha a tela local. */
var perfConferirGate=twIntervaloVisivel(document.documentElement,function(){return true;},perfConferir,4000);
document.addEventListener('visibilitychange', function(){
  if(document.hidden && perfSyncOn){
    perfConferir();
    if(perfSync.hasPending(contaJ && contaJ.nick)) perfEnviar();
  }else if(perfConferirGate){perfConferirGate.refresh();}
});
window.addEventListener('pagehide',function(){
  if(perfSyncOn){perfConferir();if(perfSync.hasPending(contaJ&&contaJ.nick))perfEnviar();}
});
window.addEventListener('online',function(){
  if(contaJ&&!perfSyncOn){perfEntrou=false;perfAoEntrar();return;}
  if(perfSyncOn&&perfSync.hasPending(contaJ&&contaJ.nick))perfEnviar();
});
window.addEventListener('pageshow',function(){
  if(contaJ&&perfSyncOn&&perfSync.hasPending(contaJ.nick))perfEnviar();
});
var perfConf = document.createElement('div');
perfConf.className = 'ov perfov tw-window-overlay'; perfConf.id = 'perfConf'; perfConf.hidden = true; perfConf.style.zIndex = 22;
perfConf.innerHTML = '<div class="panel perfp perfpres"><h2 id="perfConfTit"></h2><p id="perfConfTxt"></p><div class="btns"><button type="button" class="btn" id="perfConfSim"></button><button type="button" class="btn alt" id="perfConfLocal"></button></div><button type="button" class="sec" id="perfConfNao"></button></div>';
document.body.appendChild(perfConf);
$('petSyncResolver').onclick=function(){
  if(!contaJ)return;
  var token=contaSessaoToken,nick=contaJ.nick;contaRpc('carregar_nuvem').then(function(n){if(token===contaSessaoToken&&contaJ&&contaJ.nick===nick)perfPerguntar(n,contaJ,true,token);})
    .catch(function(){petSay(tr('Não deu para falar com o servidor. Tente de novo.'));});
};

// ---------- Presente diário da conta (um item por dia, nunca estrelas) ----------
var perfPres = document.createElement('div');
perfPres.className = 'ov perfov tw-window-overlay'; perfPres.id = 'perfPres'; perfPres.hidden = true; perfPres.style.zIndex = 21;
perfPres.innerHTML = '<div class="panel perfp perfpres"><h2 id="perfPresTit"></h2><div id="perfPresArte"></div><b id="perfPresNome"></b><p id="perfPresTxt"></p><div class="btns"><button type="button" class="btn" id="perfPresOk"></button></div></div>';
document.body.appendChild(perfPres);
$('perfPresOk').onclick = function(){ perfPres.hidden = true; };
// ================================================================
// --- MODO ADMIN (moderação) — só para contas marcadas como admin no servidor ---
// O servidor confere em toda ação (eh_admin); aqui só mostramos os botões.
// ================================================================
var ADM_DICT = window.TW_I18N.tables.ADM_DICT;;
Object.keys(ADM_DICT).forEach(function(l){ if(DICT[l]) Object.keys(ADM_DICT[l]).forEach(function(k){ DICT[l][k] = ADM_DICT[l][k]; }); });
PERF_REC_ERRO.pausado = 'Os recados estão pausados pela moderação.';
PERF_REC_ERRO.bloqueado = 'Sua conta está bloqueada pela moderação.';

perfOv.addEventListener('click', function(e){   // dar estrelas, item, insígnia especial e ver o extrato (perfil de outra pessoa)
  var b = e.target.closest('[data-adm2]'), f = $('admForm'), t;
  if(b && f && perfAtual){
    t = b.dataset.adm2; f.hidden = false;
    if(t === 'extrato'){
      f.innerHTML = '<p class="perfcarr">…</p>';
      contaRpc('admin_extrato', { p_nick: perfAtual.nick }).then(function(r){
        if(!r || !r.ok){ f.innerHTML = '—'; return; }
        f.innerHTML = '<b>★ ' + (+r.stars || 0) + '</b><ul class="admlog">' + (r.lista || []).map(function(x){ return '<li><b class="' + (x.delta < 0 ? 'neg' : 'pos') + '">' + (x.delta > 0 ? '+' : '') + x.delta + '</b> ' + escHtml(x.reason) + ' <small>' + escHtml(perfData(x.created_at)) + '</small></li>'; }).join('') + '</ul>';
      }).catch(function(){});
      return;
    }
    if(t === 'presente' || t === 'aviso'){
      f.innerHTML = (t === 'presente' ? '<input type="number" id="pp_est" min="0" max="2000" step="10" value="50"> ★ <select id="pp_item"><option value="">— sem item da loja —</option>' + admOpts(admItens()) + '</select><select id="pp_cam">' + admOpts(admCamarimOpts()) + '</select>' : '') +
        '<input id="pp_msg" maxlength="140" placeholder="' + (t === 'aviso' ? 'Mensagem para ' : 'Mensagem do presente para ') + escHtml(perfAtual.nick) + '"><button type="button" class="btn" id="ppEnviar" data-t="' + t + '">Enviar</button><p class="perfmsg" id="admMsg" hidden></p>';
      return;
    }
    if(t === 'pets'){
      f.innerHTML = '<p>💗 ' + escHtml(tr('Preencherá fome, energia, humor e higiene de todos os pets desta conta até 100. Nome, experiência, acessórios e coleção não serão alterados.')) + '</p>' +
        '<button type="button" class="btn" id="admPetsCompletar">' + escHtml(tr('Restaurar todos os pets')) + '</button><p class="perfmsg" id="admMsg" hidden></p>';
      return;
    }
    if(t === 'visual'){
      var alvoVisual=perfAtual.nick;
      f.innerHTML='<p class="perfcarr">…</p>';
      contaRpc('admin_idol_info', { p_nick: alvoVisual }).then(function(r){
        if(!perfAtual || perfAtual.nick!==alvoVisual) return;
        if(!r || !r.ok) throw 0;
        f.innerHTML=admIdolFormHtml(r); admIdolPrev();
      }).catch(function(){ if(perfAtual && perfAtual.nick===alvoVisual) admVisualRoupa(f, alvoVisual); });
      return;
    }
    if(t === 'roupa'){ admVisualRoupa(f, perfAtual.nick); return; }
    var campo = t === 'estrelas' ? '<input type="number" id="admValor" min="-2000" max="2000" step="10" value="100"> <small>(−2000 a 2000)</small>'
      : t === 'item' ? '<select id="admValor">' + admOpts(admItens()) + '</select>'
      : '<select id="admValor">' + admOpts(PERF_INS.filter(function(i){ return /^esp_/.test(i[0]); }).map(function(i){ return [i[0], i[1] + ' ' + tr(i[2]) + ((perfAtual.insignias || []).indexOf(i[0]) >= 0 ? ' (tirar)' : '')]; })) + '</select>';
    f.innerHTML = campo + '<input id="admMotivo" maxlength="60" placeholder="Motivo (aparece no extrato)"><button type="button" class="btn" id="admEnviar" data-t="' + t + '">Enviar</button><p class="perfmsg" id="admMsg" hidden></p>';
    return;
  }
  if(e.target.closest && e.target.closest('#admPetsCompletar') && perfAtual){
    var petBtn=e.target.closest('#admPetsCompletar'), petNick=perfAtual.nick, petMsg=$('admMsg');
    if(!confirm(tr('Tem certeza?')+' '+tr('Restaurar as quatro necessidades de todos os pets de')+' '+petNick+'?')) return;
    petBtn.disabled=true;
    contaRpc('admin_cuidar_pets', { p_nick:petNick, p_motivo:'Recuperação das necessidades de todos os pets' }).then(function(r){
      petBtn.disabled=false;
      petMsg.textContent=r&&r.ok?'💗 '+(+r.pets||0)+' '+tr('pets restaurados. A atualização será recebida quando a pessoa atualizar o jogo ou entrar novamente.') : r&&r.erro==='sem_pets'?tr('Esta conta não tem pets para restaurar.'):tr('Não foi possível restaurar os pets. A atualização de moderação do banco ainda precisa ser aplicada.');
      petMsg.hidden=false;
    }).catch(function(){ petBtn.disabled=false; petMsg.textContent=tr('Não foi possível restaurar os pets. Tente novamente.'); petMsg.hidden=false; });
    return;
  }
  if(e.target.closest&&e.target.closest('#admIdolPng')){admIdolPng();return;}
  if(e.target.closest&&e.target.closest('#admRoupaPng')){admRoupaPng();return;}
  var ai=e.target.closest&&e.target.closest('button[data-ai]');
  if(ai&&admIdol){admIdol.c[ai.dataset.ai]=ai.dataset.v;[].forEach.call(ai.parentNode.children,function(b){b.setAttribute('aria-pressed',b===ai);});admIdolPrev();return;}
  if(e.target.closest && e.target.closest('#admIdolSalvar') && perfAtual && admIdol && admIdol.nick===perfAtual.nick){
    var ib=e.target.closest('#admIdolSalvar'),inick=perfAtual.nick,imsg=$('admMsg');
    if(!confirm(tr('Tem certeza?')+' '+tr('Aplicar este visual ao Idol de')+' '+inick+'?'))return;
    ib.disabled=true;
    contaRpc('admin_montar_idol',{p_nick:inick,p_c:admIdol.c,p_motivo:($('admMotivo').value||'').trim()}).then(function(r){
      ib.disabled=false;
      if(r&&r.ok){perfTopoMsg('👗 '+tr('Idol atualizado. A pessoa verá a mudança ao atualizar o jogo.'));perfAbrir(inick,true);return;}
      var idolErros={bloqueada:'O acessório ou a roupa ainda não foi desbloqueado para este Idol.',nao_comprada:'Este detalhe ou roupa não consta como comprado para esta conta.',cor:'Uma das cores enviadas é inválida.',mecha:'A mecha selecionada não é aceita pelo servidor.',corte:'O corte selecionado não é aceito pelo servidor.',franja:'A franja selecionada não é aceita pelo servidor.',detalhe:'O detalhe selecionado não é aceito pelo servidor.',oculos:'Os óculos selecionados não são aceitos pelo servidor.',acessorio:'O acessório selecionado não é aceito pelo servidor.',roupa:'A roupa selecionada não é aceita pelo servidor.',dados:'O visual enviado está incompleto ou inválido.',admin:'Esta conta não pode receber essa alteração administrativa.',perfil:'O perfil não foi encontrado.'};
      imsg.textContent=tr(idolErros[r&&r.erro]||'Não foi possível salvar o ajuste. Tente novamente.');imsg.hidden=false;
    }).catch(function(){ib.disabled=false;imsg.textContent=tr('Não foi possível salvar o ajuste. Tente novamente.');imsg.hidden=false;});
    return;
  }
  if(e.target.closest && e.target.closest('#admVestirSalvar') && perfAtual){
    var vestirBtn=e.target.closest('#admVestirSalvar'), vestirNick=perfAtual.nick;
    var vestirMsg=$('admMsg'), roupa=$('admRoupa').value, cor=$('admRoupaCor').value;
    var motivo=($('admMotivo').value||'').trim();
    if(!confirm(tr('Tem certeza?')+' '+tr('Aplicar esta roupa ao Idol de')+' '+vestirNick+'?')) return;
    vestirBtn.disabled=true;
    contaRpc('admin_vestir', { p_nick:vestirNick, p_roupa:roupa, p_cor:cor, p_motivo:motivo }).then(function(r){
      vestirBtn.disabled=false;
      if(r&&r.ok){
        perfTopoMsg('👗 '+tr('Roupa do perfil atualizada. A pessoa verá a correção ao atualizar o jogo.'));
        perfAbrir(vestirNick,true);
      } else {
        vestirMsg.textContent=r&&r.erro==='bloqueada'?tr('Esta roupa ainda não foi desbloqueada para o Idol.'):r&&r.erro==='nao_comprada'?tr('Esta roupa não consta como comprada para esta conta.'):tr('Não foi possível salvar o ajuste. Verifique a atualização de moderação do banco.');
        vestirMsg.hidden=false;
      }
    }).catch(function(){
      vestirBtn.disabled=false; vestirMsg.textContent=tr('Não foi possível salvar o ajuste. Tente novamente.'); vestirMsg.hidden=false;
    });
    return;
  }
  if(e.target.id === 'admEnviar' && perfAtual){
    var bt = e.target, val = $('admValor').value, mot = $('admMotivo').value.trim(), msg = $('admMsg');
    if(!confirm(tr('Tem certeza?'))) return;
    bt.disabled = true;
    contaRpc('admin_dar', { p_nick: perfAtual.nick, p_tipo: bt.dataset.t, p_valor: String(val), p_motivo: mot }).then(function(r){
      bt.disabled = false;
      msg.textContent = r && r.ok ? '🛡️ ' + tr('Feito!') + (typeof r.stars === 'number' ? ' (★ ' + r.stars + ')' : '') : r && r.erro === 'teto' ? 'Teto do dia: ★10.000 (já usados ★' + r.usado + ')' : r && r.erro === 'valor' ? 'Valor entre −2000 e 2000' : tr('Não deu para falar com o servidor. Tente de novo.');
      msg.hidden = false;
      if(r && r.ok && bt.dataset.t === 'insignia') perfAbrir(perfAtual.nick, true);
    }).catch(function(){ bt.disabled = false; });
    return;
  }
  if(e.target.id === 'ppEnviar' && perfAtual){
    var pb = e.target, pres = pb.dataset.t === 'presente', pm = $('admMsg');
    if(!confirm(tr('Tem certeza?'))) return;
    pb.disabled = true;
    contaRpc('admin_presente', { p_acao:'criar', p_nick: perfAtual.nick, p_estrelas: pres ? (+$('pp_est').value || 0) : 0, p_item: pres ? ($('pp_item').value || null) : null, p_camarim: pres ? ($('pp_cam').value || null) : null, p_msg: $('pp_msg').value.trim(), p_dias: 30 })
      .then(function(r){ pb.disabled = false; pm.textContent = r && r.ok ? '🛡️ ' + tr('Feito!') + ' (chega quando ' + perfAtual.nick + ' entrar no jogo)' : r && r.erro === 'vazio' ? 'Escreva a mensagem ou escolha algo.' : tr('Não deu para falar com o servidor. Tente de novo.'); pm.hidden = false; })
      .catch(function(){ pb.disabled = false; });
    return;
  }
  var cb = e.target.closest('.admcorr');
  if(cb){
    if(!confirm('Tirar esta corrida do ranking?')) return;
    cb.disabled = true;
    contaRpc('admin_corrida', { p_id: +cb.dataset.corr }).then(function(r){ if(r && r.ok && perfAtual) perfAbrir(perfAtual.nick, true); else cb.disabled = false; }).catch(function(){ cb.disabled = false; });
  }
});
perfOv.addEventListener('click', function(e){
  var b = e.target.closest('.admbarra button[data-adm]'); if(!b || !perfAtual) return;
  var acao = b.dataset.adm, nick = perfAtual.nick;
  if((acao === 'renomear' || acao === 'bloquear' || acao === 'limpar_foto') && !confirm(tr('Tem certeza?'))) return;
  b.disabled = true;
  admAcao(acao, nick, b.dataset.v).then(function(r){
    b.disabled = false;
    if(r && r.ok){ perfTopoMsg('🛡️ ' + tr('Feito!')); perfAbrir(acao === 'renomear' && r.nick ? r.nick : nick, true); }
    else perfTopoMsg(tr('Não deu para falar com o servidor. Tente de novo.'));
  }).catch(function(){ b.disabled = false; });
});
perfOv.addEventListener('input', function(e){ if(e.target.id === 'admBusca') admContasUI(); });
perfOv.addEventListener('input', function(e){ var el=e.target; if(admIdol && el.dataset && el.dataset.ai && el.closest('#admForm')){ admIdol.c[el.dataset.ai]=el.value; admIdolPrev(); } });
perfOv.addEventListener('change', function(e){ var el=e.target; if(admIdol && el.tagName==='SELECT' && el.dataset.ai && el.closest('#admForm')){ admIdol.c[el.dataset.ai]=el.value; admIdolPrev(); } });
perfOv.addEventListener('keydown', function(e){ if(e.target.id === 'admBusca') e.stopPropagation(); });
perfOv.addEventListener('click', function(e){
  var t = e.target;
  if(t.id === 'presCriar'){
    if(!confirm(tr('Tem certeza?'))) return;
    t.disabled = true;
    contaRpc('admin_presente', { p_acao:'criar', p_estrelas: +$('presEst').value || 0, p_item: $('presItem').value || null, p_camarim: $('presCam').value || null, p_msg: $('presMsg').value.trim(), p_dias: +$('presDias').value || 7 })
      .then(function(r){ t.disabled = false; if(r && r.ok){ perfTopoMsg('🎁 ' + tr('Feito!')); admExtra(); } else perfTopoMsg(r && r.erro === 'vazio' ? 'Escolha estrelas ou um item.' : tr('Não deu para falar com o servidor. Tente de novo.')); }).catch(function(){ t.disabled = false; });
  } else if(t.dataset && t.dataset.presfim){
    if(!confirm(tr('Tem certeza?'))) return;
    contaRpc('admin_presente', { p_acao:'encerrar', p_id: +t.dataset.presfim }).then(function(){ admExtra(); });
  } else if(t.id === 'avisoOk'){
    t.disabled = true;
    var grupoAviso=$('avisoAlvo')&&$('avisoAlvo').value||'',textoAviso=$('avisoTxt').value;
    contaRpc(grupoAviso?'admin_aviso_grupo':'admin_aviso',grupoAviso?{p_grupo:grupoAviso,p_texto:textoAviso}:{p_texto:textoAviso})
      .then(function(r){t.disabled=false;if(r&&r.ok){perfTopoMsg('📣 '+tr('Feito!'));admExtra();}else perfTopoMsg(tr('Não deu para falar com o servidor. Tente de novo.'));})
      .catch(function(){t.disabled=false;perfTopoMsg(tr('Não deu para falar com o servidor. Tente de novo.'));});
  }
});
perfOv.addEventListener('keydown', function(e){ if(e.target.closest && e.target.closest('.admform')) e.stopPropagation(); });
perfOv.addEventListener('click', function(e){
  var t = e.target, b;
  if((b = t.closest('[data-admrec]'))){ b.disabled = true; admAcao('apagar_recado', b.dataset.admrec).then(function(r){ if(r && r.ok){ var li = b.closest('li'); li.parentNode.removeChild(li); } else b.disabled = false; }); return; }
  if((b = t.closest('[data-admfrase]'))){ b.disabled = true; admAcao('limpar_frase', b.dataset.admfrase).then(function(r){ if(r && r.ok){ var li = b.closest('li'); li.parentNode.removeChild(li); } else b.disabled = false; }); return; }
  if((b = t.closest('.admdesb'))){ e.stopPropagation(); b.disabled = true; admAcao('bloquear', b.dataset.nick, false).then(function(){ admPainel(); }); return; }
  if(t.id === 'admTeste'){ var tw = $('tstw'); if(tw) tw.hidden = false; document.body.classList.add('modo-teste'); perfFechar(); if(typeof hubFechar === 'function') hubFechar(); }
});
perfOv.addEventListener('change', function(e){
  if(e.target.id !== 'admRecOn') return;
  var on = e.target.checked;
  admAcao('recados_on', '', on).catch(function(){ e.target.checked = !on; });
});

// ---------- Apagar minha conta (LGPD) ----------
perfOv.addEventListener('keydown', function(e){ if(e.target.id === 'perfApagarNome') e.stopPropagation(); });
perfOv.addEventListener('click', function(e){
  if(e.target.id !== 'perfApagarOk') return;
  var b = e.target, nome = $('perfApagarNome').value.trim(), m = $('perfApagarMsg');
  if(!contaJ || nome.toLowerCase() !== String(contaJ.nick).toLowerCase()){ m.textContent = tr('O nome não confere.'); m.hidden = false; return; }
  b.disabled = true;
  contaRpc('apagar_conta', { p_confirma: nome }).then(function(r){
    if(!r || !r.ok){ b.disabled = false; m.textContent = tr(r && r.erro === 'confirma' ? 'O nome não confere.' : 'Não deu para falar com o servidor. Tente de novo.'); m.hidden = false; return; }
    try{ localStorage.removeItem(PERF_SYNC); localStorage.removeItem(PERF_SYNC_STATE); }catch(e2){}
    petLifeCancelar('trofeus'); perfFechar(); contaSair();
    contaAviso('🗑️ ' + tr('Conta apagada. Até a próxima! 💜'));
  }).catch(function(){ b.disabled = false; });
});
// --- FIM DO PERFIL (V2.1.3) ---
// ================================================================
// --- V2.1.3 · TEMAS DA TEMPORADA, TELA DE INÍCIO, MISSÕES E INSÍGNIAS NOVAS ---
// O calendário dos temas é o MESMO da função tema_do_dia do Supabase:
// se mudar uma data aqui, mude lá também (senão a roupa da temporada não se compra).
// Chave nova de save: brs48cr_tut (tutorial já visto) — nunca renomear.
// ================================================================
perfOv.addEventListener('change', function(e){
  if(e.target.id !== 'admTema') return;
  try{ if(e.target.value) sessionStorage.setItem(TEMA_TESTE, e.target.value); else sessionStorage.removeItem(TEMA_TESTE); }catch(e2){}
  petTemaOn = ''; hubTemaUI(); perfTopoMsg('🗓️ ' + tr('Feito!'));
});

// ---------- Desenho dos temas: partículas, bandeirinhas, fundo do estúdio e decoração do camarim ----------

// ---------- Roupas da temporada (chamadas pelo perfRoupaLoja) ----------

// ---------- Tela de início (hub) ----------
var HUB_DICT = window.TW_I18N.tables.HUB_DICT;;
Object.keys(HUB_DICT).forEach(function(l){ if(DICT[l]) Object.keys(HUB_DICT[l]).forEach(function(k){ DICT[l][k] = HUB_DICT[l][k]; }); });

var TW_INDEX2_TUT_I18N = window.TW_I18N.locale.TW_INDEX2_TUT_I18N;;

var hubOv = document.createElement('div');
hubOv.id = 'hub'; hubOv.className = 'hub'; hubOv.hidden = true;
hubOv.innerHTML = '<div class="hubpart" id="hubPart" aria-hidden="true"></div><div class="hubin">' +
  '<h1 class="hublogo" translate="no" aria-label="TsuLiPa World">' + 'TsuLiPa⭐World'.split('').map(function(ch, i){ return '<span style="animation-delay:' + (i * .07).toFixed(2) + 's"' + (ch === '⭐' ? ' class="st"' : i < 3 ? ' class="c1"' : i < 5 ? ' class="c2"' : i < 7 ? ' class="c3"' : i < 10 ? ' class="c1"' : i < 11 ? ' class="c2"' : ' class="c3"') + '>' + ch + '</span>'; }).join('') + '</h1>' +
  '<p class="hubsub">ツリパ⭐ワールド</p><button type="button" class="hubcfgbtn" id="hubCfgBtn" aria-expanded="false" aria-controls="hubCfg" aria-label="Idioma e tema">⚙️</button><div class="hubcfg" id="hubCfg"></div><p class="hubtema" id="hubTema" hidden></p>' +
  '<canvas id="hubCv" width="640" height="340" aria-hidden="true"></canvas>' +
  '<section class="hubidols" id="hubIdols" hidden><h2 id="hubIdolsT"></h2><p id="hubIdolsStatus" role="status" hidden></p><canvas id="hubIdolsCv" aria-hidden="true"></canvas><div class="hubidolslista" id="hubIdolsLista"></div></section>' +

  '<button type="button" class="hubtoque" id="hubToque"></button>' +
  '<div id="hubMenu" hidden><div class="tw-rank-tv-launch-row"><button type="button" class="tw-rank-tv-launch" id="twRankTvAbrir" aria-haspopup="dialog" aria-controls="twRankTvModal" aria-expanded="false" aria-label="Abrir TsuLiPa⭐TV!"><span aria-hidden="true">📺</span><span class="tw-rank-visually-hidden">Abrir TsuLiPa⭐TV!</span></button></div>' +
  '<section class="tw-rank-tv-modal" id="twRankTvModal" hidden>'+
  '<section class="tw-rank-tv" id="twRankTv" role="dialog" aria-modal="true" aria-labelledby="twRankTvModalTitle" aria-label="TV dos rankings semanais">'+
  '<div class="tw-rank-tv-head"><b id="twRankTvModalTitle">📺 TsuLiPa⭐TV!</b><small lang="ja">今週のランキング</small><button type="button" class="tw-rank-tv-close" id="twRankTvFechar" aria-label="Fechar TV">×</button></div>'+
  '<div class="tw-rank-tv-screen" id="twRankTvScreen" aria-live="polite"></div>'+
  '<div class="tw-rank-tv-buttons" id="twRankTvButtons" role="group" aria-label="Canais do ranking"></div></section></section>' +
  '<section class="hubbloco hubhoje" id="hubHoje" aria-labelledby="hubHojeT"><h2 class="hubblocot" id="hubHojeT"></h2>' +
  '<div class="hubhojelinha" id="hubHojeLinha"><button type="button" class="hubmusica" id="hubMusica"></button></div></section>' +
  '<button class="btn alt" type="button" id="hubMapaCarregar">'+escHtml(tr('Mapa'))+'</button><div class="hubcards" id="hubCards"></div>' +
  '<section class="hubpainel hubrec" id="hubRec"></section>' +
  '<section class="hubpainel tw-rank-hall" id="twRankHall" aria-label="Melhores Idols da semana">'+
  '<h2>🏆 Top Idols <small class="tw-jpsub" lang="ja">今週のトップアイドル</small></h2><p class="tw-rank-sub"></p>'+
  '<p class="tw-rank-week-note" id="twRankWeekNote"></p>'+
  '<div class="tw-rank-columns" id="twRankColumns"></div></section>' +
  '<section class="hubpainel hubbusca"><input id="hubBusca" maxlength="12" autocomplete="off" aria-label="Procurar Idol pelo nome"><div id="hubBuscaRes" class="buscares"></div></section>' +
  '<section class="hubpainel hub-missoes-mundo" id="hubMisPainel"><h2 id="hubMisT"></h2><div id="hubMis"></div></section>' +
  '<details class="hubpainel hubnov"><summary id="hubNovT"></summary><ul id="hubNov"></ul></details>' +
  '<div class="siterodape"><div class="hublinks hublinks-rodape" id="hubLinks"></div><p class="sitedir" data-dir="1"></p><img class="logotsl footlogo" alt="TsuLiPa"></div>' +
  '<p class="hubrodape"><a href="privacidade.html" target="_blank" rel="noopener" id="hubPriv"></a> · <span translate="no">v3.0</span></p></div>' +
  '<div class="hubtut" id="hubTut" hidden></div></div>';
document.body.appendChild(hubOv);
(function twRankTvModalPreparar(){
  var trigger=$('twRankTvAbrir'),modal=$('twRankTvModal'),close=$('twRankTvFechar');
  if(!trigger||!modal||!close)return;
  // A TV vira um troféu voando no canto do banner; o pop-up fica direto no #hub
  // (fora de caixas com animação) para abrir por cima de tudo.
  var row=trigger.closest('.tw-rank-tv-launch-row'),cv=$('hubCv');
  if(row&&cv){row.className='tw-tv-float';cv.parentNode.insertBefore(row,cv);}
  hubOv.appendChild(modal);
  trigger.querySelector('span').textContent='🏆';
  trigger.addEventListener('click',function(){
    if(typeof twTrofeuFanfarra==='function')twTrofeuFanfarra();
    modal.hidden=false;trigger.setAttribute('aria-expanded','true');close.focus({preventScroll:true});
    if(typeof twRankRender==='function')twRankRender();if(typeof twRankVisibility==='function')twRankVisibility();
  });
  close.addEventListener('click',twRankTvModalFechar);
  modal.addEventListener('click',function(e){if(e.target===modal)twRankTvModalFechar();});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!modal.hidden){
      e.preventDefault();e.stopImmediatePropagation();twRankTvModalFechar();
    }
  },true);
})();
setTimeout(function twMicPreparar(){   // depois do script todo (TW_KARAOKE_TIME e os textos vêm mais abaixo)
  if(typeof TW_KARAOKE_TIME === 'undefined' || TW_KARAOKE_TIME !== true) return;
  var lugar = hubOv.querySelector('.tw-tv-float'); if(!lugar) return;
  var w = TW_MIC_WORDS[LANG] || TW_MIC_WORDS.pt;
  lugar.insertAdjacentHTML('beforeend', '<button type="button" class="tw-mic-launch" id="twMicAbrir" aria-haspopup="dialog" aria-controls="twMicModal" aria-expanded="false" aria-label="' + escHtml(w[2]) + '"><span aria-hidden="true">🎤</span></button>');
  hubOv.insertAdjacentHTML('beforeend', '<section class="tw-rank-tv-modal" id="twMicModal" hidden>' +
    '<section class="tw-rank-tv tw-mic-tv" role="dialog" aria-modal="true" aria-labelledby="twMicTit">' +
    '<div class="tw-rank-tv-head"><b id="twMicTit">🎤 Karaoke⭐Time!</b><small>' + escHtml(w[5]) + '</small><button type="button" class="tw-rank-tv-close" id="twMicFechar" aria-label="' + escHtml(w[3]) + '">×</button></div>' +
    '<div class="tw-rank-tv-screen" id="twMicTela" aria-live="polite"></div>' +
    '<div class="tw-mic-radio-deck" aria-hidden="true">' +
    '<span class="tw-mic-speaker"><i></i></span>' +
    '<span class="tw-mic-tuner"><b>FM</b><strong>88.8</strong><i></i></span>' +
    '<span class="tw-mic-knobs"><i></i><i></i></span>' +
    '</div></section></section>');
  var b = $('twMicAbrir'), m = $('twMicModal');
  b.addEventListener('click', function(){
    var sessao=++twMicSessao;
    twMicAcerto(); twMicRender(); m.hidden = false; b.setAttribute('aria-expanded', 'true');
    $('twMicFechar').focus({ preventScroll:true }); twRankDrawAvatars();
    if(typeof twRankLoad === 'function') twRankLoad().then(function(){ if(sessao!==twMicSessao||m.hidden||hubOv.hidden||document.hidden)return;twMicRender();twRankDrawAvatars(); }).catch(function(){});
  });
  $('twMicFechar').addEventListener('click', twMicFechar);
  m.addEventListener('click', function(e){ if(e.target === m) twMicFechar(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !m.hidden){ e.preventDefault(); e.stopImmediatePropagation(); twMicFechar(); } }, true);
}, 0);

var HUB_TRIO_DRAW_CHARS=HUB_TRIO.map(function(m){return JSON.parse(JSON.stringify(CH[m[0]]));});
try{ if(document.fonts) document.fonts.load('16px "Mochiy Pop One"').catch(function(){}); }catch(_){ }
(function(){
  var cv = $('hubCv'); if(!cv) return;
  cv.style.cursor = 'pointer'; cv.removeAttribute('aria-hidden'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'TsuLiPa: Tsu, Lirika e Pati');
  cv.addEventListener('click', function(e){
    var r = cv.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, best = -1, d = .14;
    if(typeof bannerElenco === 'function' && bannerElenco()){   // trio de jogadores: Pets ilustrativos, sem voz ou ações novas
      HUB_TRIO.forEach(function(m, i){ if(Math.abs(fx - m[2]) < d){ d = Math.abs(fx - m[2]); best = i; } });
      bannerVisitaReage(best); return;
    }
    var a = cv.height / cv.width, rx = 9 / 96 * a, pyF = .9 - 22 / 96;   // pets: ao lado de cada uma (mesma conta do desenho)
    for(var q = 0; q < HUB_TRIO.length; q++){
      var pxF = HUB_TRIO[q][2] + 24 / 96 * a;
      if(Math.abs(fx - pxF) < rx && Math.abs(fy - pyF) < .1){
        if(HUB_PET_REAGE.i === q && hubT - HUB_PET_REAGE.t0 < 30) return;
        HUB_PET_REAGE = { i:q, t0:hubT }; try{ petVoice(null, HUB_TRIO[q][3]); }catch(_){ } return;
      }
    }
    HUB_TRIO.forEach(function(m, i){ if(Math.abs(fx - m[2]) < d){ d = Math.abs(fx - m[2]); best = i; } });
    hubTrioReage(best);
  });
})();
// Microfone voando no banner (como o troféu da TV): abre quem acertou mais no Karaoke⭐Time! na semana.
var TW_MIC_WORDS = window.TW_I18N.locale.TW_MIC_WORDS;;
var TW_RANK_WORDS = window.TW_I18N.locale.TW_RANK_WORDS;;
// Karaoke⭐Time! online: o jogo, aberto no pop-up deste site, usa a conta daqui.
// Sem conta (ou fora do site), ele continua jogando só no aparelho.
window.twKaraokeOnline={
 ativo:function(){return !!contaJ&&!!_supabase;},
 sessionKey:function(){return contaJ?String(contaJ.nick||'').toLowerCase():'';},
 iniciar:function(resume,useTicket){var conta=contaSessaoAtual(),next=useTicket&&!resume&&window.ktTickets?window.ktTickets.startExtra():contaRpc('kt_run_start',{p_resume:resume||null});return next.then(function(x){if(conta()&&contaJ&&x&&x.ok&&Number.isInteger(x.used)){twRankData.ktUsados=Math.min(5,x.used);if(Number.isInteger(x.tickets))twRankData.ktTickets=x.tickets;twKaraokeAtualizarCard();}return x;});},
 terminar:function(run,r){
  var conta=contaSessaoAtual();
  var base={p_run:run,p_score:r?r.score:null,p_hits:r?r.hits:null,p_attempts:r?r.attempts:null,p_combo:r?r.combo:null,p_notes:r?r.totalNotes:null};
  // Música da semana: envia a música; se o banco ainda não tiver o parâmetro p_song (PGRST202), repete sem ele.
  return (r&&r.song?contaRpc('kt_run_finish',Object.assign({p_song:String(r.song)},base)).catch(function(e){if(e&&e.code==='PGRST202'){if(!conta())return null;return contaRpc('kt_run_finish',base);}throw e;}):contaRpc('kt_run_finish',base))
   .then(function(x){if(conta()&&contaJ&&x&&x.ok){twRankRefreshAfterSora();if(window.TW_SEMANA)window.TW_SEMANA.depoisDoKaraoke();}return x;});
 },
 ranking:function(){return contaRpc('kt_ranking');},
 posicao:function(){return contaRpc('kt_minha_posicao');},
 musicaSemana:function(){return contaRpc('kt_musica_semana');},
 quadros:function(){return contaRpc('kt_quadros_semana');},
 // Plateia do dia: contas do site com Idol montado (todas podem ser sorteadas, inclusive as novas).
 plateia:function(){return contaRpc('vitrine_idols').then(function(d){return d&&Array.isArray(d.idols)?d.idols:[];});},
 cor:function(){return perfMinhaCor;}
};
window.TWVisibilidade={intervalo:twIntervaloVisivel,timeout:twTimeoutVisivel};
hubOv.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-tw-rank]');if(!b)return;
 var i=+b.dataset.twRank;if(!Number.isInteger(i)||i<0||i>2)return;
 twRankData.active=i;twRankRender();
});

// Voltar do navegador/celular: fecha o Karaoke⭐Time! ou sai do menu do Center⭐Run! de volta ao início.
window.addEventListener('popstate',function(){
  var h=location.hash,w=$('twPreviewJogo');
  if(h!=='#karaoke'&&w&&!w.hidden&&twPreviewJogoAnterior==='karaoke'){twPreviewFecharJogo();return;}
  if(h!=='#center-run'&&typeof state!=='undefined'&&state==='menu'&&hubComecou&&hubOv.hidden&&(!w||w.hidden))hubMostrar();
  else if(h!=='#center-run'&&typeof state!=='undefined'&&state!=='menu'&&hubOv.hidden&&(!w||w.hidden)){try{history.pushState({tw:'center-run'},'','#center-run');}catch(e){}}   // no meio da corrida o voltar não derruba o jogo
});
// Atualização do card é visual/informativa: dorme quando o Hub fecha.
var hubCardRefreshGate=twIntervaloVisivel(hubOv,function(){return !hubOv.hidden;},function(){if(hubComecou)twKaraokeAtualizarCard();},60000);
var twPreviewTextos = window.TW_I18N.locale.twPreviewTextos;;
var TW_SORA_SOM_TEXTOS = window.TW_I18N.locale.TW_SORA_SOM_TEXTOS;;
// Original header node, including #best: move rather than create another design.
var twPreviewHeaderPrincipal=document.querySelector('body > header');
(function twPreviewPrepararJanelas(){
  var html='<section class="tw-preview-game" id="twPreviewJogo" hidden aria-label="Jogo especial">'+
    '<div class="tw-preview-panel tw-window tw-window-surface" id="twPreviewPainel">'+
    '<button type="button" class="tw-window-control tw-window-close" id="twKaraokePopupFechar" aria-label="Fechar Karaoke Time">×</button>'+
    '<div id="twPreviewHeaderSlot" class="tw-preview-header-slot">'+
    '<button type="button" class="hubvolta tw-preview-voltar tw-window-control tw-window-back" id="twPreviewVoltar">← <span id="twPreviewVoltarTxt">Início</span></button>'+
    '<button type="button" class="tw-preview-som tw-window-control tw-window-sound" id="twPreviewSom" hidden disabled aria-pressed="true" aria-label="Desativar som" title="Desativar som">🔊</button></div>'+
    '<div class="tw-preview-stage"><div class="hubpart" id="twPreviewPart" aria-hidden="true"></div>'+
    '<iframe id="twPreviewIframe" title="Jogo especial TsuLiPa World" allow="autoplay; web-share" loading="eager"></iframe></div></div></section>';
  document.body.insertAdjacentHTML('beforeend',html);
  $('twPreviewVoltar').addEventListener('click',twPreviewFecharJogo);
  $('twKaraokePopupFechar').addEventListener('click',twPreviewFecharJogo);
  $('twPreviewJogo').addEventListener('click',function(e){if(e.target===this&&this.hasAttribute('data-karaoke-popup'))twPreviewFecharJogo();});
  $('twPreviewSom').addEventListener('click',function(){
    if(twPreviewJogoAnterior!=='sora'||this.disabled)return;
    this.disabled=true;
    try{
      var alvo=location.protocol==='file:'?'*':location.origin;
      $('twPreviewIframe').contentWindow.postMessage({type:'TW_SORA_TOGGLE_SOUND'},alvo);
    }catch(e){this.disabled=false;}
  });
  var soundFrame=$('twPreviewIframe');
  soundFrame.addEventListener('load',function(){
    if(!twPreviewJogoAnterior)return;
    twPreviewEnviarVisibilidadeIframe(!document.hidden&&twAnimacaoVisivel($('twPreviewJogo')));
    if(twPreviewJogoAnterior!=='sora')return;
    try{
      var alvo=location.protocol==='file:'?'*':location.origin;
      soundFrame.contentWindow.postMessage({type:'TW_SORA_GET_SOUND_STATE'},alvo);
    }catch(e){}
  });
  window.addEventListener('message',function(e){
    var frame=$('twPreviewIframe');
    if(!frame||e.source!==frame.contentWindow)return;
    if(location.protocol!=='file:' && e.origin!==location.origin)return;
    if(typeof twPreviewKaraokeFotoReceber==='function' && twPreviewKaraokeFotoReceber(e))return;
    if(e.data && e.data.type === 'TW_KARAOKE_FESTIVAL'){
      if(twPreviewJogoAnterior === 'karaoke'){ twPreviewFecharJogo(); if(jornalOv.hidden)jornalAbrir('festival'); }
      return;
    }
    if(e.data&&e.data.type==='tw-kt-arena'){   // Karaoke⭐Time!: durante o show, o iframe ocupa a tela inteira
      var naArena=!!e.data.on&&twPreviewJogoAnterior==='karaoke',w=$('twPreviewJogo');
      if(w)w.toggleAttribute('data-karaoke-arena',naArena);document.documentElement.classList.toggle('tw-kt-arena',naArena);
      return;
    }
    if(e.data&&e.data.type==='tw-kt-altura'){   // Karaoke⭐Time!: o iframe cresce com o conteúdo
      var hh=Math.round(+e.data.h);if(twPreviewJogoAnterior==='karaoke'&&hh>200&&hh<20000)frame.style.height=hh+'px';
      return;
    }
    if(e.data&&e.data.type==='TW_SORA_SOUND_STATE'){
      if(twPreviewJogoAnterior==='sora')twPreviewSomSincronizar(e.data.enabled===true);
      return;
    }
    // Keep the device-only score strictly as a fallback; server acknowledgement refreshes the online profile/TV.
    if(e.data&&e.data.type==='TW_SORA_ONLINE_SCORE_SAVED'){
      if(twPreviewJogoAnterior==='sora'){twRankRefreshAfterSora();if(window.TW_HUMOR)window.TW_HUMOR.evento('sora');}
      return;
    }
    if(e.data&&e.data.type==='TW_SORA_STARS'){   // prêmio dos 500 m confirmado pelo servidor: o saldo do topo acompanha
      var dd=Math.round(+e.data.delta);if(twPreviewJogoAnterior==='sora'&&dd>0&&dd<=100){starT+=dd;try{localStorage.setItem('brs48cr_st',starT);}catch(e3){}setBest();}
      return;
    }
    if(e.data&&e.data.type==='TW_SORA_WEEKLY_SCORE'){
      if(twPreviewJogoAnterior==='sora')twRankRecordLocal(e.data.score);
      return;
    }
    if(e.data&&(e.data.type==='tsulipa-games-hub'||e.data.type==='TW_USER_KARAOKE_BACK'))twPreviewFecharJogo();
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&$('twPreviewJogo')&&!$('twPreviewJogo').hidden){
      e.preventDefault();twPreviewFecharJogo();
    }
  },true);
  twPreviewAtualizarIdioma();
})();

hubOv.addEventListener('click', function(e){
  var t = e.target, b;
  if(t.id === 'hubToque'){ hubComecar(); return; }
  if(t.dataset && t.dataset.hl){   // idioma: usa o mesmo botão do menu (salva em brs48cr_lang e traduz o jogo todo)
    var lb = document.querySelector('.lang button[data-l="' + t.dataset.hl + '"]'); if(lb) lb.click();
    // O seletor do Center atualiza o hub somente depois que o idioma estiver pronto.
    beep(988, .05, 'triangle', .04); return;
  }
  if(t.dataset && t.dataset.ho !== undefined){ applyOshi(t.dataset.ho); hubCfgUI(); beep(1175, .05, 'triangle', .04); return; }
  if(t.id === 'hubTutOk'){ beep(1175, .06, 'triangle', .04); if(++hubTutI >= HUB_TUT.length) hubTutFim(); else hubTutUI(); return; }
  if(t.id === 'hubTutPular'){ hubTutFim(); return; }
  if((b = t.closest('[data-hduo]'))){ duoAbrir(); return; }
  if((b = t.closest('[data-collect]'))){   // missão do dia: abre o jogo irmão e marca a visita
    window.open(hubCollectHoje()[2], '_blank', 'noopener');
    contaRpc('marcar_visita', { p_k:'collect' }).then(function(){ setTimeout(function(){if(!hubOv.hidden)hubMisCarregar();},600); }).catch(function(){});
    return;
  }
  if((b = t.closest('[data-hlink]'))){ if(b.dataset.hlink === 'collect' && contaJ) contaRpc('marcar_visita', { p_k:'collect' }).then(function(){ setTimeout(function(){if(!hubOv.hidden)hubMisCarregar();},600); }).catch(function(){}); return; }
  if((b = t.closest('[data-resg]'))){
    b.disabled = true;
    contaRpc('resgatar_missao', { p_k: b.dataset.resg }).then(function(r){
      if(r && typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e2){} setBest(); }
      if(r && r.ok){ if(sfx.rank) sfx.rank(); perfChuvaCoracoes(b); }
      hubMisCarregar();
    }).catch(function(){ b.disabled = false; });
    return;
  }
  if((b = t.closest('.hubcard'))){
    petLifeCancelar('celular'); // sair da Agenda por outro atalho encerra a origem temporária
    var ir = b.dataset.ir; if(sfx.card) sfx.card();
    if(ir === 'run'){ hubFechar(); window.scrollTo(0, 0); if(location.hash !== '#center-run'){ try{ history.pushState({ tw:'center-run' }, '', '#center-run'); }catch(e){} } var n = $('nick'); if(n && !n.value.trim() && !contaJ) n.focus(); }
    else if(ir === 'perfil'){ if(contaJ) perfAbrir(); else contaEntrar(); }
    else if(ir === 'handshake') twAbrirJogoDoHub('hsAbrir');
    else if(ir === 'cafe') twAbrirJogoDoHub('cfAbrir');   // joga sem conta; prêmios só visuais, no aparelho   // joga sem conta; o prêmio do dia pede conta
    else if(!contaJ && !(window.TW_JOGOS_SEM_LOGIN && (ir === 'sora' || ir === 'karaoke'))){ contaEntrar(); }
    else if(ir === 'pet'){ petVeioHub = true; hubMusicaParar(); var pb = $('petBtn'); if(pb) pb.click(); }
    else if(ir === 'gacha') gachaAbrir();
    else if(ir === 'loja') shopAbrir();
    else if(ir === 'duo') duoAbrir();
    else if(ir === 'sora' || ir === 'karaoke') twPreviewAbrirJogo(ir);
  }
});
// botão "← Início" no menu do Center Run
(function(){
  var h = $('menu-title'); if(!h || $('hubVolta')) return;
  var v = document.createElement('button'); v.type = 'button'; v.className = 'hubvolta'; v.id = 'hubVolta'; v.textContent = '← ' + tr('Início');
  v.onclick = function(e){ e.stopPropagation(); if(state === 'menu'){ if(location.hash === '#center-run'){ try{ history.replaceState(null, '', location.pathname + location.search); }catch(x){} } hubMostrar(); } };
  h.parentNode.insertBefore(v, h);
})();
document.addEventListener('keydown', function(e){
  if(hubOv.hidden || hubComecou) return;
  if(e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); e.stopImmediatePropagation(); hubComecar(); }
}, true);

// ---------- Pop-up de insígnia nova ----------
var insOv = document.createElement('div');
insOv.className = 'ov insov'; insOv.id = 'insOv'; insOv.hidden = true;
document.body.appendChild(insOv);
insOv.addEventListener('click', function(e){
  if(e.target.id !== 'insOk' && e.target.id !== 'insVer') return;
  insOv.hidden = true; insAberto = false;
  if(e.target.id === 'insVer'){ insFila = []; perfAbrir(); return; }
  insAgendarMostrar(250);
});

// ---------- Ganchos chamados pelo resto do jogo ----------
// ---------- Recorde por personagem: as recompensas do Center Run liberam só no personagem que chegou lá ----------

// ---------- Frases da temporada dos pets ----------
var TEMA_FALAS = {
  halloween: ['Doces ou travessuras? 🍬', 'Hoje eu vou de fantasminha! 👻', 'Ouvi um morcego cantando no camarim 🦇'],
  natal:     ['Será que o Papai Noel traz estrelas? 🎅', 'Pendurei minha meia no camarim! 🧦', 'Cheirinho de panetone no ar 🎄'],
  anonovo:   ['Feliz Ano Novo, {n}! 🥂', 'Vou pular sete ondinhas no camarim! 🌊', 'Este ano a gente chega no Center! ✨'],
  verao:     ['Que calor! Bora tomar sorvete? 🍦', 'Passei protetor solar nas bochechas ☀️', 'Cheiro de praia no camarim 🏖️'],
  valentine: ['Você é meu Oshi favorito, {n}! 💝', 'Fiz chocolate pra você 🍫', 'Tem coraçãozinho voando por aqui 💕'],
  outono:    ['As folhas estão dançando lá fora 🍁', 'Tempo bom pra um chocolate quente ☕', 'Achei uma folha laranjinha! 🍂'],
  sakura:    ['Hanami no camarim! 🌸', 'Uma pétala caiu na minha cabeça 🌸', 'As sakuras são lindas, né, {n}? 🌸'],
  inverno:   ['Brrr! Me empresta um cachecol? 🧣', 'Vamos fazer um bonequinho de neve ☃️', 'Hora do cobertor quentinho ❄️'],
  tanabata:  ['Escrevi um desejo pro Tanabata 🎋', 'Hoje as estrelas se encontram ✨', 'Meu desejo: ver você no Center! 🌟'],
  primavera: ['As flores voltaram! 🌼', 'Tem borboleta no camarim 🦋', 'Cheirinho de flor no ar 🌷'],
  criancas:  ['Bora brincar de pega-pega? 🎈', 'Hoje eu ganho doce, né? 🍭', 'Feliz Dia das Crianças, {n}! 🧸'],
  aniversario: ['Parabéns, BRS48! 🎂', 'Desde 13/11/2015 brilhando ✨', 'Vamos cantar parabéns no palco! 🎤']
};
function temaFalas(){ var k = temaAtual(); return TEMA_FALAS[k] || null; }

// ---------- Procurar Idol pelo nome (tela de início e ranking) ----------
(function(){
  buscaLigar($('hubBusca'), $('hubBuscaRes'));
  var lw = $('lbmw'); if(!lw) return;
  var d = document.createElement('div'); d.className = 'lbbusca';
  d.innerHTML = '<input id="lbBusca" maxlength="12" autocomplete="off"><div id="lbBuscaRes" class="buscares"></div>';
  lw.insertBefore(d, lw.firstChild);
  $('lbBusca').placeholder = '🔍 ' + tr('Procurar Idol pelo nome');
  buscaLigar($('lbBusca'), $('lbBuscaRes'));
})();
hubOv.addEventListener('click', function(e){ var b = e.target.closest('#hubBuscaRes .lbn, #hubIdols .lbn'); if(b){ perfVoltaHub = true; hubFechar(); } }, true);   // ao fechar o perfil, volta para a página principal

// ---------- Star⭐Gacha! (1 giro por dia, sorteio no servidor) ----------
var gachaOv = document.createElement('div');
gachaOv.className = 'ov gachaov tw-window-overlay'; gachaOv.id = 'gachaOv'; gachaOv.hidden = true;
gachaOv.innerHTML = '<div class="panel gachap tw-modal tw-modal-gacha tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="gachaTit"><button type="button" class="perfx tw-window-control tw-window-close" id="gachaX">✕</button><button type="button" class="ovsom tw-window-control tw-window-sound" data-som="1" aria-label="🔊"></button><h2 class="tw-modal-title" id="gachaTit" translate="no"></h2><small class="tw-modal-jp" lang="ja">スター・ガチャ</small><p class="tw-modal-lede" id="twGachaLede"></p>' +
  '<canvas id="gachaCv" width="640" height="420" aria-hidden="true"></canvas><p class="gacharesp" id="gachaTxt" role="status" aria-live="polite"></p><canvas id="gachaCardCv" width="360" height="504" hidden></canvas>' +
  '<div class="btns"><a class="btn alt" id="gachaCardDl" download="star-gacha-card.png" href="#" hidden></a><button type="button" class="btn" id="gachaGirar"></button><button type="button" class="btn alt" id="gachaBattle" hidden></button></div><div class="gachacards"><h3 id="gachaCardsT"></h3><div id="gachaCards"></div><div class="btns gachaalbum"><button type="button" class="btn alt" id="gachaAlbum"></button></div></div></div>';
document.body.appendChild(gachaOv);
// Handshake⭐Event! (handshake.js)
var hsOv = document.createElement('div');
hsOv.className = 'ov hsov tw-window-overlay'; hsOv.id = 'hsOv'; hsOv.hidden = true;
hsOv.innerHTML = '<div class="panel hsp tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="hsTit"><button type="button" class="perfx tw-window-control tw-window-close" id="hsX">✕</button><h2 class="tw-modal-title" id="hsTit" translate="no">🤝 Handshake<span class="tw-modal-star">⭐</span>Event!</h2><small class="tw-modal-jp" lang="ja">握手会</small><canvas id="hsCv" width="640" height="360" aria-hidden="true"></canvas><div id="hsCorpo"></div></div>';
document.body.appendChild(hsOv);
$('hsX').onclick = function(e){ if(typeof hsFechar === 'function') hsFechar(e); };
hsOv.addEventListener('click', function(e){ if(typeof hsClique === 'function') hsClique(e); });
// Happy⭐Cafe! (cafe.js)
var cfOv = document.createElement('div');
cfOv.className = 'ov hsov cfov tw-window-overlay'; cfOv.id = 'cfOv'; cfOv.hidden = true;
cfOv.innerHTML = '<div class="panel hsp cfp tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="cfTit"><button type="button" class="perfx tw-window-control tw-window-close" id="cfX">✕</button><h2 class="tw-modal-title" id="cfTit" translate="no">🧋 Happy<span class="tw-modal-star">⭐</span>Cafe!</h2><small class="tw-modal-jp" lang="ja">ハッピー・カフェ</small><canvas id="cfCv" width="640" height="360" aria-hidden="true"></canvas><div id="cfCorpo"></div></div>';
document.body.appendChild(cfOv);
$('cfX').onclick = function(e){ if(typeof cfFechar === 'function') cfFechar(e); };
cfOv.addEventListener('click', function(e){ if(typeof cfClique === 'function') cfClique(e); });
hubOv.addEventListener('click', function(e){ if(typeof recClique === 'function' && e.target.closest && e.target.closest('#hubRec')) recClique(e); });
// Pedidos de fã (fa.js)
var faOv = document.createElement('div');
faOv.className = 'ov faov tw-window-overlay'; faOv.id = 'faOv'; faOv.hidden = true;
faOv.innerHTML = '<div class="panel fap tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="faTit"><button type="button" class="perfx tw-window-control tw-window-close" id="faX">✕</button><h2 class="tw-modal-title" id="faTit">💌</h2><small class="tw-modal-jp" lang="ja">ファンのお願い</small><div id="faCorpo"></div></div>';
document.body.appendChild(faOv);
$('faX').onclick = faFechar;
document.addEventListener('click', function(e){ if(e.target && e.target.id === 'hojeLoc') hojeLocalizar(); });
faOv.addEventListener('click', function(e){ if(e.target.id === 'faEntregar') faEntregar(e.target); });
// Álbum de cards (album.js): um espaço para cada Idol da vitrine
var albumOv = document.createElement('div');
albumOv.className = 'ov albumov tw-window-overlay'; albumOv.id = 'albumOv'; albumOv.hidden = true;
albumOv.innerHTML = '<div class="panel albump tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="albumTit"><button type="button" class="perfx tw-window-control tw-window-close" id="albumX">✕</button><h2 class="tw-modal-title" id="albumTit">📖</h2><small class="tw-modal-jp" lang="ja">カードアルバム</small><div id="albumCorpo"></div></div>';
document.body.appendChild(albumOv);
$('albumX').onclick = albumFechar;
albumOv.addEventListener('click', function(e){ var b = e.target.closest('[data-album]'); if(b) albumPagina(+b.dataset.album); });
var trocaOv = document.createElement('div');
trocaOv.className = 'ov trocaov tw-window-overlay'; trocaOv.id = 'trocaOv'; trocaOv.hidden = true;
trocaOv.innerHTML = '<div class="panel albump tw-modal tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="trocaTit"><button type="button" class="perfx tw-window-control tw-window-close" id="trocaX">✕</button><h2 class="tw-modal-title" id="trocaTit">🔁</h2><small class="tw-modal-jp" lang="ja">カード交換</small><div id="trocaCorpo"></div></div>';
document.body.appendChild(trocaOv);
$('trocaX').onclick = trocaFechar;
trocaOv.addEventListener('click', trocaClique);
albumOv.addEventListener('click', function(e){ if(e.target.id === 'albumTrocar'){ $('trocaTit').textContent = '🔁 ' + tr('Troca de cards'); trocaAbrir(); } else if(e.target.id === 'albumBattle' && typeof battleAbrir === 'function'){ albumFechar(); battleAbrir(); } });
$('gachaAlbum').onclick = function(){ $('albumTit').textContent = '📖 ' + tr('Álbum de cards'); albumAbrir(); };

$('gachaX').onclick = gachaFechar;
$('gachaGirar').onclick = function(){
  if(!contaJ){ contaEntrar(); return; }
  if(gachaFeito){ gachaFechar(); return; }
  if(gachaGiro >= 0 || gachaPedido) return;
  var dono=gachaContaAtual(), pedido={};
  gachaDono=dono;gachaPedido=pedido;
  ac(); gachaGiro = 0; gachaUI();
  [523, 587, 659, 698, 784].forEach(function(f, i){ beep(f, .08, 'square', .03, i * .12); });
  contaRpc('gacha_girar').then(function(r){
    setTimeout(function(){
      if(gachaPedido!==pedido || gachaContaAtual()!==dono)return;
      gachaPedido=null;gachaGiro=-1;
      if(r && r.ok){
        gachaFeito = true; gachaRes = r; gachaAgora = true;
        if(typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e){} setBest(); }
        if(r.tipo==='ticket'&&window.ktTickets)window.ktTickets.acceptBalance(r);
        if(r.tipo === 'nada'){ beep(392, .2, 'triangle', .04); beep(330, .3, 'triangle', .04, .18); }
        else { [1047, 1319, 1568, 2093].forEach(function(f, i){ beep(f, .16, 'triangle', .04, i * .09); }); }
      } else if(r && r.erro === 'hoje'){ gachaFeito = true; gachaConferir(); }
      if(!gachaOv.hidden){gachaUI();gachaCardUI();if(r&&r.ok&&r.tipo==='card')gachaRevelar();if(!r||(!r.ok&&r.erro!=='hoje'))$('gachaTxt').textContent=tr('Não deu para falar com o servidor. Tente de novo.');}
      if(!hubOv.hidden)hubCardsUI();
      if(typeof gachaCardsCarregar==='function')setTimeout(function(){if(!gachaOv.hidden)gachaCardsCarregar();},600);
    }, 1600);
  }).catch(function(){
    if(gachaPedido!==pedido || gachaContaAtual()!==dono)return;
    gachaPedido=null;gachaGiro=-1;if(!gachaOv.hidden){gachaUI();$('gachaTxt').textContent=tr('Não deu para falar com o servidor. Tente de novo.');}
  });
};

// ---------- Música da tela de início (chiptune leve, em loop, muda com o tema) ----------
document.addEventListener('click', function(e){ if(e.target && e.target.id === 'mute') setTimeout(function(){ if(document.hidden||muted) hubMusicaParar(); else if(hubTelaAberta() && hubComecou) hubMusicaTocar(); }, 50); });

// ---------- Fundo fofo também no Center Run e no camarim (mesmas partículas da tela de início) ----------
var sitePart = document.createElement('div'); sitePart.className = 'sitepart'; sitePart.setAttribute('aria-hidden', 'true');
document.body.insertBefore(sitePart, document.body.firstChild);

// ---------- Anel dos pets: a parte de trás, atrás do corpo (o Koali já tem o anel no desenho) ----------

var EXTRA_DICT = window.TW_I18N.tables.EXTRA_DICT_GACHA;;
Object.keys(EXTRA_DICT).forEach(function(l){ if(DICT[l]) Object.keys(EXTRA_DICT[l]).forEach(function(k){ DICT[l][k] = EXTRA_DICT[l][k]; }); });
window.TW_I18N.rows.seasonalAchievements.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
;window.TW_I18N.rows.profileEditorLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
// ---------- Easter eggs do Center Run ----------

// ---------- Expressões novas do personagem: 4 = surpresa, 5 = chorinho, 6 = apaixonado ----------

// ---------- Traduções novas ----------
window.TW_I18N.rows.profileActivityLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
if(typeof applyLang === 'function') applyLang();
// Traduções do aniversário do jogador
window.TW_I18N.rows.birthdayLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
// ---------- Logo do TsuLiPa (sempre no topo) e cartazes do BRS48 no cenário do Center Run ----------
var logoTslImg = new Image(); logoTslImg.src = LOGO_TSL;
[].forEach.call(document.querySelectorAll('.logotsl'), function(im){ im.src = LOGO_TSL; });
window.TW_I18N.rows.homeIntroLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
// ---------- Moon⭐Duo! (V2.1.3): cenas de dupla com outro Idol registrado, no estilo BuddyPoke ----------

var duoOv = document.createElement('div');
duoOv.className = 'ov duoov tw-window-overlay'; duoOv.id = 'duoOv'; duoOv.hidden = true;
duoOv.innerHTML = '<div class="panel duop tw-modal tw-modal-duo tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="duoTit"><button type="button" class="perfx tw-window-control tw-window-close" id="duoX" aria-label="✕">✕</button>' +
  '<h2 class="duotit tw-modal-title" id="duoTit" translate="no">🌙 Moon<span class="tw-modal-star">⭐</span>Duo!</h2><small class="tw-modal-jp" lang="ja">ムーン・デュオ</small><p class="duosub" id="duoSub"></p>' +
  '<button class="btn alt" type="button" id="duoVoltarRua" data-piloto-bairro="rua" hidden>Voltar à Rua Fofa</button><div id="duoEscolha"></div>' +
  '<div id="duoPalco" hidden>' +
    '<div class="duoquem"><span id="duoNomes"></span><button type="button" class="btn alt" id="duoTrocar"></button></div>' +
    '<canvas id="duoCv" width="960" height="600"></canvas><p class="duodica" id="duoDica"></p>' +
    '<button class="btn alt" type="button" id="duoRuaFofa" hidden>Fotografar para a Rua Fofa</button><button class="btn alt" type="button" id="duoRuaGuardar" hidden></button><p id="duoRuaStatus" role="status"></p>' +
    '<p class="perfmsg" id="duoMsg" hidden></p>' +
    '<div class="duotabs" role="tablist" id="duoTabs"></div><div class="duopres duotrava" id="duoPresBox" hidden></div><div class="duotabc" id="duoTabC"></div>' +
    '<details class="duo-menu" id="duoSalvar"><summary id="duoSalvarTitulo"></summary>' +
    '<div class="duoacoes"><a class="btn" id="duoPng" href="#" download="moon-duo.png"></a><a class="btn alt" id="duoPngSem" href="#" download="moon-duo-sem-fundo.png"></a><button class="btn alt" type="button" id="duoPhone"></button><button class="btn alt" type="button" id="duoSerie"></button></div>' +
    '</details><details class="duo-menu" id="duoExtra"><summary id="duoExtraTitulo"></summary><div id="duoAtalhos"></div></details>' +
  '</div></div>';
document.body.appendChild(duoOv);


// poses, desenho, telas e abas do Moon⭐Duo!: em duo-tela.js (baixa quando o Duo abre, 17/11/2026)
// ---------- Traduções do Moon⭐Duo! ----------
window.TW_I18N.rows.moonDuoLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

var cardZOv = document.createElement('div');
cardZOv.className = 'ov cardzov'; cardZOv.hidden = true;
cardZOv.innerHTML = '<div class="panel cardzp" role="dialog" aria-modal="true"><button type="button" class="perfx tw-window-control tw-window-close" id="cardZX">✕</button><canvas id="cardZCv" width="360" height="504"></canvas>' +
  '<div class="btns"><a class="btn" id="cardZDl" href="#" download="star-gacha-card.png"></a><button type="button" class="btn alt" id="cardZBattle" hidden></button><button type="button" class="btn alt" id="cardZOk"></button></div></div>';
document.body.appendChild(cardZOv);
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-cardz]');
  if(b){
    var p = b.dataset.cardz.split('|'), c = (cardsMem[p[0]] || [])[+p[1]]; if(!c || !c.card) return;
    var d = cardsDados(c), cv = $('cardZCv'); gachaCardDesenhar(cv, d);
    $('cardZDl').textContent = '⬇️ ' + tr('Salvar como imagem'); $('cardZOk').textContent = tr('Fechar');
    $('cardZDl').onclick = function(){ this.href = (window.twMarcaPng?window.twMarcaPng(cv):cv.toDataURL('image/png')); this.download = (d.aniver ? 'feliz-aniversario-' : 'star-gacha-') + String(d.nick).replace(/[^\w-]+/g, '') + '.png'; };
    // 20/11/2026: card do próprio álbum entra direto na unit do Idol⭐Battle!
    var zb = $('cardZBattle'), dono = typeof gachaContaAtual === 'function' ? gachaContaAtual() : '';
    if(zb){ zb.hidden = !(p[0] === 'album' && contaJ && dono && d.nick && typeof window.battleAbrir === 'function');
      zb.textContent = (typeof GACHA_BATTLE_TR !== 'undefined' && (GACHA_BATTLE_TR[LANG] || GACHA_BATTLE_TR.pt)) || 'Idol⭐Battle!';
      zb.onclick = function(){ if(zb.hidden) return; var origem = window.TW_JANELAS && TW_JANELAS.origem(zb); cardZOv.hidden = true; if(typeof albumFechar === 'function') albumFechar(); window.battleAbrir({card:d.nick, dono:dono, origem:origem}); }; }
    cardZOv.hidden = false; if(sfx.card) sfx.card(); return;
  }
  if(e.target.id === 'cardZX' || e.target.id === 'cardZOk' || e.target === cardZOv) cardZOv.hidden = true;
});

// ---------- 🎂 Aniversário do jogador: festa, ★50 e card especial (1 vez por ano, conferido no servidor) ----------
var aniverOv = document.createElement('div');
aniverOv.className = 'ov aniverov'; aniverOv.hidden = true;
aniverOv.innerHTML = '<div class="panel aniverp" role="dialog" aria-modal="true" aria-labelledby="aniverTit"><canvas id="aniverFx" width="600" height="760" aria-hidden="true"></canvas><div class="anivercont">' +
  '<p class="aniverbolo" aria-hidden="true">🎂</p><h2 class="anivertit" id="aniverTit"></h2><p class="anivertxt" id="aniverTxt"></p><div class="aniverganhos" id="aniverGanhos"></div>' +
  '<canvas id="aniverCard" width="360" height="504"></canvas><div class="btns"><a class="btn alt" id="aniverDl" href="#" download="feliz-aniversario.png"></a><button type="button" class="btn" id="aniverOk"></button></div></div></div>';
document.body.appendChild(aniverOv);
var aniverFeito = false, aniverAnim = 0, aniverT = 0;
function aniverFesta(){
  if(aniverFeito || !contaJ) return; aniverFeito = true;
  contaRpc('aniver_resgatar').then(function(r){
    if(!r || !r.ok){ if(!(r && r.erro === 'ja')) aniverFeito = false; return; }
    if(typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e){} setBest(); }
    var nick = contaJ ? contaJ.nick : '';
    $('aniverTit').textContent = tr('Feliz aniversário, {nick}!').replace('{nick}', nick);
    $('aniverTxt').textContent = tr('Hoje o TsuLiPa⭐World inteiro está em festa por você! Que o seu novo ciclo seja cheio de brilho, música, amizades e muitos Centers! ✨🎤💖');
    $('aniverGanhos').innerHTML = '<span>⭐ +' + (r.ganho || 50) + ' ' + escHtml(tr('estrelinhas')) + '</span><span>🃏 ' + escHtml(tr('Card especial de aniversário')) + '</span>';
    var d = JSON.parse(JSON.stringify(r.card || { nick:nick })); d.aniver = true; d.nick = d.nick || nick;
    var cv = $('aniverCard'); try{ gachaCardDesenhar(cv, d); }catch(e){}
    $('aniverDl').textContent = '⬇️ ' + tr('Salvar card'); $('aniverOk').textContent = tr('Obrigado! 💖');
    $('aniverDl').onclick = function(){ this.href = (window.twMarcaPng?window.twMarcaPng(cv):cv.toDataURL('image/png')); this.download = 'feliz-aniversario-' + String(d.nick).replace(/[^\w-]+/g, '') + '.png'; };
    aniverOv.hidden = false; aniverOv.scrollTop = 0; aniverT = 0; if(!aniverAnim) aniverAnim = requestAnimationFrame(aniverLoop);
    aniverMusica();
    if(typeof perfAtual!=='undefined'&&perfAtual&&perfMeu&&!perfOv.hidden){var perfilOrigem=perfPedido;twTimeoutVisivel(perfOv,function(){return !perfOv.hidden&&perfMeu&&perfilOrigem===perfPedido;},function(){perfAbrir();},400);}   // atualiza os cards apenas na mesma sessão do perfil
  }).catch(function(){ aniverFeito = false; });
}
function aniverMusica(){   // "Parabéns pra você" (melodia em domínio público) em bipes fofos
  if(muted) return; ac();
  var N = [[392, 0, .22], [392, .3, .12], [440, .45, .4], [392, .9, .4], [523, 1.35, .4], [494, 1.8, .8], [392, 2.7, .22], [392, 3, .12], [440, 3.15, .4], [392, 3.6, .4], [587, 4.05, .4], [523, 4.5, .8]];
  N.forEach(function(n){ beep(n[0] * 2, n[2], 'triangle', .035, n[1]); beep(n[0], n[2] + .1, 'sine', .03, n[1]); });
}
function aniverLoop(t){
  aniverAnim = 0; if(!twAnimacaoVisivel($('aniverFx'))) return; aniverT+=window.TWMotionLifecycle?TWMotionLifecycle.frameDelta($('aniverFx'),t):1;
  var cv = $('aniverFx');
  if(window.TWMotionLifecycle&&!TWMotionLifecycle.render30Due(cv,t)){aniverAnim=requestAnimationFrame(aniverLoop);return;}
  var x = cv.getContext('2d'), W2 = cv.width, H2 = cv.height, i;
  x.clearRect(0, 0, W2, H2);
  for(i = 0; i < 70; i++){
    var px = (cenaHash(i * 3) * W2 + Math.sin(aniverT * .02 + i) * 24) % W2, py = (cenaHash(i * 7) * H2 + aniverT * (1.2 + cenaHash(i) * 1.8)) % (H2 + 20) - 10;
    x.save(); x.translate(px, py); x.rotate(aniverT * .05 + i); x.fillStyle = ['#ff6fb5', '#ffe14d', '#4dd8ff', '#b6ff3b', '#9b30d9', '#ff9a3c'][i % 6];
    if(i % 4 === 0){ x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); } else x.fillRect(-5, -2.5, 10, 5); x.restore();
  }
  for(i = 0; i < 5; i++){   // balões subindo
    var bx = W2 * (.1 + i * .2), by = H2 + 60 - ((aniverT * (1 + i * .15) + i * 140) % (H2 + 160));
    x.strokeStyle = 'rgba(120,90,160,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx, by + 30); x.quadraticCurveTo(bx + 8, by + 50, bx, by + 70); x.stroke();
    x.fillStyle = ['#ff6fb5', '#ffe14d', '#4dd8ff', '#b6ff3b', '#c4a5ff'][i]; x.beginPath(); x.ellipse(bx, by, 22, 28, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(bx - 7, by - 10, 5, 8, -.4, 0, 7); x.fill();
  }
  aniverAnim = requestAnimationFrame(aniverLoop);
}
aniverOv.addEventListener('click', function(e){ if(e.target.id === 'aniverOk'){ aniverOv.hidden = true; } });

window.TW_I18N.rows.gachaCardBirthdayLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

// ---------- Lojinha de poses, expressões e extras do Moon⭐Duo! (as poses e expressões só se compram aqui) ----------
var LOJA_EXTRA = [   // [chave no servidor, emoji, nome, preço, tipo]
  ['expr_4', '😮', 'Surpresa', 60, 'expr'], ['expr_5', '🥺', 'Chorinho', 60, 'expr'], ['expr_6', '😍', 'Apaixonado', 80, 'expr'],
  ['duo_selfie', '🤳', 'Selfie', 80, 'duo'], ['duo_guarda', '☂️', 'Guarda-chuva', 100, 'duo'], ['duo_seis', '6️⃣', 'Six Seven', 120, 'duo'],
  ['duo_neon', '✨', 'Pose Neon', 150, 'duo'], ['duo_cafe', '☕', 'Café kawaii', 90, 'duo'],
  ['det_coelho', '🐰', 'Orelhas de coelho', 50, 'acc'], ['det_tulipa', '🌷', 'Coroa de Tulipas', 50, 'acc'],
  ['det_torrada', '🍞', 'Torrada', 50, 'item'], ['hat_palha', '👒', 'Chapéu de Palha', 70, 'acc']
];
window.TW_I18N.rows.moonDuoAccessoryLabels.forEach(function(a){['en','es','th','ja'].forEach(function(l,i){if(DICT[l])DICT[l][a[0]]=a[i+1];});});
// (só dá para guardar no período do tema, como as roupas da temporada). Chave no servidor: tema_<tema>
var DUO_TEMA_PRECO = 60;
function lojaExtrasClique(e){
  var b = e.target.closest('#perfLoja2 [data-comprar2], #perfLojaAcessorios [data-comprar2], #perfLojaItens [data-comprar2]'); if(!b) return;
  lojaComprar(b.dataset.comprar2, b, function(ok, msg){ if(ok){ perfLoja2UI(); if(typeof perfMontUI === 'function' && $('perfMont')) perfMontUI(); if(!shopOv.hidden) shopUI(); } var m = $('perfLoja2Msg'); if(m){ m.textContent = msg; m.hidden = false; } });
}
perfOv.addEventListener('click', lojaExtrasClique);
shopOv.addEventListener('click', lojaExtrasClique);

// ---------- Câmera do jogo: as mesmas poses do perfil, expressões novas da lojinha e "Auto" sorteando ----------
PET_PH_POSES = PERF_POSES.map(function(o){ return [o[0], o[1], o[2], o[3]]; });
petPhExprVal = function(padrao){   // "Auto": sorteia uma expressão por foto (as compradas entram no sorteio)
  if(petPhExpr !== '') return +petPhExpr;
  var agora = Date.now();
  if(agora - phAutoT > 400){ var pool = [2, 3, 0, 2, 3, 2, 3, 1].concat([4, 5, 6].filter(function(n){ return lojaTem('expr_' + n); })); phAutoV = pool[Math.floor(Math.random() * pool.length)]; }
  phAutoT = agora; return phAutoV;
};
// a sala do pet chega depois (pet-sala.js): isto entra quando ela carregar
petSalaAoCarregar(function(){
petPhUI = function(){
  function grp(label, campo, lista, cur){
    return '<div><span>' + escHtml(tr(label)) + '</span>' + lista.map(function(o){
      var nome = (campo === 'frame' && o[0] === 'estagio' && petPhMode === 'run') ? '🏆 ' + escHtml(tr('Rank')) : o[1] + ' ' + escHtml(tr(o[2]));
      var key = campo === 'pose' && o[3] ? 'pose_' + o[0] : (campo === 'expr' && lojaItem('expr_' + o[0])) ? 'expr_' + o[0] : '', trava = key && !lojaTem(key);
      return '<button type="button" data-f="' + campo + '" data-v="' + o[0] + '"' + (trava ? ' data-trava="' + key + '" class="phtrava"' : '') + ' aria-pressed="' + (cur === o[0]) + '">' + nome + (trava ? ' 🔒★' + lojaItem(key)[3] : '') + '</button>';
    }).join('') + '</div>';
  }
  petPhBox.innerHTML = (petPhMode === 'share' ? '' : grp('Moldura', 'frame', PET_PH_FRAMES, petPhFrame)) + grp('Pose', 'pose', PET_PH_POSES, petPhPose) + grp('Expressão', 'expr', PET_PH_EXPRS, petPhExpr) + '<p class="perfmsg" id="phLojaMsg" hidden></p>';
};
});
petPhBox.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-trava]'); if(!b) return;
  e.stopPropagation(); e.preventDefault();
  var it = lojaItem(b.dataset.trava), m = $('phLojaMsg');
  if(m && it){ m.textContent = '🔒 ' + tr('{item} está na lojinha do perfil (Montar Idol) por ★{n}.').replace('{item}', it[1] + ' ' + tr(it[2])).replace('{n}', it[3]); m.hidden = false; }
  beep(330, .08, 'triangle', .04);
}, true);

// ---------- Moon⭐Duo!: itens travados ----------

// ---------- Moon⭐Duo!: aviso para quem foi escolhido (1 por dia de cada jogador) ----------
var duoAvisoOv = document.createElement('div');
duoAvisoOv.className = 'ov duoavisoov'; duoAvisoOv.hidden = true;
duoAvisoOv.innerHTML = '<div class="panel duoavisop" role="dialog" aria-modal="true"><p class="duoavisolua" aria-hidden="true">🌙</p><h2 class="duotit" translate="no">Moon⭐Duo!</h2><p class="duoavisotxt" id="duoAvisoTxt"></p><div class="btns"><button type="button" class="btn" id="duoAvisoIr"></button><button type="button" class="btn alt" id="duoAvisoOk"></button></div></div>';
document.body.appendChild(duoAvisoOv);
duoAvisoOv.addEventListener('click', function(e){
  if(e.target.id === 'duoAvisoOk' || e.target === duoAvisoOv){ duoAvisoOv.hidden = true; return; }
  if(e.target.id === 'duoAvisoIr'){ duoAvisoOv.hidden = true; duoAbrir(duoAvisoNick); }
});


// ---------- Outdoors do Center Run: BRS48, grupo irmão SKU48 e fotos dos jogadores ----------
setTimeout(outdoorCarregar, 2500);

// ---------- Obstáculos da pista com visual novo (mesma caixa de colisão de antes) ----------

// ---------- Renomear o pet (no camarim) ----------
(function(){
  var nm = $('petNm'); if(!nm || !nm.parentNode) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'petren'; b.id = 'petRen'; b.textContent = '✏️';
  var box = document.createElement('span'); box.className = 'petrenbox'; box.hidden = true;
  box.innerHTML = '<input class="nick" id="petRenNome" maxlength="12" autocomplete="off"><button type="button" class="btn" id="petRenOk">✓</button>';
  nm.parentNode.insertBefore(b, nm.nextSibling); nm.parentNode.insertBefore(box, b.nextSibling);
  b.onclick = function(){ var p = petAtivo && petAtivo(); if(!p) return; b.title = tr('Renomear pet'); box.hidden = !box.hidden; if(!box.hidden){ var i = $('petRenNome'); i.value = p.nome || ''; i.placeholder = tr('Nome do pet'); i.focus(); i.select(); } };
  function salvar(){
    var p = petAtivo && petAtivo(), v = ($('petRenNome').value || '').replace(/\s+/g, ' ').trim().slice(0, 12); if(!p || !v) return;
    p.nome = v; petSave(true); box.hidden = true; petUI(); if(sfx.card) sfx.card();
    if(contaJ && typeof perfEnviar === 'function') try{ perfConferir(); perfEnviar(); }catch(e){}
  }
  $('petRenOk').onclick = salvar;
  $('petRenNome').addEventListener('keydown', function(e){ e.stopPropagation(); if(e.key === 'Enter') salvar(); if(e.key === 'Escape') box.hidden = true; });
})();

// ---------- Rodapé do site: aviso de direitos + logo do TsuLiPa ----------
(function(){
  var f = document.createElement('footer'); f.className = 'siterodape sitefoot';
  f.innerHTML = '<p class="sitedir" data-dir="1"></p><img class="logotsl footlogo" alt="TsuLiPa"><p class="sitedir2"><a href="privacidade.html" target="_blank" rel="noopener" data-dirpriv="1"></a> · <span translate="no">v3.0</span></p>';
  document.body.appendChild(f);
})();
function sitedirUI(){
  var ano = Math.max(2026, new Date().getFullYear());
  [].forEach.call(document.querySelectorAll('[data-dir]'), function(p){ p.textContent = '© ' + ano + ' TsuLiPa⭐World · ' + tr('Todos os direitos reservados.') + ' ' + tr('Proibido copiar ou redistribuir o jogo, a arte e os personagens sem autorização.'); });
  [].forEach.call(document.querySelectorAll('[data-dirpriv]'), function(a){ a.textContent = '🔐 ' + tr('Privacidade e segurança'); });
  [].forEach.call(document.querySelectorAll('.logotsl'), function(im){ if(!im.src) im.src = LOGO_TSL; });
}
sitedirUI();
if(typeof applyLang === 'function'){ var duoApplyLangOrig = applyLang; applyLang = function(){ var r = duoApplyLangOrig.apply(this, arguments); try{ sitedirUI(); }catch(e){} return r; }; }

window.TW_I18N.rows.moonDuoProfileLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

// ---------- Look atual no servidor (o Moon⭐Duo! mostra a roupa que cada um está vestindo) ----------
var lookUlt = '';
function lookSalvar(forcar, msgEl){
  if(!contaJ) return Promise.resolve(false);
  var lk = lookAtual(), j = JSON.stringify(lk);
  if(!forcar && j === lookUlt) return Promise.resolve(true);
  return contaRpc('salvar_look', { p_look: lk }).then(function(r){ if(r && r.ok) lookUlt = j; if(msgEl){ msgEl.textContent = r && r.ok ? '💾 ' + tr('Look salvo! É assim que você aparece no Moon⭐Duo!') : tr('Não deu para falar com o servidor. Tente de novo.'); msgEl.hidden = false; } return !!(r && r.ok); }).catch(function(){ return false; });
}
var lookSaveGate=twIntervaloVisivel(perfOv,function(){return !perfOv.hidden&&!!perfMeu;},function(){if(contaJ)lookSalvar();},30000); // salva look apenas enquanto o perfil próprio está aberto
perfOv.addEventListener('click', function(e){ if(e.target.id === 'perfLook'){ lookSalvar(true, $('perfLookMsg')); if(sfx.card) sfx.card(); } });
if(typeof perfFechar === 'function'){ var lookFecharOrig = perfFechar; perfFechar = function(){ var r = lookFecharOrig.apply(this, arguments); lookSalvar(); return r; }; $('perfX').onclick = perfFechar; }

// ---------- Acessórios comprados: opções liberadas no montador ----------
function acessoriosSync(){
  var s = $('cdet'); if(!s) return;
  [['coelho','Orelhas de coelho']].forEach(function(it){
    var o=s.querySelector('option[value="'+it[0]+'"]'),tem=lojaTem('det_'+it[0])||CU.det===it[0];
    if(tem&&!o){o=document.createElement('option');o.value=it[0];o.setAttribute('data-r','0');s.appendChild(o);}
    if(o)o.textContent=tr(it[1]);
    if(!tem&&o)o.remove();
  });
  ['tulipa','torrada'].forEach(function(k){var old=s.querySelector('option[value="'+k+'"]');if(old)old.remove();});
  var h=$('chat');if(!h)return;
  var palha=h.querySelector('option[value="palha"]'),temPalha=lojaTem('hat_palha')||CU.hat==='palha';
  if(temPalha&&!palha){palha=document.createElement('option');palha.value='palha';palha.setAttribute('data-r','0');h.appendChild(palha);}
  if(palha)palha.textContent=tr('Chapéu de Palha');
  if(!temPalha&&palha)palha.remove();
  var coroa=h.querySelector('option[value="tulipa"]'),temCoroa=lojaTem('det_tulipa')||CU.det==='tulipa';
  if(temCoroa&&!coroa){coroa=document.createElement('option');coroa.value='tulipa';coroa.setAttribute('data-r','0');h.appendChild(coroa);}
  if(coroa)coroa.textContent=tr('Coroa de Tulipas');
  if(!temCoroa&&coroa)coroa.remove();
  h.value=CU.det==='tulipa'?'tulipa':(CU.hat||'');
  var itens=$('acc');if(!itens)return;
  var torrada=itens.querySelector('option[value="torrada"]'),temTorrada=lojaTem('det_torrada')||CU.det==='torrada';
  if(temTorrada&&!torrada){torrada=document.createElement('option');torrada.value='torrada';itens.appendChild(torrada);}
  if(torrada)torrada.textContent='🍞 '+tr('Torrada');
  if(!temTorrada&&torrada)torrada.remove();
  itens.value=CU.det==='torrada'?'torrada':accSel;
}
acessoriosSync();
var acessoriosSyncGate=twIntervaloVisivel(perfOv,function(){return !perfOv.hidden&&!!perfMeu&&perfAba==='montar';},acessoriosSync,3000);

// ---------- Botão de som dentro do gacha e do Moon⭐Duo! ----------
(function(){ var p = duoOv.querySelector('.panel'); if(p){ var b = document.createElement('button'); b.type = 'button'; b.className = 'ovsom tw-window-control tw-window-sound'; b.setAttribute('data-som', '1'); p.insertBefore(b, p.firstChild); } })();
function ovSomUI(){ [].forEach.call(document.querySelectorAll('[data-som]'), function(b){ b.textContent = muted ? '🔇' : '🔊'; b.setAttribute('aria-label', tr(muted ? 'Som desligado' : 'Som ligado')); });if(muted&&typeof hubVozParar==='function')hubVozParar(); }
var muteSyncButton=document.getElementById('mute');if(muteSyncButton)muteSyncButton.addEventListener('click',ovSomUI);
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-som]'); if(!b) return; var m = $('mute'); if(m) m.click(); setTimeout(function(){if(!document.hidden&&!muted&&hubComecou&&hubTelaAberta())hubMusicaTocar();},60); });
ovSomUI();

// ---------- Estrela do título em SVG (no Android o emoji ficava torto) ----------
(function(){
  var n = 0;
  [].forEach.call(document.querySelectorAll('.hublogo .st, .logo b .st'), function(s){
    var id = 'tslst' + (n++);
    s.innerHTML = '<svg class="stsvg" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe46b"/><stop offset="1" stop-color="#f5a800"/></linearGradient></defs><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z" fill="url(#' + id + ')" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  });
})();

// ---------- Forçar tema: deixar claro que é só para você ----------
if(typeof temaAdminHtml === 'function'){ var temaAdmOrig = temaAdminHtml; temaAdminHtml = function(){ return temaAdmOrig() + '<small class="admnota">👁️ ' + escHtml(tr('Só você vê, e só nesta aba. Para todo mundo continua o tema da data. Volte em “Tema da data” para sair.')) + '</small>'; }; }

// (Lista "Online agora" removida: o Karaoke⭐Time! é solo, sem sala online)


window.TW_I18N.rows.miscStatusLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

// ---------- Login com Google direto no site (mostra "TsuLiPa⭐World" em vez do endereço do Supabase) ----------
var gisOv = document.createElement('div'); gisOv.className = 'ov gisov tw-window-overlay'; gisOv.hidden = true;
gisOv.innerHTML = '<div class="panel gisp" role="dialog" aria-modal="true" aria-labelledby="gisTit"><button type="button" class="perfx tw-window-control tw-window-close" id="gisX" aria-label="Fechar">✕</button><h2 id="gisTit"></h2><div id="gisBtn"></div><p class="perfmsg" id="gisMsg" hidden></p><p class="gisalt"><button type="button" class="lbn" id="gisAntigo"></button></p></div>';
document.body.appendChild(gisOv);
gisOv.addEventListener('click', function(e){ if(e.target.id === 'gisX' || e.target === gisOv) gisOv.hidden = true; if(e.target.id === 'gisAntigo'){ gisOv.hidden = true; _supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); } });
if(typeof contaEntrar === 'function'){ var contaEntrarOrig = contaEntrar; contaEntrar = function(){
  if(typeof twLinkGuardarLogin === 'function')twLinkGuardarLogin();
  if(GOOGLE_CLIENT_ID && typeof _supabase !== 'undefined' && _supabase && _supabase.auth && _supabase.auth.signInWithIdToken && window.crypto && crypto.subtle && contaSiteOk()) return gisEntrar();
  return contaEntrarOrig.apply(this, arguments);
}; }

// ---------- 🌟 Encontro do dia: 1 vez por dia, um membro aparece dançando com uma mensagem de força ----------
var encOv = document.createElement('div'); encOv.className = 'ov encov tw-window-overlay'; encOv.hidden = true;
encOv.innerHTML = '<div class="panel encp tw-window tw-window-surface" role="dialog" aria-modal="true" aria-labelledby="encTopo encNick"><button type="button" class="perfx tw-window-control tw-window-close" id="encX">✕</button><p class="enctopo" id="encTopo"></p>' +
  '<div class="encpalco"><canvas id="encCv" width="420" height="380" aria-hidden="true"></canvas><span class="encselo" id="encSelo"></span></div>' +
  '<div class="enchero"><i class="perfbr b1">✦</i><i class="perfbr b2">♡</i><i class="perfbr b3">✧</i><i class="perfbr b4">✦</i>' +
    '<b class="encnick" id="encNick"></b><span class="encchips"><span class="perfrk" id="encRk"></span><span class="perfoshi" id="encOshi" hidden></span></span><q class="perffrase encfala" id="encFala"></q></div>' +
  '<p class="enccoracoes" id="encCoracoes" hidden aria-hidden="true"></p><p class="encpremio" id="encPremio" hidden></p>' +
  '<div class="encbtns"><button type="button" class="btn" id="encDuo"></button><a class="btn alt" id="encFoto" href="#" download="encontro-do-dia.png"></a><button type="button" class="btn alt" id="encPerfil"></button></div></div>';
document.body.appendChild(encOv);
var encBtn = document.createElement('button'); encBtn.type = 'button'; encBtn.className = 'hubenc';
(function(){ var l = $('hubHojeLinha'); if(l) l.insertBefore(encBtn, l.firstChild); })();   // bloco "Hoje": Missões, Encontro do dia, Música da semana
$('encCv').addEventListener('pointerdown', function(e){
  if(!encDados) return;
  var cv = this, r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, i = 0, best = 9;
  encPos.forEach(function(p, k){ var dd = Math.abs(p - px); if(dd < best){ best = dd; i = k; } });
  encToque[i] = encT;
  var pessoa = [encDados].concat(Array.isArray(encDados.extras) ? encDados.extras : [])[i] || encDados, cor = encCoracao(encCorDe(pessoa)), n = encPos.length, esc = n === 3 ? .58 : n === 2 ? .7 : 1;
  for(var k = 0; k < 3; k++) encBolhas.push({ e: k === 1 ? '✨' : cor, x: cv.width * encPos[i] + (k - 1) * 22, y: cv.height * (1 - esc * .78), t0: encT + k * 4 });
  var base = [659, 784, 880][i % 3]; [[1, 0], [1.25, .07], [1.5, .14], [2, .22]].forEach(function(m){ beep(base * m[0], .12, 'triangle', .035, m[1]); });
});
encBtn.onclick = function(){
  var feito = encLer(); if(feito){ encMostrar(feito); return; }
  encBtn.disabled = true;
  if(contaJ){   // com conta: o servidor sorteia 1 vez por dia e guarda — o mesmo encontro em qualquer aparelho
    contaRpc('encontro_hoje', { p_falas: DUO_FALAS.length }).then(function(r){
      encBtn.disabled = false;
      if(!r || !r.nick || !r.avatar) return;
      encAbrirNovo({ dia: encHoje(), nick: r.nick, avatar: r.avatar, best: r.best, oshi: r.oshi, fala: DUO_FALAS[(+r.fala || 0) % DUO_FALAS.length],
        extras: (Array.isArray(r.extras) ? r.extras : []).map(function(o){ return { nick: o.nick, avatar: o.avatar }; }), premiado: !!r.premiado });
    }).catch(function(){ encBtn.disabled = false; });
    return;
  }
  contaRpc('outdoor_jogadores').then(function(L){   // sem conta: sorteio guardado só neste aparelho
    encBtn.disabled = false;
    L = (Array.isArray(L) ? L : []).filter(function(p){ return p && p.nick && p.avatar && (!contaJ || p.nick.toLowerCase() !== contaJ.nick.toLowerCase()); });
    if(!L.length) return;
    L = L.slice().sort(function(){ return Math.random() - .5; });
    var p = L[0], d = { dia: encHoje(), nick: p.nick, avatar: p.avatar, fala: DUO_FALAS[Math.floor(Math.random() * DUO_FALAS.length)] };
    d.best = p.best; d.oshi = p.oshi;
    var dsem = new Date(encHoje() + 'T12:00:00Z').getUTCDay(), nx = dsem === 2 ? 1 : dsem === 5 ? 2 : 0;   // terça: dupla do dia · sexta: trio do dia (Brasília)
    d.extras = L.slice(1, 1 + nx).map(function(o){ return { nick: o.nick, avatar: o.avatar }; });
    encAbrirNovo(d);
  }).catch(function(){ encBtn.disabled = false; });
};
encOv.addEventListener('click', function(e){
  if(e.target.id === 'encX' || e.target === encOv){ encOv.hidden = true; return; }
  if(e.target.id === 'encPerfil' && encDados){ encOv.hidden = true; perfAbrir(encDados.nick); }
  if(e.target.id === 'encDuo' && encDados){ encOv.hidden = true; duoAbrir(encDados.nick); }
  if(e.target.id === 'encFoto' && encDados){   // foto do momento exato da dança, em moldura de polaroid
    var src = $('encCv'), c = document.createElement('canvas'); c.width = 460; c.height = 560; var x = c.getContext('2d');
    x.fillStyle = '#fff7fc'; x.fillRect(0, 0, 460, 560);
    x.fillStyle = 'rgba(255,111,181,.10)'; for(var yy = 12; yy < 560; yy += 18) for(var xx = (yy / 18 % 2) * 9 + 6; xx < 460; xx += 18){ x.beginPath(); x.arc(xx, yy, 1.6, 0, 7); x.fill(); }
    x.drawImage(src, 20, 20, 420, 380);
    x.fillStyle = 'rgba(255,111,181,.55)'; x.save(); x.translate(230, 14); x.rotate(-.04); x.fillRect(-60, -10, 120, 24); x.restore();
    x.textAlign = 'center'; x.fillStyle = '#12365e'; x.font = '800 28px "M PLUS Rounded 1c",sans-serif'; x.fillText(encNomes(encDados), 230, 446, 410);
    x.fillStyle = '#ff6fb5'; x.font = '700 15px "M PLUS Rounded 1c",sans-serif'; x.fillText(tr(encDados.fala), 230, 478, 410);
    x.fillStyle = '#5b7fa6'; x.font = '600 12px "M PLUS Rounded 1c",sans-serif'; x.fillText(encHoje().split('-').reverse().join('/'), 230, 506);
    x.font = '500 11px "M PLUS Rounded 1c",sans-serif'; x.fillText('🌟 ' + tr('Encontro do dia') + ' · TsuLiPa⭐World', 230, 532);
    e.target.href = (window.twMarcaPng?window.twMarcaPng(c):c.toDataURL('image/png')); e.target.download = 'encontro-' + String(encDados.nick).replace(/[^\w-]+/g, '') + '.png';
    var fl = document.createElement('div'); fl.className = 'encflash'; $('encCv').parentNode.appendChild(fl); setTimeout(function(){ fl.remove(); }, 400);
    beep(1568, .05, 'square', .03); beep(2093, .08, 'triangle', .03, .05);
  }
});
encBtnUI();
var encBtnRefreshGate=twIntervaloVisivel(hubOv,function(){return !hubOv.hidden;},encBtnUI,60000);
if(typeof hubMontar === 'function'){ var encHubOrig = hubMontar; hubMontar = function(){ var r = encHubOrig.apply(this, arguments); encBtnUI(); return r; }; }
window.TW_I18N.rows.encounterLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

// ---------- Camarim aberto pela tela de início: aparece por cima dela e volta para ela ----------
// a sala do pet chega depois (pet-sala.js): isto entra quando ela carregar
petSalaAoCarregar(function(){
if(typeof petClose === 'function'){ var petCloseOrig = petClose; petClose = function(){ var r = petCloseOrig.apply(this, arguments); if(petVeioHub){ petVeioHub = false; hubMostrar(); } return r; }; $('petX').onclick = petClose;
$('petWindowClose').onclick = function(){ $('petX').click(); }; }
});

// o gacha e o Moon⭐Duo! tocam a música deles no lugar da música da tela de início
var ovHubTocarOrig = hubMusicaTocar;
hubMusicaTocar = function(){
  if(typeof gachaOv !== 'undefined' && !gachaOv.hidden) return ovMusicaTocar('gacha');
  if(typeof duoOv !== 'undefined' && !duoOv.hidden) return ovMusicaTocar('duo');
  ovMusicaParar(); return ovHubTocarOrig.apply(this, arguments);
};
var ovGachaFecharOrig = gachaFechar; gachaFechar = function(){ ovMusicaParar(); return ovGachaFecharOrig.apply(this, arguments); }; $('gachaX').onclick = gachaFechar;
var ovDuoFecharOrig = duoFechar; duoFechar = function(){ ovMusicaParar(); var r = ovDuoFecharOrig.apply(this, arguments); if(!duoVeioHub && !muted && hubComecou && !hubOv.hidden) hubMusicaTocar(); return r; };
document.addEventListener('visibilitychange',twMusicaPaginaVisibilidade);
window.addEventListener('pagehide',function(){hubVozParar();music(false);curT='';hubMusicaParar();ovMusicaParar();});
window.addEventListener('pageshow',twMusicaPaginaVisibilidade);


// --- Traduções de dicas (title/aria-label) que faltavam ---
window.TW_I18N.rows.pageHintLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
if(typeof applyLang === 'function'){ try{ applyLang(); ovSomUI(); }catch(e){} }

// --- MODERAÇÃO: completar as missões do dia e "Liberar tudo" (só para a conta de moderação) ---
(function(){   // com "Liberar tudo" ligado, todo item pago conta como seu
  var pt = perfTem; perfTem = function(){ return admLivre() || pt.apply(this, arguments); };
  var lt = lojaTem; lojaTem = function(){ return admLivre() || lt.apply(this, arguments); };
  var ld = perfLojaDono; perfLojaDono = function(){ return admLivre() ? PERF_LOJA.map(function(o){ return o[0]; }) : ld.apply(this, arguments); };
})();
if(typeof temaAdminHtml === 'function'){ var admToolsOrig = temaAdminHtml; temaAdminHtml = function(){
  return admToolsOrig() + '<button type="button" class="btn alt" data-admmis="1">🎯 ' + escHtml(tr('Completar missões do dia')) + '</button>' + admLivreBtn() +
    '<small class="admnota">🔓 ' + escHtml(tr('Liberar tudo: todas as roupas, poses, fundos, expressões e itens do Moon⭐Duo! ficam livres para você testar. Desligado, volta a valer só o que você comprou.')) + '</small>'; }; }
var hubMisUIOrig = hubMisUI;
hubMisUI = function(){ hubMisUIOrig.apply(this, arguments);
  if(!contaJ || !hubMisDados || !contaAdmin() || !hubMisDados.some(function(m){ return !m.feito; })) return;
  var box = $('hubMis'); if(box) box.insertAdjacentHTML('beforeend', '<button type="button" class="btn alt hubadmmis" data-admmis="1">🛡️ ' + escHtml(tr('Completar missões do dia')) + '</button>');
};
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-admmis]');
  if(b){ if(!contaAdmin()) return; b.disabled = true;
    contaRpc('admin_missoes_completar').then(function(r){
      b.disabled = false;
      if(r && r.ok){
        if(typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e2){} setBest(); }
        var msg = '🎯 ' + tr('Missões completas!') + (r.premio ? ' +★' + r.premio : '');
        if(typeof perfTopoMsg === 'function') perfTopoMsg(msg); b.textContent = msg; if(sfx.rank) sfx.rank();
        hubMisCarregar();
      }
    }).catch(function(){ b.disabled = false; });
    return;
  }
  if(e.target.closest && e.target.closest('#admLivre')){
    if(!contaAdmin()) return;
    var on = !admLivre(); try{ localStorage.setItem(ADM_LIVRE_KEY, on ? '1' : '0'); }catch(e3){}
    var lb = $('admLivre'); if(lb) lb.outerHTML = admLivreBtn();
    try{ perfLojaOpcoes(); }catch(e4){}
    if(typeof perfTopoMsg === 'function') perfTopoMsg(on ? '🔓 ' + tr('Liberar tudo: ligado') : '🔒 ' + tr('Liberar tudo: desligado'));
    beep(on ? 1175 : 660, .06, 'triangle', .04);
  }
});
window.TW_I18N.rows.adminActionLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

window.TW_I18N.rows.groupEncounterLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });

hubMostrar();
// Só mostra a página depois que a tela de início está pronta (sem piscar a versão antiga).
(function(){var s=document.getElementById('twAntiFlash');if(s)s.remove();})();
// ---- Palco animado da vitrine ----
(function(){   // tocar num Idol do palco abre o perfil; passar o mouse pausa
  var cv = $('hubIdolsCv'); if(!cv) return;
  cv.addEventListener('click', function(e){
    var n = hubIV.L.length; if(!n) return;
    var r = cv.getBoundingClientRect(), lx = (e.clientX - r.left) / (hubIV.k || 1), fixo = n * HUB_IV_CEL <= hubIV.w;
    var k = fixo ? Math.floor((lx - (hubIV.w - n * HUB_IV_CEL) / 2) / HUB_IV_CEL) : Math.floor((lx + hubIV.x) / HUB_IV_CEL), p = fixo ? (k >= 0 && k < n ? hubIV.L[k] : null) : hubIV.L[((k % n) + n) % n];   // mesma conta do desenho (parado e centralizado quando cabem todos)
    if(p) hubIdolsReage(p, hubIV.L.indexOf(p));
  });
  $('hubIdolsLista').addEventListener('click', function(e){ var b = e.target.closest('[data-hireage]'); if(b){ var p = hubIV.L[+b.dataset.hireage]; if(p) hubIdolsReage(p, +b.dataset.hireage); } });
  cv.addEventListener('mouseenter', function(){ hubIV.par = true; });
  cv.addEventListener('mouseleave', function(){ hubIV.par = false; });
  window.addEventListener('resize', function(){ hubIV.cw = 0; });
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){
    hubIV.vis=!!(es[0]&&es[0].isIntersecting&&es[0].intersectionRatio>0);
    if(hubIV.vis&&twAnimacaoVisivel(hubOv))hubIdolsLigar();else hubIdolsParar();
  },{threshold:0}).observe(cv);
})();
(function(){   // carrega junto com a tela de início
  var hm = hubMostrar;
  hubMostrar = function(){ hm.apply(this, arguments); hubIdolsLugar(); hubIdolsCarregar(); };
  hubIdolsLugar(); if(!hubOv.hidden) hubIdolsCarregar();
})();
window.TW_I18N.rows.seasonalThemeInfoLabels.forEach(function(t){ ['en', 'es', 'th', 'ja'].forEach(function(l, i){ if(DICT[l]) DICT[l][t[0]] = t[i + 1]; }); });
// --- FIM DA TELA DE INÍCIO E DOS TEMAS (V2.1.3) ---

var EXTRA_DICT = window.TW_I18N.tables.EXTRA_DICT_AVATAR;;
Object.keys(EXTRA_DICT).forEach(function(l){
  if(DICT[l]) Object.keys(EXTRA_DICT[l]).forEach(function(k){ DICT[l][k] = EXTRA_DICT[l][k]; });
});

// ================= CENTER⭐RUN! · TEMPORADA 2 =================
/* TsuLiPa⭐World — Center⭐Run! Temporada 2 (cenários, deslizar, combo, Coro, Corrida do dia).
 * Carregado depois do script principal do index.html. Envolve as funções do jogo
 * (spawn, update, draw, drawChar, obsDesenhar, reset, start, end, showLb) sem apagar nada:
 * na Rua da cidade a corrida continua exatamente como antes.
 */
try{ if(!window.__TW_TEST_STORAGE) window.__TW_TEST_STORAGE = window.localStorage; }catch(e){ window.__TW_TEST_STORAGE = { getItem:function(){ return null; }, setItem:function(){} }; }
// --- CENTER⭐RUN! · TEMPORADA 2 (V2.3) ---
// Progresso da história por cenários (mínimo 60s por cenário + cortina
// de palco sem pausar), abaixar/deslizar, obstáculos móveis com aviso,
// duas alturas no Dome, combo de estrelas, corredor de fãs, desafio
// de fim de cenário no ritmo da música, carta "Coro", Corrida do dia
// e insígnias + fundo "Dome" desbloqueáveis.
// ================================================================



var S2_DICT = window.TW_I18N.tables.S2_DICT;;
Object.keys(S2_DICT).forEach(function(l){
  if(DICT[l]) Object.keys(S2_DICT[l]).forEach(function(k){ DICT[l][k] = S2_DICT[l][k]; });
});

s2Load();

var S2_BONUS_LABELS = window.TW_I18N.locale.S2_BONUS_LABELS;;





var _s2OrigJump;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_s2OrigJump = jump;
jump = function(){
  // Durante o bônus, o comando rende ★ se correto E anima o pulo de verdade.
  if(s2Challenge && s2Challenge.active) s2BonusAction('jump');
  _s2OrigJump();
};
});

s2SetupUI();

// Teclado: Seta para baixo / S para abaixar e deslizar
document.addEventListener('keydown', function(e){
  if(e.repeat && s2Challenge && s2Challenge.active) return; // a nota exige nova tecla
  if(document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT')) return;
  if(e.code === 'ArrowDown' || e.code === 'KeyS'){
    if(state === 'play'){
      e.preventDefault();
      s2SlideTimer = 0;
      s2StartSlide(false);
    }
  }
});
document.addEventListener('keyup', function(e){
  if(e.code === 'ArrowDown' || e.code === 'KeyS'){
    s2SlideTimer = 0;
    s2StopSlide();
  }
});

// Swipe para baixo no palco (celular)
(function(){
  var sy = null, sx = null;
  var stg = $('stage');
  if(!stg) return;
  stg.addEventListener('touchstart', function(e){
    if(!e.touches || !e.touches[0]) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive:true });
  stg.addEventListener('touchmove', function(e){
    if(sy === null || !e.touches || !e.touches[0] || state !== 'play') return;
    var dy = e.touches[0].clientY - sy;
    var dx = Math.abs(e.touches[0].clientX - sx);
    if(dy > 24 && dy > dx){
      s2SlideTimer = 38;
      s2StartSlide(true);
      sy = null;
    }
  }, { passive:true });
  ['touchend','touchcancel'].forEach(function(ev){stg.addEventListener(ev,function(){sy=null;},{passive:true});});
})();


// Temporada 2: na Rua da cidade a corrida usa o spawn original (plateia, duplas de caixas…);
// nos outros cenários, os obstáculos próprios + a mesma plateia que vai se formando.
var _s2OrigSpawn;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_s2OrigSpawn = spawn;
spawn = function(){
  // Corredor seguro e cortina: sem obstáculos que impeçam a passagem.
  if((s2Challenge && s2Challenge.active) || s2Curtain){
    nextX = Math.max(nextX, W + Math.max(460, sp * 48));
    return;
  }
  var st = S2_STAGES[s2StageIdx] || S2_STAGES[0];
  var desafio = s2Challenge && s2Challenge.active && s2Challenge.left > 0;
  if(st.id === 'rua' && !desafio) return _s2OrigSpawn();
  var x0 = nextX; s2SpawnStage();
  if(!desafio && typeof fans !== 'undefined') s2Plateia(x0, nextX - x0);
};
});

// Desenho dos obstáculos: cabo, caixa de som e lightstick mantêm o visual original do jogo;
// os novos da Temporada 2 usam o desenho abaixo.
var _s2OrigObs;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_s2OrigObs = obsDesenhar;
obsDesenhar = function(o){
  if(o.k === 'cable' || o.k === 'speaker' || o.k === 'stick'){
    _s2OrigObs(o);
    if(o.challenge){ g.save(); g.fillStyle = '#ffe14d'; g.font = '800 12px "M PLUS Rounded 1c",sans-serif'; g.textAlign = 'center'; g.fillText('♪', o.x + o.w / 2, o.y - 6); g.restore(); }
    return;
  }
  s2ObsNovo(o);
};
});





// Empacota reset(), update(), draw() e showLb() preservando toda a lógica original
var _origReset = reset;
reset = function(){
  _origReset();
  s2ResetHook();
};

var _origStart = start;
start = function(e){
  _origStart(e);
  s2ShowSlideButton();
};
// Os handlers foram ligados antes do wrapper: devem chamar a versão atualizada.
(function(){   // "✏️ Montar visual": recolhido por padrão para o JOGAR ficar à vista; a escolha fica no aparelho
  var bt = $('custToggle'), box = $('custBox'); if(!bt || !box) return;
  function aplicar(aberto){ box.hidden = !aberto; bt.setAttribute('aria-expanded', String(aberto)); bt.classList.toggle('on', aberto);
    if(aberto && window.TW_CHARMAKER && typeof TW_CHARMAKER.atualizar === 'function') try{ TW_CHARMAKER.atualizar(); }catch(e){} }
  var ini = false; try{ ini = localStorage.getItem('brs48cr_montar_aberto') === '1'; }catch(e){}
  aplicar(ini);
  bt.addEventListener('click', function(){ var ab = box.hidden; aplicar(ab); try{ localStorage.setItem('brs48cr_montar_aberto', ab ? '1' : '0'); }catch(e){} if(typeof beep === 'function') beep(ab ? 988 : 660, .05, 'triangle', .04); if(ab) box.scrollIntoView({behavior:'smooth', block:'nearest'}); });
})();
$('play').onclick = start;
$('again').onclick = start;
// JOGAR antes de a corrida terminar de baixar: espera ela chegar e começa (nunca joga com a corrida pela metade)
(function(){ var semCorrida = start;
  start = function(e){
    if(TW_CORRIDA_PRONTA) return semCorrida.apply(this, arguments);
    if(e && e.preventDefault) e.preventDefault();
    twCorridaCarregar().then(function(){ start(e); }).catch(function(){});
  };
  $('play').onclick = start; $('again').onclick = start;
})();

var _origEnd;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_origEnd = end;
end = function(impacto){
  if($('sb')) $('sb').style.display = 'none';
  // Se estava na Corrida do Dia, salva no ranking da Corrida do Dia
  if(s2DailyMode && !isTestGame){
    var s = Math.floor(score), rId = rankOf(s);
    var nomeDigitado = (nick || '').trim().toLowerCase();
    if(nomeDigitado !== 'tsuadmin'){
      var row = { name: nick || 'Anônimo', score: s, rankId: rId, char: CH[sel].n, t: Date.now() };
      try{
        var curD = JSON.parse(window.__TW_TEST_STORAGE.getItem(S2_DAILY_LB_KEY) || 'null');
        if(!curD || curD.d !== (s2DailyRunDate||dk())) curD = { d: s2DailyRunDate||dk(), rows: [] };
        curD.rows = s2DailyBestRows(curD.rows, row);
        window.__TW_TEST_STORAGE.setItem(S2_DAILY_LB_KEY, JSON.stringify(curD));
      }catch(e){}
    }
  }
  _origEnd(impacto);
  // O chorinho da colisão fica só no jogo (s2HitEmotion); o cartão e o pôster do Fim do show
  // mantêm a expressão de exprFinal (feliz, piscadinha ou tristinha conforme a pontuação).
};
});

var _origUpdate;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_origUpdate = update;
$('crPraticaBt').onclick=function(){crPraticaComecar(false);};
$('crPraticaPista').onclick=function(){crPraticaComecar(true);};
$('crPraticaSair').onclick=function(){crPraticaTerminar(false);};
crDesafioBotoes();$('crDesafioMenu').hidden=false;
$('crDesafioMenu').onclick=$('crDesafioFim').onclick=function(){crPraticaComecar('desafio');};
update = function(dt){
  if(crPratica){crPraticaQuadro(dt);return;}
  s2StageFrames += dt;
  s2DeslizeQuadro(dt);

  // Registra estrelas antes do frame para detectar estrelas perdidas ou coletadas
  var prevStars = stars;
  var prevShield = shield;
  var hadUncollectedStarNearLeft = items.some(function(it){ return !it.got && it.k === 'star' && it.x <= 2; });

  // Obstáculos que andam (carrinho de maquiagem e câmera em trilho) e esteira que empurra
  obs.forEach(function(o){
    if(o.mv){
      var spdMod = rankI >= 7 ? (1 + 0.35 * Math.sin(frame * 0.08)) : 1;
      o.x += o.mv * spdMod * dt;
    }
    if(o.push && Math.abs((P.x + P.w/2) - (o.x + o.w/2)) < o.w/2 + 12 && Math.abs((P.y + P.h) - GY) < 8){
      score += 0.25 * dt;
    }
  });

  // Marca cartas 'coro' antes do _origUpdate para interceptar coleta
  items.forEach(function(it){
    if(it.k === 'card' && it.ct === 'coro') it._isCoro = true;
    if(it.k === 'star' && it.upper) it._isUpper = true;
  });

  _origUpdate(dt);
  if(state !== 'play') return;
  if(shield < prevShield) s2HitEmotion = 72;
  if(s2HitEmotion > 0) s2HitEmotion = Math.max(0,s2HitEmotion-dt);

  // Verifica se perdeu estrela pela esquerda ou tomou dano no escudo → reseta Combo
  if(hadUncollectedStarNearLeft || shield < prevShield){
    s2Combo = 0;
    if(s2Challenge && s2Challenge.active && shield < prevShield) s2Challenge.clean = false;
  }

  // Se pegou estrelas neste frame, atualiza Combo e aplica multiplicador x2 / x3 + bônus de 2º andar no Dome!
  var gainedStars = stars - prevStars;
  if(gainedStars > 0){
    s2Combo += gainedStars;
    if(s2Combo > s2MaxCombo) s2MaxCombo = s2Combo;
    var mult = s2Combo >= 25 ? 3 : s2Combo >= 10 ? 2 : 1;
    if(mult > 1){
      var extra = CFG.STAR * (mult - 1) * gainedStars;
      score += extra;
    }
  }

  // Verifica se alguma carta "Coro" ou estrela do 2º andar foi coletada
  items.forEach(function(it){
    if(it.got && it._isCoro && !it._coroTriggered){
      it._coroTriggered = true;
      var plist = (window.collectedPartners && window.collectedPartners.length)
        ? window.collectedPartners.slice()
        : [getPartner(sel)];
      s2Coro = { t: 480, partners: plist };
      toast = '🎶 ' + tr('Coro! Parceiras na frente!');
      toastT = 110;
    }
    if(it.got && it._isUpper && !it._upperBonus){
      it._upperBonus = true;
      score += CFG.STAR; // dobra o valor da estrela no 2º andar do Dome
    }
  });

  // Atualiza poder da carta "Coro" (parceiras na frente coletam estrelas automaticamente por 8s)
  if(s2Coro && s2Coro.t > 0){
    s2Coro.t -= dt;
    var frontX = P.x + 115;
    items.forEach(function(it){
      if(!it.got && it.k === 'star' && it.x < frontX + 45 && it.x > P.x - 10){
        var dx = frontX - it.x, dy = (GY - 34) - it.y, d = Math.hypot(dx, dy) || 1;
        it.x += (dx / d) * 11 * dt;
        it.y += (dy / d) * 11 * dt;
        if(d < 22){
          it.got = true;
          var v = CFG.STAR * (s2Combo >= 25 ? 3 : s2Combo >= 10 ? 2 : 1);
          score += v; stars++; s2Combo++;
          pops.push({ x:it.x, y:it.y, t:0, s:'+' + v });
          sfx.star();
        }
      }
    });
    if(s2Coro.t <= 0) s2Coro = null;
  }

  // Atualiza Plataformas de 2 alturas no Dome
  for(var pi = s2Platforms.length - 1; pi >= 0; pi--){
    var pl = s2Platforms[pi];
    pl.x -= sp * dt;
    // Se a Idol está caindo em cima da plataforma do 2º andar, pousa nela!
    if(P.vy >= 0 && P.x + P.w - 6 > pl.x && P.x + 6 < pl.x + pl.w){
      var feet = P.y + P.h;
      if(feet >= pl.y - 4 && feet <= pl.y + 14){
        P.y = pl.y - P.h;
        P.vy = 0;
        P.air = false;
      }
    }
    if(pl.x + pl.w < -40) s2Platforms.splice(pi, 1);
  }

  // Atualiza Corredor de Fãs (High-Five ao encostar!)
  for(var fi = s2FanRows.length - 1; fi >= 0; fi--){
    var fn = s2FanRows[fi];
    fn.x -= sp * dt;
    if(!fn.hi5 && Math.abs((P.x + P.w/2) - (fn.x + 10)) < 22 && (P.y + P.h) >= GY - 28){
      fn.hi5 = true;
      stars += 1;
      score += 40;
      pops.push({ x:fn.x, y:fn.y - 10, t:0, s:'🤚+40 ★1' });
      beep(1175, .05, 'triangle', .04);
    }
    if(fn.x < -40) s2FanRows.splice(fi, 1);
  }

  // Progressão: exige pontuação E 60 segundos no cenário; nenhum desafio bloqueia.
  if(!s2ForcedStage && !s2Curtain){
    var eligibleIdx=s2TargetStageByScore(score);
    if(eligibleIdx>s2StageIdx && s2StageFrames>=S2_MIN_FRAMES){
      if(!s2Challenge){
        s2Challenge={active:true,nextIdx:s2StageIdx+1,elapsed:0,beat:0,hits:0,pressed:false,hitsMask:[false,false,false,false,false],flash:0};
        obs=[]; // corredor de bônus seguro: sem obstáculos obrigatórios
        s2Sliding=false;s2SlideTimer=0;
        nextX=Math.max(nextX,W+460);
        toast='🌈 ✨ Bônus de passagem!';toastT=85;
      }else if(s2Challenge.active){
        s2Challenge.elapsed+=dt;
        if(s2Challenge.flash>0)s2Challenge.flash=Math.max(0,s2Challenge.flash-dt);
        var beat=Math.floor(s2Challenge.elapsed/S2_BONUS_BEAT_FRAMES);
        if(beat>=5){
          s2Challenge.active=false;
          s2Sliding=false; s2SlideTimer=0; // transição não herda pose de slide
          s2Curtain={phase:'close',p:0,nextIdx:s2Challenge.nextIdx};
          toast='✨ '+tr(S2_STAGES[s2Challenge.nextIdx].nome)+'!';toastT=90;
          sfx.rank();
        }else if(beat!==s2Challenge.beat){
          s2Challenge.beat=beat;
          s2Challenge.pressed=false;
        }
      }
    }
  }

  // Animação da Cortina de Palco sem pausar a corrida
  if(s2Curtain){
    if(s2Curtain.phase === 'close'){
      s2Curtain.p += 0.045 * dt;
      if(s2Curtain.p >= 1){
        s2Curtain.p = 1;
        s2StageIdx = s2Curtain.nextIdx;
        s2StageFrames = 0;
        s2Challenge = null;
        // Limpa obstáculos próximos para transição justa ao abrir a cortina
        obs = obs.filter(function(o){ return o.x > W + 80; });
        s2UnlockStage(s2StageIdx);
        s2Curtain.phase = 'open';
      }
    } else {
      s2Curtain.p -= 0.045 * dt;
      if(s2Curtain.p <= 0){
        s2Curtain = null;
      }
    }
  }
};
});

// Empacota drawChar para pose de deslizar e draw() para cenários da Temporada 2
var _origDrawChar = drawChar;
drawChar = function(c, x, y, run, expr, isPartner){
  if(!isPartner && state === 'play' && s2Sliding && !perfCharPortrait && !(s2DrawingRunChar && s2HitEmotion>0)){
    g.save();
    g.translate(x + 15, y + 26);
    g.rotate(-0.28);
    g.scale(1.08, 0.72);
    g.translate(-(x + 15), -(y + 44));
    _origDrawChar(c, x, y, run, 2, isPartner);
    g.restore();
    return;
  }
  _origDrawChar(c, x, y, run, expr, isPartner);
};

var _origDraw;   // a corrida chega depois (centerrun-corrida.js): o invólucro entra quando ela carregar
twCorridaAoCarregar(function(){
_origDraw = draw;
draw = function(){
  _origDraw();
  if(typeof temaAtual === 'function' && temaAtual() === 'halloween')s2DrawSeasonOverlay();
  s2DrawForeground();
};
});

// Suporte à aba "Dia Fixo" (daily_run) no showLb
var _origShowLb = showLb;
showLb = function(el){
  if(tab === 'daily_run'){
    [].forEach.call(document.querySelectorAll('.tabs button'), function(b){
      b.setAttribute('aria-pressed', b.dataset.t === tab);
    });
    var rows = [];
    try{
      var savedD = JSON.parse(window.__TW_TEST_STORAGE.getItem(S2_DAILY_LB_KEY) || 'null');
      if(savedD && savedD.d === dk() && Array.isArray(savedD.rows)) rows = s2DailyBestRows(savedD.rows);
    }catch(e){}
    if(!rows.length){
      el.innerHTML = '<li class="empty">' + escHtml(tr('Ninguém no ranking ainda. Seja a primeira pessoa!')) + '</li>';
      return;
    }
    el.innerHTML = rows.slice(0, 10).map(function(r, i){
      var rk = RANKS[r.rankId !== undefined ? r.rankId : rankOf(r.score || 0)][1];
      return '<li><span><b>#' + (i + 1) + '</b> ' + escHtml(r.name) + ' <small>(' + escHtml(tr(rk)) + ')</small></span><strong>' + r.score + '</strong></li>';
    }).join('');
    return;
  }
  _origShowLb(el);
};




try{ Object.defineProperty(window, 'contaJ', { get:function(){ return contaJ; }, configurable:true }); }catch(e){}   // scripts de fora (cadeado dos cards) leem o login real
applyLang();

(function twAnimationVisibilityLifecycle(){
 function sl(id,el,on,fn){var v=!!on&&!!el&&twAnimacaoVisivel(el);if(v&&!id)return requestAnimationFrame(fn);if(!v&&id){cancelAnimationFrame(id);return 0;}return id;}
 function sync(){
  if(twIndex2BaseFramesPaused())twIndex2PauseBaseFrames();
  else twIndex2ResumeBaseFrames();
  hubAnim=sl(hubAnim,hubOv,!hubOv.hidden,hubLoop);
  gachaAnim=sl(gachaAnim,gachaOv,!gachaOv.hidden,gachaLoop);
  duoAnim=sl(duoAnim,$('duoCv'),!!duoGu&&!$('duoPalco').hidden,duoLoop);
  aniverAnim=sl(aniverAnim,$('aniverFx'),!aniverOv.hidden,aniverLoop);
  encAnim=sl(encAnim,$('encCv'),!!encDados,encLoop);
  petRaf=sl(petRaf,$('petov'),!!petOpen,typeof petLoop==='function'?petLoop:null);
  perfAnimId=sl(perfAnimId,$('perfGenCv'),!!perfMeu&&(perfAba==='montar'||perfAba==='estudio')&&typeof perfAnimar==='function',typeof perfAnimar==='function'?perfAnimar:null);
  if(hubIV&&hubIV.vis&&twAnimacaoVisivel(hubOv))hubIdolsLigar();else hubIdolsParar();
  twPreviewEnviarVisibilidadeIframe(!!twPreviewJogoAnterior&&twAnimacaoVisivel($('twPreviewJogo')));
 }
 var scheduled=false;
 function schedule(){
  twOverlayInvalidar();
  if(scheduled)return;scheduled=true;
  requestAnimationFrame(function(){scheduled=false;sync();});
 }
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','open']});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',function(){twOverlayInvalidar();sync();});
 window.addEventListener('message',function(e){if(e.source===window.parent&&e.data&&e.data.type==='tsulipa-motion-state')schedule();});
 window.addEventListener('pagehide',function(){
  twIndex2PauseBaseFrames();
  hubAnim=sl(hubAnim);gachaAnim=sl(gachaAnim);duoAnim=sl(duoAnim);aniverAnim=sl(aniverAnim);encAnim=sl(encAnim);petRaf=sl(petRaf);perfAnimId=sl(perfAnimId);
  hubIdolsParar();
  twPreviewEnviarVisibilidadeIframe(false);
 });
 window.addEventListener('scroll',schedule,true);
 window.addEventListener('resize',schedule);
 sync();
})();
/* fim do antigo invólucro */
