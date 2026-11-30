/* TsuLiPa⭐World · Volta com presente (30/11/2026, PR #135).
   Quem passa 7 dias ou mais sem abrir o site ganha, ao voltar, 3 dias seguidos de mimos para o pet
   (dia 1: 2 dangos · dia 2: 2 gyozas · dia 3: 1 tiramisu) e um resumo curto do que mudou enquanto esteve fora.
   - Conta por aparelho (tw_volta_v1): a data da última visita e, durante a volta, o dia em que ela começou e os
     mimos já pegos. Faltar um dos 3 dias perde só o mimo daquele dia; nada acumula.
   - Os mimos entram no inventário do pet (petData.inv), como os da Caça do bairro e das missões da semana.
     Não dá estrelas e não passa pelo servidor. Sem pet adotado, o mimo do dia fica guardado até o fim do dia.
   - Só aparece com o Início à vista, depois das boas-vindas de quem chega pela primeira vez e sem outra janela aberta.
   - Primeira visita do aparelho: só anota a data. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_VOLTA) return;
  var CHAVE = 'tw_volta_v1', AUSENCIA = 7, DIAS = 3;
  var MIMOS = [['dango', 2, '🍡'], ['gyoza', 2, '🥟'], ['tiramisu', 1, '🍰']];
  // o que mudou, do mais novo para o mais velho (mostra o que for depois da última visita, até 4)
  var MUDOU = [
    ['2026-11-30', '🎁', {pt:'Volta com presente e um primeiro minuto guiado para quem chega', en:'A welcome-back gift and a guided first minute for newcomers', es:'Regalo de regreso y un primer minuto guiado para quien llega', id:'Hadiah kembali dan menit pertama terpandu untuk pemain baru', th:'ของขวัญต้อนรับกลับ และนาทีแรกแบบมีคนพาเล่น', ja:'おかえりプレゼントと、はじめての人向けのガイド'}],
    ['2026-11-30', '📸', {pt:'Concurso semanal no Photo⭐Studio!: a foto do desafio com mais corações vence', en:'Weekly Photo⭐Studio! contest: the challenge photo with the most hearts wins', es:'Concurso semanal en Photo⭐Studio!: gana la foto del reto con más corazones', id:'Kontes mingguan Photo⭐Studio!: foto tantangan dengan hati terbanyak menang', th:'ประกวดรายสัปดาห์ใน Photo⭐Studio!: รูปภารกิจที่ได้หัวใจมากที่สุดชนะ', ja:'Photo⭐Studio!の週間コンテスト：ハートがいちばん多いチャレンジ写真が優勝'}],
    ['2026-11-30', '🔎', {pt:'Caça do bairro no Mapa, truques do pet e looks completos na loja', en:'Neighborhood hunt on the Map, pet tricks and full looks in the shop', es:'Búsqueda del barrio en el Mapa, trucos de la mascota y looks completos en la tienda', id:'Perburuan lingkungan di Peta, trik pet, dan tampilan lengkap di toko', th:'ล่าของในย่านบนแผนที่ ท่าโชว์ของสัตว์เลี้ยง และลุคครบชุดในร้าน', ja:'マップで街さがし、ペットの芸、ショップのコーデセット'}],
    ['2026-11-30', '🗓️', {pt:'Missões da semana que pagam em comidinhas para o pet', en:'Weekly missions that pay in pet treats', es:'Misiones de la semana que pagan en comiditas para la mascota', id:'Misi mingguan berhadiah camilan pet', th:'ภารกิจประจำสัปดาห์ ได้ขนมให้สัตว์เลี้ยง', ja:'ペットのおやつがもらえる週間ミッション'}],
    ['2026-11-29', '🧩', {pt:'Passatempos do dia com 5 tipos de jogo', en:'Daily pastimes with 5 kinds of games', es:'Pasatiempos del día con 5 tipos de juego', id:'Hiburan harian dengan 5 jenis permainan', th:'เกมฆ่าเวลาประจำวัน 5 แบบ', ja:'5種類の「今日のひまつぶし」'}],
    ['2026-11-22', '👗', {pt:'Roupas do Center⭐Run! liberadas pelo seu recorde', en:'Center⭐Run! outfits unlocked by your record', es:'Ropa de Center⭐Run! desbloqueada por tu récord', id:'Pakaian Center⭐Run! terbuka lewat rekormu', th:'ชุด Center⭐Run! ปลดล็อกตามสถิติของคุณ', ja:'自己ベストで解放されるCenter⭐Run!の衣装'}]
  ];
  var TXT = {
    tit:{pt:'Que saudade!', en:'We missed you!', es:'¡Te extrañamos!', id:'Kangen!', th:'คิดถึงจัง!', ja:'おかえり！'},
    fora:{pt:'Você ficou {n} dias fora. Para recomeçar com calma, o seu pet ganha um mimo por dia nos próximos 3 dias.', en:'You were away for {n} days. To ease back in, your pet gets a treat a day for the next 3 days.', es:'Estuviste {n} días fuera. Para volver con calma, tu mascota recibe un mimo al día durante los próximos 3 días.', id:'Kamu pergi {n} hari. Supaya mulai lagi dengan santai, pet-mu dapat satu camilan per hari selama 3 hari ke depan.', th:'คุณหายไป {n} วัน เพื่อเริ่มใหม่สบาย ๆ สัตว์เลี้ยงของคุณจะได้ขนมวันละชิ้นใน 3 วันข้างหน้า', ja:'{n}日ぶりですね。ゆっくり再開できるように、これから3日間、ペットに毎日おやつが届きます。'},
    mudou:{pt:'Enquanto você esteve fora', en:'While you were away', es:'Mientras no estabas', id:'Selama kamu pergi', th:'ระหว่างที่คุณไม่อยู่', ja:'いないあいだに'},
    dia:{pt:'Mimo do dia {d} de 3', en:'Treat for day {d} of 3', es:'Mimo del día {d} de 3', id:'Camilan hari {d} dari 3', th:'ขนมวันที่ {d} จาก 3', ja:'3日のうち{d}日目のおやつ'},
    pegar:{pt:'Pegar {m}', en:'Get {m}', es:'Tomar {m}', id:'Ambil {m}', th:'รับ {m}', ja:'{m}をもらう'},
    ok:{pt:'{m} no inventário do pet!', en:'{m} added to your pet\'s inventory!', es:'¡{m} en el inventario de la mascota!', id:'{m} masuk ke inventaris pet!', th:'{m} เข้าไปในกระเป๋าสัตว์เลี้ยงแล้ว!', ja:'{m}をペットの持ち物に入れました！'},
    semPet:{pt:'Adote um pet no Backstage⭐Pet! para receber o mimo de hoje. Ele fica guardado até o fim do dia.', en:'Adopt a pet in Backstage⭐Pet! to receive today\'s treat. It stays saved until the end of the day.', es:'Adopta una mascota en Backstage⭐Pet! para recibir el mimo de hoy. Queda guardado hasta el final del día.', id:'Adopsi pet di Backstage⭐Pet! untuk menerima camilan hari ini. Disimpan sampai akhir hari.', th:'รับเลี้ยงสัตว์ใน Backstage⭐Pet! เพื่อรับขนมของวันนี้ เก็บไว้ให้ถึงสิ้นวัน', ja:'Backstage⭐Pet!でペットを迎えると今日のおやつを受け取れます。今日いっぱいは取っておけます。'},
    depois:{pt:'Agora não', en:'Not now', es:'Ahora no', id:'Nanti saja', th:'ไว้ก่อน', ja:'今はしない'},
    fim:{pt:'Último mimo da volta. Bom te ver de novo!', en:'Last welcome-back treat. Good to see you again!', es:'Último mimo del regreso. ¡Qué bueno verte de nuevo!', id:'Camilan terakhir. Senang melihatmu lagi!', th:'ขนมชิ้นสุดท้ายของการกลับมา ดีใจที่ได้เจออีกครั้ง!', ja:'おかえりのおやつはこれで最後。また会えてうれしい！'},
    nomes:{pt:{dango:'Dango', gyoza:'Gyoza', tiramisu:'Tiramisu'}, en:{dango:'Dango', gyoza:'Gyoza', tiramisu:'Tiramisu'}, es:{dango:'Dango', gyoza:'Gyoza', tiramisu:'Tiramisú'}, id:{dango:'Dango', gyoza:'Gyoza', tiramisu:'Tiramisu'}, th:{dango:'ดังโงะ', gyoza:'เกี๊ยวซ่า', tiramisu:'ทีรามิสุ'}, ja:{dango:'だんご', gyoza:'ぎょうざ', tiramisu:'ティラミス'}}
  };
  function L(){ var l = String(w.LANG || 'pt').slice(0, 2); return TXT.tit[l] ? l : 'pt'; }
  function t(k, v){ var s = TXT[k][L()] || TXT[k].pt; if(v) Object.keys(v).forEach(function(c){ s = s.replace('{' + c + '}', v[c]); }); return s; }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]; }); }
  function hojeBR(){ return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); }
  function diasEntre(a, b){ return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function ler(){ try{ var o = JSON.parse(localStorage.getItem(CHAVE)); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
  function gravar(o){ try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(e){} }
  function mimoNome(i){ var m = MIMOS[i], n = (TXT.nomes[L()] || TXT.nomes.pt)[m[0]]; return m[2] + ' ' + (m[1] > 1 ? m[1] + '× ' : '') + n; }

  // estado do dia: {dia (1..3) da volta ativa, pego?} ou null
  function volta(o){
    if(!o.volta || !o.volta.inicio) return null;
    var n = diasEntre(o.volta.inicio, hojeBR()) + 1;
    if(n < 1 || n > DIAS) return null;
    return {dia:n, pego:(o.volta.pegos || []).indexOf(n) >= 0};
  }
  // chamado uma vez por abertura: decide se começa uma volta e anota a visita
  var decidido = null;
  function decidir(){
    if(decidido) return decidido;
    var o = ler(), hoje = hojeBR(), fora = o.ultima ? diasEntre(o.ultima, hoje) : 0;
    var novo = false;
    if(fora >= AUSENCIA && !volta(o)){ o.volta = {inicio:hoje, pegos:[], fora:fora, ultima:o.ultima}; novo = true; }
    o.ultima = hoje; gravar(o);
    decidido = {novo:novo, fora:fora};
    return decidido;
  }

  function petDar(k, q){
    if(typeof w.petLoad !== 'function' || typeof w.petAtivo !== 'function') return false;
    w.petLoad(); if(!w.petAtivo() || !w.petData) return false;
    var pd = w.petData; pd.inv = pd.inv || {}; pd.inv[k] = (+pd.inv[k] || 0) + q;
    if(typeof w.petSave === 'function') w.petSave(true);
    return true;
  }
  function aviso(txt, emo){ try{ if(w.TW_CELULAR && TW_CELULAR.toast) return TW_CELULAR.toast(txt, emo || '🎁'); }catch(e){} }

  var ov = null;
  function fechar(){ if(ov){ ov.hidden = true; ov.replaceChildren(); } }
  function janela(html){
    if(!ov){
      ov = d.createElement('div'); ov.className = 'ov twp-ov twk-ov twv-ov'; ov.hidden = true; d.body.appendChild(ov);
      ov.addEventListener('click', function(e){
        if(e.target === ov || (e.target.closest && e.target.closest('[data-twv-x]'))){ fechar(); return; }
        var b = e.target.closest && e.target.closest('[data-twv="pegar"]'); if(b) pegar(b);
      });
      w.addEventListener('keydown', function(e){ if(ov && !ov.hidden && e.key === 'Escape'){ e.preventDefault(); fechar(); } }, true);
    }
    ov.innerHTML = '<div class="panel twp-panel twk-panel twv-panel" role="dialog" aria-modal="true" aria-labelledby="twvTit">' + html + '</div>'; ov.hidden = false;
    var b = ov.querySelector('.btn'); if(b) try{ b.focus(); }catch(e){}
  }
  function listaMudou(desde){
    var itens = MUDOU.filter(function(m){ return !desde || m[0] > desde; }).slice(0, 4);
    if(!itens.length) return '';
    return '<h3 class="twv-sub">' + esc(t('mudou')) + '</h3><ul class="twv-mudou">' + itens.map(function(m){
      return '<li><span aria-hidden="true">' + m[1] + '</span>' + esc(m[2][L()] || m[2].pt) + '</li>'; }).join('') + '</ul>';
  }
  function mostrar(o, v){
    var i = v.dia - 1, inicio = v.dia === 1 && o.volta;
    var dias = MIMOS.map(function(m, k){ var feito = (o.volta.pegos || []).indexOf(k + 1) >= 0;
      return '<li class="' + (k === i ? 'on' : '') + (feito ? ' ok' : '') + '"><b>' + m[2] + '</b><small>' + (k + 1) + '</small></li>'; }).join('');
    janela('<h2 class="twp-tit" id="twvTit">💌 ' + esc(inicio ? t('tit') : t('dia', {d:v.dia})) + '</h2>' +
      (inicio ? '<p class="twk-txt">' + esc(t('fora', {n:o.volta.fora})) + '</p>' : '') +
      '<ol class="twv-dias" aria-hidden="true">' + dias + '</ol>' +
      (inicio ? listaMudou(o.volta.ultima) : '') +
      '<div class="btns"><button type="button" class="btn" data-twv="pegar">' + esc(t('pegar', {m:mimoNome(i)})) + '</button>' +
      '<button type="button" class="btn alt" data-twv-x>' + esc(t('depois')) + '</button></div>');
  }
  function pegar(b){
    var o = ler(), v = volta(o); if(!v || v.pego){ fechar(); return; }
    var m = MIMOS[v.dia - 1];
    if(!petDar(m[0], m[1])){ aviso(t('semPet'), '🐾'); fechar(); return; }
    o.volta.pegos = (o.volta.pegos || []).concat(v.dia); gravar(o);
    b.disabled = true; fechar();
    aviso(t('ok', {m:mimoNome(v.dia - 1)}) + (v.dia === DIAS ? ' ' + t('fim') : ''), m[2]);
  }

  // espera o Início à vista (depois do "Toque para começar" e das boas-vindas de quem é novo)
  var mostrouHoje = false, tentativas = 0;
  function pronto(){
    if(typeof w.hubComecou === 'undefined' && typeof hubComecou === 'undefined') return false;
    var comecou = typeof hubComecou !== 'undefined' ? hubComecou : w.hubComecou;
    if(!comecou) return false;
    if(!w.TW_CELULAR_LIGADO || !w.TW_CELULAR || (TW_CELULAR.rotaPronta && !TW_CELULAR.rotaPronta())) return false;   // visual clássico: só anota a data
    if(typeof hubOv !== 'undefined' && hubOv && hubOv.hidden) return false;
    return !d.querySelector('.ov:not([hidden]) [aria-modal="true"]');
  }
  function talvez(){
    if(mostrouHoje) return;
    if(!pronto()){ if(++tentativas < 120) setTimeout(talvez, 1500); return; }
    decidir();
    var o = ler(), v = volta(o);
    if(!v || v.pego) return;
    mostrouHoje = true; mostrar(o, v);
  }
  // a data da visita fica anotada já na abertura, mesmo que a pessoa não chegue ao Início
  decidir();
  if(d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function(){ setTimeout(talvez, 1200); });
  else setTimeout(talvez, 1200);

  w.TW_VOLTA = {estado:function(){ var o = ler(); return {ultima:o.ultima || '', volta:volta(o), decidido:decidido}; }, abrir:function(){ var o = ler(), v = volta(o); if(v) mostrar(o, v); }, _MUDOU:MUDOU, _TXT:TXT};
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
