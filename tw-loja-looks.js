/* TsuLiPa⭐World · Looks completos e a recomendação da semana na Zipper⭐Shop! (30/11/2026).
   Looks completos: 9 combinações de uma roupa da lojinha com um acessório, item, pose ou expressão que combinam.
   Na aba Loja cada look mostra as duas peças (com ✓ ou o preço de cada uma, sem desconto: comprar o look é comprar
   as duas peças pelo preço de sempre) e um botão que prova as duas juntas no provador. Quem está com as duas peças
   na foto do perfil ganha o selo "✨ Look completo" no Perfil (visto por todo mundo, a partir da foto salva).
   Recomendação da semana: quem atende hoje (Tsu, Lirika ou Pati) indica uma peça que você ainda não tem, do gosto
   dela, e diz por quê; muda toda segunda. Só texto e prova: não compra nada, não mexe em preço nem no servidor.
   API: window.TW_LOOKS = {lista, doAvatar, seloHtml, ui}. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_LOOKS) return;
  // [chave, roupa, extra, emoji, nomes]
  var LOOKS = [
    ['rockstar', 'rock', 'pose_mic', '🎸', {pt:'Rockstar no palco',en:'Rockstar on stage',es:'Rockstar en el escenario',id:'Rockstar di panggung',th:'ร็อกสตาร์บนเวที',ja:'ステージのロックスター'}],
    ['matsuri', 'happi', 'pose_banzai', '🏮', {pt:'Noite de matsuri',en:'Matsuri night',es:'Noche de matsuri',id:'Malam matsuri',th:'คืนมัตสึริ',ja:'お祭りの夜'}],
    ['jardim', 'cardiga', 'det_tulipa', '🌷', {pt:'Jardim florido',en:'Garden in bloom',es:'Jardín florido',id:'Taman berbunga',th:'สวนดอกไม้บาน',ja:'花ざかりの庭'}],
    ['nyan', 'decora', 'pose_nyan', '🐱', {pt:'Decora nyan',en:'Decora nyan',es:'Decora nyan',id:'Decora nyan',th:'เดโคระเนียน',ja:'デコラにゃん'}],
    ['piquenique', 'jardineira', 'hat_palha', '👒', {pt:'Piquenique no campo',en:'Countryside picnic',es:'Picnic en el campo',id:'Piknik di desa',th:'ปิกนิกชนบท',ja:'野原でピクニック'}],
    ['coelhinho', 'pijama', 'det_coelho', '🐰', {pt:'Soninho de coelho',en:'Bunny bedtime',es:'Sueñito de conejo',id:'Tidur kelinci',th:'กระต่ายง่วงนอน',ja:'うさぎのおやすみ'}],
    ['cafe', 'gingham', 'det_torrada', '🍞', {pt:'Café da manhã',en:'Breakfast time',es:'Hora del desayuno',id:'Waktu sarapan',th:'มื้อเช้า',ja:'朝ごはん'}],
    ['fa', 'alienfan', 'pose_luz', '💜', {pt:'Fã número 1',en:'Number one fan',es:'Fan número 1',id:'Fans nomor 1',th:'แฟนตัวยง',ja:'ファン第1号'}],
    ['apaixonada', 'coracao', 'expr_6', '💝', {pt:'Coração apaixonado',en:'Heart in love',es:'Corazón enamorado',id:'Hati jatuh cinta',th:'หัวใจตกหลุมรัก',ja:'恋するハート'}]
  ];
  // Gosto de cada uma: [roupas e extras, na ordem de preferência]
  var GOSTO = [
    ['rock', 'technopop', 'disco', 'vampiro', 'alienfan', 'pose_mic', 'pose_luz', 'expr_6', 'reveillon'],          // Tsu
    ['floral', 'cardiga', 'jardineira', 'hipster', 'sakura', 'det_tulipa', 'hat_palha', 'pose_nyan', 'yukata'],    // Lirika
    ['pijama', 'gingham', 'puffer', 'coracao', 'decora', 'det_coelho', 'det_torrada', 'expr_5', 'rena']             // Pati
  ];
  var TX = {
    looks:{pt:'Looks completos',en:'Complete looks',es:'Looks completos',id:'Gaya lengkap',th:'ลุคครบชุด',ja:'コーデセット'},
    looksDica:{pt:'Duas peças que combinam. Cada uma tem o preço de sempre; com as duas na foto do perfil você ganha o selo.',en:'Two pieces that match. Each keeps its usual price; with both in your profile photo you get the badge.',es:'Dos prendas que combinan. Cada una tiene su precio de siempre; con las dos en la foto del perfil ganas el sello.',id:'Dua barang yang serasi. Masing-masing tetap harga biasa; dengan keduanya di foto profil kamu dapat lencananya.',th:'ของสองชิ้นที่เข้ากัน แต่ละชิ้นราคาเดิม มีครบทั้งสองในรูปโปรไฟล์จะได้ตรา',ja:'相性のいい2つのアイテム。値段はいつも通り。プロフィール写真で両方つけるとバッジがもらえます。'},
    provar:{pt:'Provar o look',en:'Try the look',es:'Probar el look',id:'Coba gaya ini',th:'ลองลุคนี้',ja:'コーデを試着'},
    seu:{pt:'Seu',en:'Yours',es:'Tuyo',id:'Milikmu',th:'ของคุณ',ja:'所持'},
    temLook:{pt:'✓ Você tem o look',en:'✓ You have this look',es:'✓ Tienes este look',id:'✓ Kamu punya gaya ini',th:'✓ คุณมีลุคนี้แล้ว',ja:'✓ このコーデを持っています'},
    usando:{pt:'✨ Usando agora',en:'✨ Wearing now',es:'✨ Usando ahora',id:'✨ Sedang dipakai',th:'✨ กำลังใช้อยู่',ja:'✨ 着用中'},
    selo:{pt:'✨ Look completo: {l}',en:'✨ Complete look: {l}',es:'✨ Look completo: {l}',id:'✨ Gaya lengkap: {l}',th:'✨ ลุคครบชุด: {l}',ja:'✨ コーデセット：{l}'},
    recom:{pt:'{o} recomenda',en:'{o} recommends',es:'{o} recomienda',id:'{o} merekomendasikan',th:'{o} แนะนำ',ja:'{o}のおすすめ'},
    nada:{pt:'Você já tem tudo o que eu recomendaria esta semana! 💖',en:'You already have everything I would recommend this week! 💖',es:'¡Ya tienes todo lo que recomendaría esta semana! 💖',id:'Kamu sudah punya semua yang akan kurekomendasikan minggu ini! 💖',th:'คุณมีทุกอย่างที่ฉันจะแนะนำสัปดาห์นี้แล้ว! 💖',ja:'今週おすすめしたいものは全部持ってるね！💖'},
    provarPeca:{pt:'Provar',en:'Try on',es:'Probar',id:'Coba',th:'ลอง',ja:'試着'},
    semana:{pt:'até domingo',en:'until Sunday',es:'hasta el domingo',id:'sampai Minggu',th:'ถึงวันอาทิตย์',ja:'日曜まで'}
  };
  var MOTIVO = [
    {pt:'{p} tem energia de palco: é para quem não tem medo de brilhar! 🎸',en:'{p} has stage energy: it is for anyone who is not afraid to shine! 🎸',es:'{p} tiene energía de escenario: ¡es para quien no tiene miedo de brillar! 🎸',id:'{p} punya energi panggung: untuk yang berani bersinar! 🎸',th:'{p} มีพลังเวที เหมาะกับคนที่ไม่กลัวจะเปล่งประกาย! 🎸',ja:'{p}はステージのエネルギー。輝くのを怖がらない人に！🎸'},
    {pt:'{p} é leve e cheio de cor, do jeitinho que eu gosto! 🌿',en:'{p} is light and full of color, just the way I like it! 🌿',es:'¡{p} es ligero y lleno de color, como a mí me gusta! 🌿',id:'{p} ringan dan penuh warna, persis yang kusuka! 🌿',th:'{p} เบาสบายและมีสีสัน แบบที่ฉันชอบเลย! 🌿',ja:'{p}は軽やかでカラフル、わたし好み！🌿'},
    {pt:'{p} é aconchegante e fofinho, perfeito para um dia tranquilo. 💙',en:'{p} is cozy and cute, perfect for a calm day. 💙',es:'{p} es acogedor y tierno, perfecto para un día tranquilo. 💙',id:'{p} hangat dan imut, cocok untuk hari yang santai. 💙',th:'{p} อบอุ่นและน่ารัก เหมาะกับวันสบาย ๆ 💙',ja:'{p}はぬくぬくでかわいい、のんびりした日にぴったり。💙'}
  ];
  function L(){ return typeof LANG === 'string' && TX.looks[LANG] ? LANG : 'pt'; }
  function t(k, o){ var s = TX[k][L()] || TX[k].pt; if(o) Object.keys(o).forEach(function(c){ s = s.split('{' + c + '}').join(o[c]); }); return s; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function trad(s){ return typeof tr === 'function' ? tr(s) : s; }
  function nomeLook(l){ return l[4][L()] || l[4].pt; }
  // Peça: roupa (chave do PERF_LOJA) ou extra (LOJA_EXTRA / pose da loja). {k, emo, nome, preco, tem, roupa}
  function peca(k){
    if(!/^(pose_|expr_|det_|hat_)/.test(k)){
      var r = typeof perfLojaInfo === 'function' ? perfLojaInfo(k) : null; if(!r) return null;
      var preco = typeof w.twPrecoLoja === 'function' ? +w.twPrecoLoja(r[0], r[3]) : +r[3];
      return {k:k, emo:r[1], nome:trad(r[2]), preco:preco, tem:typeof perfLojaTem === 'function' && perfLojaTem(k), roupa:true};
    }
    var e = typeof shopExtraInfo === 'function' ? shopExtraInfo(k) : null; if(!e) return null;
    return {k:k, emo:e[1], nome:trad(e[2]), preco:+e[3], tem:typeof lojaTem === 'function' && lojaTem(k), roupa:false};
  }
  // O look que um avatar (foto do perfil) está usando: roupa em c.out + o extra no lugar dele
  function extraNoAvatar(av, k){
    var c = av && av.c || {};
    if(/^pose_/.test(k)) return av && av.pose === k.slice(5);
    if(/^expr_/.test(k)) return av && +av.expr === +k.slice(5);
    if(/^det_/.test(k)) return c.det === k.slice(4) || (av && av.a === k.slice(4));
    if(k === 'hat_palha') return c.hat === 'palha';
    return false;
  }
  function doAvatar(av){
    if(!av || !av.c) return null;
    for(var i = 0; i < LOOKS.length; i++) if(av.c.out === LOOKS[i][1] && extraNoAvatar(av, LOOKS[i][2])) return LOOKS[i];
    return null;
  }
  function seloHtml(av){ var l = doAvatar(av); return l ? '<span class="perflook" title="' + esc(nomeLook(l)) + '">' + esc(t('selo', {l:l[3] + ' ' + nomeLook(l)})) + '</span>' : ''; }
  function meuAv(){ var a = typeof perfMeuAv !== 'undefined' && perfMeuAv && !perfMeuAv.auto ? perfMeuAv : null; if(a) return a; return typeof perfAvAtual === 'function' ? perfAvAtual({}) : null; }
  function semanaN(){ return Math.floor((Date.now() - 3 * 36e5 + 3 * 864e5) / (7 * 864e5)); }   // muda toda segunda (Brasília)
  function recomendacao(){
    var a = typeof shopAtendente === 'function' ? shopAtendente() : ['Tsu', 0], g = GOSTO[a[1]] || GOSTO[0], n = semanaN();
    for(var i = 0; i < g.length; i++){ var p = peca(g[(n + i) % g.length]); if(p && !p.tem) return {quem:a, p:p}; }
    return {quem:a, p:null};
  }
  function botaoProvar(p){
    return p.roupa ? '<button type="button" class="btn alt" data-look-provar-roupa="' + esc(p.k) + '">' + esc(t('provarPeca')) + '</button>'
      : '<button type="button" class="btn alt" data-look-provar-extra="' + esc(p.k) + '">' + esc(t('provarPeca')) + '</button>';
  }
  function chipPeca(p){ return '<span class="shoplook-peca' + (p.tem ? ' tem' : '') + '">' + p.emo + ' ' + esc(p.nome) + ' <em>' + (p.tem ? '✓ ' + esc(t('seu')) : '★' + p.preco) + '</em></span>'; }
  function ui(){
    var rc = d.getElementById('shopRecom'), lk = d.getElementById('shopLooks');
    if(rc){
      var r = recomendacao(), cor = ['#9b30d9', '#3c8a10', '#4169e1'][r.quem[1]] || '#7b3ff0';
      rc.innerHTML = '<section class="shoprecom" style="--oshi:' + cor + '"><h3>💬 ' + esc(t('recom', {o:r.quem[0]})) + ' <small>· ' + esc(t('semana')) + '</small></h3>' +
        (r.p ? '<p class="shoprecom-peca">' + chipPeca(r.p) + '</p><q>' + esc((MOTIVO[r.quem[1]] || MOTIVO[0])[L()].replace('{p}', r.p.nome)) + '</q>' +
          '<div class="btns">' + botaoProvar(r.p) + '<button type="button" class="twd-coracao twd-inline" data-desejo="' + esc(r.p.roupa ? 'roupa_' + r.p.k : r.p.k) + '" aria-pressed="' + !!(w.TW_DESEJOS && TW_DESEJOS.tem(r.p.roupa ? 'roupa_' + r.p.k : r.p.k)) + '" aria-label="💜">' + (w.TW_DESEJOS && TW_DESEJOS.tem(r.p.roupa ? 'roupa_' + r.p.k : r.p.k) ? '💜' : '🤍') + '</button></div>'
          : '<q>' + esc(t('nada')) + '</q>') + '</section>';
    }
    if(lk){
      var usando = doAvatar(meuAv());
      lk.innerHTML = '<h3>✨ ' + esc(t('looks')) + '</h3><p class="perfdica">' + esc(t('looksDica')) + '</p><div class="shoplooks">' + LOOKS.map(function(l){
        var a = peca(l[1]), b = peca(l[2]); if(!a || !b) return '';
        var ambos = a.tem && b.tem, uso = usando && usando[0] === l[0];
        return '<article class="shoplook-card' + (uso ? ' uso' : '') + '"><b>' + l[3] + ' ' + esc(nomeLook(l)) + '</b>' + chipPeca(a) + chipPeca(b) +
          (uso ? '<small class="shoplook-ok">' + esc(t('usando')) + '</small>' : ambos ? '<small class="shoplook-ok">' + esc(t('temLook')) + '</small>' : '') +
          '<button type="button" class="btn alt" data-look-provar="' + l[0] + '">' + esc(t('provar')) + '</button></article>';
      }).join('') + '</div>';
    }
  }
  function provarLook(k){
    var l = LOOKS.filter(function(x){ return x[0] === k; })[0]; if(!l) return;
    if(typeof perfProva !== 'undefined' && perfProva !== l[1] && typeof shopProvar === 'function') shopProvar(l[1]);
    if(typeof shopProvaExtra !== 'undefined' && shopProvaExtra !== l[2] && typeof shopProvarExtra === 'function') shopProvarExtra(l[2]);
    var prov = d.querySelector('#shopCorpo .shopprov'); if(prov && prov.scrollIntoView) prov.scrollIntoView({block:'center', behavior:'smooth'});
  }
  d.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('[data-look-provar],[data-look-provar-roupa],[data-look-provar-extra]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(b.hasAttribute('data-look-provar')) provarLook(b.getAttribute('data-look-provar'));
    else if(b.hasAttribute('data-look-provar-roupa')){ var k = b.getAttribute('data-look-provar-roupa'); if(perfProva !== k) shopProvar(k); var pv = d.querySelector('#shopCorpo .shopprov'); if(pv && pv.scrollIntoView) pv.scrollIntoView({block:'center', behavior:'smooth'}); }
    else { var x = b.getAttribute('data-look-provar-extra'); if(shopProvaExtra !== x) shopProvarExtra(x); var pv2 = d.querySelector('#shopCorpo .shopprov'); if(pv2 && pv2.scrollIntoView) pv2.scrollIntoView({block:'center', behavior:'smooth'}); }
  }, true);
  w.TW_LOOKS = {lista:LOOKS, doAvatar:doAvatar, seloHtml:seloHtml, ui:ui, recomendacao:recomendacao, _peca:peca, _GOSTO:GOSTO};
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
