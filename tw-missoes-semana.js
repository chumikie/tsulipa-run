/* TsuLiPa⭐World · Missões da semana (30/11/2026).
   Toda segunda (0h de Brasília) saem 3 missões maiores que as do dia, uma de cada tipo: jogar bastante, jogar bem e
   cuidar. O prêmio é comidinha para o pet (vai para a lancheira do Backstage⭐Pet!, a mesma do presente do dia),
   e fechar as 3 dá um Tiramisu a mais. Nada de estrela: as missões do dia e a economia de ★ continuam iguais.
   Só conta jogo confirmado pelo servidor (os mesmos avisos que movem o Humor e o bico do bairro), mais o
   "Metas da corrida completas!" do Center⭐Run!. Fica neste aparelho, por conta (tw_missoes_semana_v1).
   30/11/2026 (servidor): com a proposta 20261130_semana_herbario_insignias.sql aplicada, a lista, o progresso e o
   "já pegou" vêm de public.missoes_semana (contados nos registros que os jogos já gravam, em qualquer aparelho) e pegar
   passa por public.missoes_semana_pegar. Sem a função no banco (PGRST202), segue o modo do aparelho de antes.
   API: window.TW_MISSOES_SEMANA = {estado, pegar, itemHtml}. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_MISSOES_SEMANA) return;
  var CHAVE = 'tw_missoes_semana_v1';
  var JOGOS = ['run', 'karaoke', 'sora', 'cafe', 'handshake', 'studio', 'bloom', 'battle', 'gacha', 'duo'];
  // [chave, grupo, meta, como conta, prêmio [comida, qtd]]
  var M = {
    corra10:  ['A', 10, {ev:'run'},                 ['dango', 2]],
    jogos5:   ['A', 5,  {distintos:true},           ['dango', 2]],
    cante4:   ['A', 4,  {ev:'karaoke'},             ['dango', 2]],
    metas3:   ['B', 2,  {metas:true},               ['redvelvet', 1]],
    cafe8:    ['B', 8,  {ev:'cafe'},                ['redvelvet', 1]],
    battle4:  ['B', 4,  {ev:'battle'},              ['redvelvet', 1]],
    jardim4:  ['C', 4,  {dias:'bloom'},             ['gyoza', 3]],
    studio3:  ['C', 3,  {ev:'studio'},              ['gyoza', 3]],
    coracao5: ['C', 5,  {ev:'coracao'},             ['gyoza', 3]]
  };
  var BONUS = ['tiramisu', 1];
  var TX = {
    tit:{pt:'Missões da semana',en:'Weekly missions',es:'Misiones de la semana',id:'Misi mingguan',th:'ภารกิจประจำสัปดาห์',ja:'今週のミッション'},
    corra10:{pt:'Termine {n} corridas no Center⭐Run!',en:'Finish {n} Center⭐Run! races',es:'Termina {n} carreras en Center⭐Run!',id:'Selesaikan {n} lari di Center⭐Run!',th:'วิ่ง Center⭐Run! ให้จบ {n} รอบ',ja:'Center⭐Run!を{n}回完走'},
    jogos5:{pt:'Jogue {n} jogos diferentes',en:'Play {n} different games',es:'Juega {n} juegos diferentes',id:'Mainkan {n} game berbeda',th:'เล่นเกมต่างกัน {n} เกม',ja:'違うゲームを{n}種類遊ぶ'},
    cante4:{pt:'Cante {n} músicas no Karaoke⭐Time!',en:'Sing {n} songs in Karaoke⭐Time!',es:'Canta {n} canciones en Karaoke⭐Time!',id:'Nyanyikan {n} lagu di Karaoke⭐Time!',th:'ร้อง {n} เพลงใน Karaoke⭐Time!',ja:'Karaoke⭐Time!で{n}曲歌う'},
    metas3:{pt:'Feche as 3 metas de uma corrida {n} vezes',en:'Clear all 3 goals of a race {n} times',es:'Cumple las 3 metas de una carrera {n} veces',id:'Selesaikan 3 target dalam satu lari {n} kali',th:'ทำเป้าหมายครบ 3 ข้อในรอบเดียว {n} ครั้ง',ja:'1回のレースで3つの目標を達成×{n}'},
    cafe8:{pt:'Sirva {n} pedidos certos no Happy⭐Cafe!',en:'Serve {n} correct orders at Happy⭐Cafe!',es:'Sirve {n} pedidos correctos en Happy⭐Cafe!',id:'Sajikan {n} pesanan benar di Happy⭐Cafe!',th:'เสิร์ฟออร์เดอร์ถูก {n} ครั้งที่ Happy⭐Cafe!',ja:'Happy⭐Cafe!で正しい注文を{n}回出す'},
    battle4:{pt:'Faça {n} partidas no Idol⭐Battle!',en:'Play {n} Idol⭐Battle! matches',es:'Juega {n} partidas en Idol⭐Battle!',id:'Main {n} pertandingan Idol⭐Battle!',th:'เล่น Idol⭐Battle! {n} แมตช์',ja:'Idol⭐Battle!を{n}回プレイ'},
    jardim4:{pt:'Cuide do Bloom⭐Garden! em {n} dias',en:'Tend Bloom⭐Garden! on {n} days',es:'Cuida el Bloom⭐Garden! {n} días',id:'Rawat Bloom⭐Garden! selama {n} hari',th:'ดูแล Bloom⭐Garden! {n} วัน',ja:'Bloom⭐Garden!を{n}日お世話する'},
    studio3:{pt:'Tire {n} fotos no Photo⭐Studio!',en:'Take {n} photos in Photo⭐Studio!',es:'Toma {n} fotos en Photo⭐Studio!',id:'Ambil {n} foto di Photo⭐Studio!',th:'ถ่ายรูป {n} รูปใน Photo⭐Studio!',ja:'Photo⭐Studio!で{n}枚撮る'},
    cafe3:{pt:'Jogue o Happy⭐Cafe! em {n} dias',en:'Play Happy⭐Cafe! on {n} days',es:'Juega Happy⭐Cafe! {n} días',id:'Main Happy⭐Cafe! selama {n} hari',th:'เล่น Happy⭐Cafe! {n} วัน',ja:'Happy⭐Cafe!を{n}日プレイ'},
    hand3:{pt:'Jogue o Handshake⭐Event! em {n} dias',en:'Play Handshake⭐Event! on {n} days',es:'Juega Handshake⭐Event! {n} días',id:'Main Handshake⭐Event! selama {n} hari',th:'เล่น Handshake⭐Event! {n} วัน',ja:'Handshake⭐Event!を{n}日プレイ'},
    duo4:{pt:'Faça {n} cenas no Moon⭐Duo!',en:'Make {n} Moon⭐Duo! scenes',es:'Haz {n} escenas en Moon⭐Duo!',id:'Buat {n} adegan Moon⭐Duo!',th:'ทำฉาก Moon⭐Duo! {n} ฉาก',ja:'Moon⭐Duo!で{n}シーン'},
    coracao5:{pt:'Dê {n} corações em perfis',en:'Give {n} hearts on profiles',es:'Da {n} corazones en perfiles',id:'Beri {n} hati di profil',th:'ให้หัวใจ {n} ดวงในโปรไฟล์',ja:'プロフィールにハートを{n}回'},
    pegar:{pt:'Pegar',en:'Collect',es:'Recoger',id:'Ambil',th:'รับ',ja:'受け取る'},
    pegou:{pt:'{q} {c} foram para a lancheira do pet!',en:'{q} {c} went to your pet’s lunchbox!',es:'¡{q} {c} fueron a la lonchera de la mascota!',id:'{q} {c} masuk ke kotak bekal peliharaan!',th:'{q} {c} เข้ากล่องอาหารของสัตว์เลี้ยงแล้ว!',ja:'{c}×{q}がペットのお弁当箱に入ったよ！'},
    bonus:{pt:'As 3 da semana: +1 {c}',en:'All 3 this week: +1 {c}',es:'Las 3 de la semana: +1 {c}',id:'Ketiganya minggu ini: +1 {c}',th:'ครบ 3 ข้อสัปดาห์นี้: +1 {c}',ja:'今週3つ全部：{c}+1'},
    semPet:{pt:'Adote um pet no Camarim para receber as comidinhas.',en:'Adopt a pet in the Dressing Room to get the snacks.',es:'Adopta una mascota en el Camerino para recibir los bocaditos.',id:'Adopsi peliharaan di Ruang Ganti untuk menerima camilannya.',th:'รับเลี้ยงสัตว์ในห้องแต่งตัวก่อนเพื่อรับขนม',ja:'楽屋でペットを迎えるとおやつを受け取れます。'},
    ate:{pt:'até domingo',en:'until Sunday',es:'hasta el domingo',id:'sampai Minggu',th:'ถึงวันอาทิตย์',ja:'日曜まで'}
  };
  var COMIDA = {
    dango:{pt:'Dango',en:'Dango',es:'Dango',id:'Dango',th:'ดังโงะ',ja:'だんご',emo:'🍡'},
    redvelvet:{pt:'Bolo red velvet',en:'Red velvet cake',es:'Pastel red velvet',id:'Kue red velvet',th:'เค้กเรดเวลเวท',ja:'レッドベルベットケーキ',emo:'🍰'},
    gyoza:{pt:'Gyoza',en:'Gyoza',es:'Gyoza',id:'Gyoza',th:'เกี๊ยวซ่า',ja:'ぎょうざ',emo:'🥟'},
    tiramisu:{pt:'Tiramisu',en:'Tiramisu',es:'Tiramisú',id:'Tiramisu',th:'ทีรามิสุ',ja:'ティラミス',emo:'🍮'}
  };
  function L(){ return typeof LANG === 'string' && TX.tit[LANG] ? LANG : 'pt'; }
  function t(k, o){ var s = TX[k][L()] || TX[k].pt; if(o) Object.keys(o).forEach(function(c){ s = s.split('{' + c + '}').join(o[c]); }); return s; }
  function comida(k){ var c = COMIDA[k]; return c.emo + ' ' + (c[L()] || c.pt); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function hojeBR(){ return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); }
  function semana(){   // segunda-feira da semana (Brasília)
    var dt = new Date(Date.now() - 3 * 36e5), dia = (dt.getUTCDay() + 6) % 7; dt.setUTCDate(dt.getUTCDate() - dia);
    return dt.toISOString().slice(0, 10);
  }
  function hash(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dono(){
    if(typeof contaJ === 'undefined' || !contaJ) return '';
    return typeof petPhoneContaChave === 'function' ? String(petPhoneContaChave() || '') : String(contaJ.id || contaJ.nick || '');
  }
  // As 3 da semana: uma de cada grupo, sorteadas pela semana e pela conta (cada pessoa tem as suas, fixas na semana).
  function sorteio(sem, quem){
    return ['A', 'B', 'C'].map(function(g, i){
      var op = Object.keys(M).filter(function(k){ return M[k][0] === g; });
      return op[hash(sem + '|' + quem + '|' + i) % op.length];
    });
  }
  function tudo(){ try{ var o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
  function ler(){
    var quem = dono(); if(!quem) return null;
    var o = tudo(), e = o[quem], sem = semana();
    if(!e || e.semana !== sem) e = {semana:sem, lista:sorteio(sem, quem), prog:{}, jogos:[], dias:[], pegou:{}, bonus:false};
    return e;
  }
  function salvar(e){ var quem = dono(); if(!quem || !e) return; var o = tudo(); o[quem] = e; try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(err){} }
  function progresso(e, k){
    var r = M[k][2];
    if(r.distintos) return e.jogos.length;
    if(r.dias) return e.dias.length;
    return +e.prog[k] || 0;
  }
  function feita(e, k){ return progresso(e, k) >= M[k][1]; }
  function redesenhar(){ try{ w.dispatchEvent(new Event('tw-semana')); }catch(err){} }
  function registrar(ev, metas){
    var e = ler(); if(!e) return;
    var antes = e.lista.map(function(k){ return feita(e, k); }), mudou = false;
    e.lista.forEach(function(k){
      var r = M[k][2];
      if(metas){ if(r.metas){ e.prog[k] = (+e.prog[k] || 0) + 1; mudou = true; } return; }
      if(r.distintos && JOGOS.indexOf(ev) >= 0 && e.jogos.indexOf(ev) < 0){ e.jogos.push(ev); mudou = true; }
      else if(r.dias === ev && e.dias.indexOf(hojeBR()) < 0){ e.dias.push(hojeBR()); mudou = true; }
      else if(r.ev === ev){ e.prog[k] = (+e.prog[k] || 0) + 1; mudou = true; }
    });
    if(!mudou) return;
    salvar(e); redesenhar();
    e.lista.forEach(function(k, i){ if(!antes[i] && feita(e, k)) aviso('✅ ' + t(k, {n:M[k][1]})); });
  }
  // ── modo servidor ──
  var srv = null, srvT = 0, srvIndisp = false, srvPedindo = false, srvTimer = 0;
  function rpcOk(){ return typeof contaRpc === 'function' && typeof contaJ !== 'undefined' && contaJ && !srvIndisp; }
  function carregarSrv(forcar){
    if(!rpcOk() || srvPedindo || (!forcar && srv && Date.now() - srvT < 60e3)) return;
    srvPedindo = true;
    contaRpc('missoes_semana').then(function(r){ srvPedindo = false; if(r && r.ok && Array.isArray(r.lista)){ srv = r; srvT = Date.now(); redesenhar(); } })
      .catch(function(e){ srvPedindo = false; if(e && e.code === 'PGRST202'){ srvIndisp = true; redesenhar(); } });
  }
  function srvDepois(){ clearTimeout(srvTimer); srvTimer = setTimeout(function(){ carregarSrv(true); }, 1500); }
  function aviso(txt){ try{ if(w.TW_CELULAR && TW_CELULAR.toast) return TW_CELULAR.toast(txt, '🗓️'); }catch(err){} try{ if(typeof toast === 'function') toast(txt); }catch(err){} }
  function pet(){ if(typeof w.petLoad !== 'function' || typeof w.petAtivo !== 'function') return null; w.petLoad(); return w.petAtivo() ? w.petData : null; }
  function dar(pd, k, q){ pd.inv = pd.inv || {}; pd.inv[k] = (+pd.inv[k] || 0) + q; }
  function pegarSrv(k){
    var pd = pet(); if(!pd){ aviso(t('semPet')); return false; }   // sem pet o servidor nem é chamado: a comida não se perde
    contaRpc('missoes_semana_pegar', {p_chave:k}).then(function(r){
      if(!r || !r.ok){ carregarSrv(true); return; }
      var pd2 = pet() || pd; dar(pd2, r.comida, +r.qtd || 1);
      var msg = t('pegou', {q:+r.qtd || 1, c:comida(COMIDA[r.comida] ? r.comida : 'dango')});
      if(r.bonus && r.bonus.comida){ dar(pd2, r.bonus.comida, +r.bonus.qtd || 1); msg += ' ' + t('bonus', {c:comida(COMIDA[r.bonus.comida] ? r.bonus.comida : 'tiramisu')}); }
      if(typeof w.petSave === 'function') w.petSave(true);
      aviso('🎁 ' + msg); carregarSrv(true);
      try{ if(typeof sfx !== 'undefined' && sfx.rank) sfx.rank(); }catch(err){}
    }).catch(function(){ carregarSrv(true); });
    return true;
  }
  function pegar(k){
    if(srv && !srvIndisp) return pegarSrv(k);
    var e = ler(); if(!e || e.lista.indexOf(k) < 0 || !feita(e, k) || e.pegou[k]) return false;
    var pd = pet(); if(!pd){ aviso(t('semPet')); return false; }
    var pr = M[k][3]; dar(pd, pr[0], pr[1]); e.pegou[k] = true;
    var msg = t('pegou', {q:pr[1], c:comida(pr[0])});
    if(!e.bonus && e.lista.every(function(x){ return e.pegou[x]; })){ dar(pd, BONUS[0], BONUS[1]); e.bonus = true; msg += ' ' + t('bonus', {c:comida(BONUS[0])}); }
    if(typeof w.petSave === 'function') w.petSave(true);
    salvar(e); aviso('🎁 ' + msg); redesenhar();
    try{ if(typeof sfx !== 'undefined' && sfx.rank) sfx.rank(); }catch(err){}
    return true;
  }
  function linhaHtml(k, meta, p, pr, pegou){
    var ok = p >= meta;
    var bt = ok && !pegou ? '<button type="button" class="twc-hj-bt twms-pegar" data-missao-semana="' + k + '">' + esc(t('pegar')) + ' ' + COMIDA[pr[0]].emo + '×' + pr[1] + '</button>' : '';
    return '<span class="twms-linha' + (pegou ? ' twms-ok' : '') + '"><span class="twms-txt">' + (pegou ? '✓ ' : '') + esc(TX[k] ? t(k, {n:meta}) : k) +
      ' <em>' + COMIDA[pr[0]].emo + '×' + pr[1] + '</em></span><i class="twd-barra" aria-hidden="true"><b style="width:' + Math.round(Math.min(1, p / meta) * 100) + '%"></b></i>' +
      '<small>' + Math.min(p, meta) + '/' + meta + '</small>' + bt + '</span>';
  }
  function itemHtml(){
    if(rpcOk()) carregarSrv(false);
    if(srv && !srvIndisp){
      var feitasS = srv.lista.filter(function(m){ return m.pegou; }).length;
      return '<div class="twc-hj-it tws-it twms"><span class="twc-hj-ico twc-g-lima tws-emo" aria-hidden="true">🍡</span>' +
        '<span class="twc-hj-txt"><b>' + esc(t('tit')) + ' <em class="twms-ate">· ' + esc(t('ate')) + ' · ' + feitasS + '/3</em></b>' +
        srv.lista.map(function(m){ return linhaHtml(m.k, +m.meta, +m.prog, [COMIDA[m.comida] ? m.comida : 'dango', +m.qtd || 1], !!m.pegou); }).join('') +
        '<small class="twms-bonus">' + (srv.bonus ? '✓ ' : '') + esc(t('bonus', {c:comida(BONUS[0])})) + '</small></span></div>';
    }
    var e = ler(); if(!e) return '';
    var feitas = e.lista.filter(function(k){ return e.pegou[k]; }).length;
    var linhas = e.lista.map(function(k){
      var meta = M[k][1], p = Math.min(meta, progresso(e, k)), pr = M[k][3], ok = p >= meta;
      var bt = ok && !e.pegou[k] ? '<button type="button" class="twc-hj-bt twms-pegar" data-missao-semana="' + k + '">' + esc(t('pegar')) + ' ' + COMIDA[pr[0]].emo + '×' + pr[1] + '</button>' : '';
      return '<span class="twms-linha' + (e.pegou[k] ? ' twms-ok' : '') + '"><span class="twms-txt">' + (e.pegou[k] ? '✓ ' : '') + esc(t(k, {n:meta})) +
        ' <em>' + COMIDA[pr[0]].emo + '×' + pr[1] + '</em></span><i class="twd-barra" aria-hidden="true"><b style="width:' + Math.round(p / meta * 100) + '%"></b></i>' +
        '<small>' + p + '/' + meta + '</small>' + bt + '</span>';
    }).join('');
    return '<div class="twc-hj-it tws-it twms"><span class="twc-hj-ico twc-g-lima tws-emo" aria-hidden="true">🍡</span>' +
      '<span class="twc-hj-txt"><b>' + esc(t('tit')) + ' <em class="twms-ate">· ' + esc(t('ate')) + ' · ' + feitas + '/3</em></b>' + linhas +
      '<small class="twms-bonus">' + (e.bonus ? '✓ ' : '') + esc(t('bonus', {c:comida(BONUS[0])})) + '</small></span></div>';
  }
  d.addEventListener('click', function(ev){
    var b = ev.target && ev.target.closest && ev.target.closest('[data-missao-semana]'); if(!b) return;
    ev.preventDefault(); ev.stopPropagation(); pegar(b.getAttribute('data-missao-semana'));
  }, true);
  d.addEventListener('tw-corrida-metas', function(){ registrar('', true); });
  (function ouvir(n){
    var H = w.TW_HUMOR;
    if(H && typeof H.ouvir === 'function'){ H.ouvir(function(tipo, ev, fraco){ if(!fraco && (tipo === 'humor' || tipo === 'desejo')){ registrar(ev, false); if(srv) srvDepois(); } }); return; }
    if(n < 40) setTimeout(function(){ ouvir(n + 1); }, 500);
  })(0);
  w.TW_MISSOES_SEMANA = {estado:ler, pegar:pegar, itemHtml:itemHtml, _registrar:registrar, _sorteio:sorteio, _M:M};
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
