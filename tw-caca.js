/* TsuLiPa⭐World · Caça do bairro (30/11/2026).
   Todo dia (Brasília), 3 coisinhas se escondem em 3 ruas diferentes do mapa: na calçada ou no alto dos prédios,
   pequenas e com um brilho de vez em quando. Tocar numa delas guarda uma figurinha no álbum do bairro (12 no total,
   2 de cada rua). Achar as 3 do dia manda um Dango para a lancheira do pet; completar as 12 figurinhas dá um Tiramisu
   (uma vez). Sem estrelas e sem servidor: fica neste aparelho, por conta (tw_caca_bairro_v1).
   O mapa (tw-mapa.js) chama TW_CACA.desenhar na rua e TW_CACA.tocar antes dos outros toques da rua.
   API: window.TW_CACA = {estado, desenhar, tocar, itemHtml}. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_CACA) return;
  var CHAVE = 'tw_caca_bairro_v1';
  var RUAS = ['palco', 'harajuku', 'fofo', 'praca', 'arena', 'ceu'];
  // 2 figurinhas por rua: [chave, emoji]
  var FIG = {
    palco:[['nota', '🎵'], ['microfone', '🎤']], harajuku:[['laco', '🎀'], ['gatinho', '🐱']],
    fofo:[['tulipa', '🌷'], ['joaninha', '🐞']], praca:[['balao', '🎈'], ['sorvete', '🍦']],
    arena:[['trofeu', '🏆'], ['lightstick', '🪄']], ceu:[['nuvem', '☁️'], ['estrela', '⭐']]
  };
  var NOME = {
    nota:{pt:'Nota musical',en:'Music note',es:'Nota musical',id:'Not musik',th:'โน้ตดนตรี',ja:'音符'},
    microfone:{pt:'Microfone',en:'Microphone',es:'Micrófono',id:'Mikrofon',th:'ไมโครโฟน',ja:'マイク'},
    laco:{pt:'Laço',en:'Bow',es:'Moño',id:'Pita',th:'โบว์',ja:'リボン'},
    gatinho:{pt:'Gatinho',en:'Kitten',es:'Gatito',id:'Anak kucing',th:'ลูกแมว',ja:'こねこ'},
    tulipa:{pt:'Tulipa',en:'Tulip',es:'Tulipán',id:'Tulip',th:'ทิวลิป',ja:'チューリップ'},
    joaninha:{pt:'Joaninha',en:'Ladybug',es:'Mariquita',id:'Kepik',th:'เต่าทอง',ja:'てんとう虫'},
    balao:{pt:'Balão',en:'Balloon',es:'Globo',id:'Balon',th:'ลูกโป่ง',ja:'ふうせん'},
    sorvete:{pt:'Sorvete',en:'Ice cream',es:'Helado',id:'Es krim',th:'ไอศกรีม',ja:'ソフトクリーム'},
    trofeu:{pt:'Troféu',en:'Trophy',es:'Trofeo',id:'Piala',th:'ถ้วยรางวัล',ja:'トロフィー'},
    lightstick:{pt:'Lightstick',en:'Lightstick',es:'Lightstick',id:'Lightstick',th:'แท่งไฟ',ja:'ペンライト'},
    nuvem:{pt:'Nuvenzinha',en:'Little cloud',es:'Nubecita',id:'Awan kecil',th:'ก้อนเมฆน้อย',ja:'ちいさな雲'},
    estrela:{pt:'Estrelinha',en:'Little star',es:'Estrellita',id:'Bintang kecil',th:'ดาวน้อย',ja:'ちいさな星'}
  };
  var TX = {
    tit:{pt:'Caça do bairro',en:'Neighborhood hunt',es:'Búsqueda del barrio',id:'Perburuan lingkungan',th:'ล่าของในย่าน',ja:'まちのさがしもの'},
    dica:{pt:'3 coisinhas escondidas nas ruas do mapa',en:'3 little things hidden on the map streets',es:'3 cositas escondidas en las calles del mapa',id:'3 benda kecil tersembunyi di jalan peta',th:'ของ 3 ชิ้นซ่อนอยู่ตามถนนในแผนที่',ja:'マップの通りに3つかくれているよ'},
    hoje:{pt:'{n}/3 hoje',en:'{n}/3 today',es:'{n}/3 hoy',id:'{n}/3 hari ini',th:'วันนี้ {n}/3',ja:'今日 {n}/3'},
    album:{pt:'Figurinhas {n}/12',en:'Stickers {n}/12',es:'Figuritas {n}/12',id:'Stiker {n}/12',th:'สติกเกอร์ {n}/12',ja:'シール {n}/12'},
    achou:{pt:'Achou: {f}!',en:'Found: {f}!',es:'¡Encontraste: {f}!',id:'Ketemu: {f}!',th:'เจอแล้ว: {f}!',ja:'見つけた：{f}！'},
    dango:{pt:'As 3 de hoje! 🍡 Um Dango foi para a lancheira do pet.',en:'All 3 today! 🍡 A Dango went to your pet’s lunchbox.',es:'¡Las 3 de hoy! 🍡 Un Dango fue a la lonchera de la mascota.',id:'Ketiganya hari ini! 🍡 Satu Dango masuk ke kotak bekal peliharaan.',th:'ครบ 3 ชิ้นวันนี้! 🍡 ดังโงะเข้ากล่องอาหารสัตว์เลี้ยงแล้ว',ja:'今日の3つ全部！🍡 だんごがペットのお弁当箱に入ったよ。'},
    dangoSemPet:{pt:'As 3 de hoje! Adote um pet para ganhar o Dango.',en:'All 3 today! Adopt a pet to get the Dango.',es:'¡Las 3 de hoy! Adopta una mascota para recibir el Dango.',id:'Ketiganya hari ini! Adopsi peliharaan untuk dapat Dango.',th:'ครบ 3 ชิ้นวันนี้! รับเลี้ยงสัตว์ก่อนเพื่อรับดังโงะ',ja:'今日の3つ全部！ペットを迎えるとだんごがもらえるよ。'},
    completo:{pt:'Álbum do bairro completo! 🍮 Um Tiramisu para o pet.',en:'Neighborhood album complete! 🍮 A Tiramisu for your pet.',es:'¡Álbum del barrio completo! 🍮 Un Tiramisú para la mascota.',id:'Album lingkungan lengkap! 🍮 Satu Tiramisu untuk peliharaan.',th:'สมุดสติกเกอร์ครบแล้ว! 🍮 ทีรามิสุสำหรับสัตว์เลี้ยง',ja:'まちのシール帳コンプリート！🍮 ペットにティラミス。'},
    ver:{pt:'Abrir o mapa',en:'Open the map',es:'Abrir el mapa',id:'Buka peta',th:'เปิดแผนที่',ja:'マップを開く'}
  };
  function L(){ return typeof LANG === 'string' && TX.tit[LANG] ? LANG : 'pt'; }
  function t(k, o){ var s = TX[k][L()] || TX[k].pt; if(o) Object.keys(o).forEach(function(c){ s = s.split('{' + c + '}').join(o[c]); }); return s; }
  function nomeFig(k){ return NOME[k][L()] || NOME[k].pt; }
  function emoFig(k){ for(var r in FIG) for(var i = 0; i < 2; i++) if(FIG[r][i][0] === k) return FIG[r][i][1]; return '✨'; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function hojeBR(){ return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); }
  function hash(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dono(){
    if(typeof contaJ === 'undefined' || !contaJ) return '';
    return typeof petPhoneContaChave === 'function' ? String(petPhoneContaChave() || '') : String(contaJ.id || contaJ.nick || '');
  }
  // Os 3 esconderijos do dia: 3 ruas diferentes, uma figurinha de cada, em pontos fora das portas
  // (as portas ocupam y 280–640; aqui é calçada y 680–780 ou o alto dos prédios y 170–250).
  function sorteio(dia, quem){
    var base = hash(dia + '|' + quem), ruas = RUAS.slice(), out = [];
    for(var i = 0; i < 3; i++){
      var h = hash(base + ':' + i), r = ruas.splice(h % ruas.length, 1)[0], f = FIG[r][(h >>> 3) % 2];
      var alto = ((h >>> 5) % 3) === 0;
      out.push({id:dia + ':' + r, rua:r, fig:f[0], emo:f[1], x:180 + (h >>> 7) % 1240, y:alto ? 170 + (h >>> 11) % 80 : 690 + (h >>> 11) % 80});
    }
    return out;
  }
  function tudo(){ try{ var o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
  function ler(){
    var quem = dono(); if(!quem) return null;
    var e = tudo()[quem] || {};
    e.album = e.album && typeof e.album === 'object' ? e.album : {};
    if(e.dia !== hojeBR()){ e.dia = hojeBR(); e.achados = []; e.premioDia = false; }
    e.achados = Array.isArray(e.achados) ? e.achados : [];
    e.itens = sorteio(e.dia, quem);
    return e;
  }
  function gravar(e){ var quem = dono(); if(!quem) return; var o = tudo(), c = {dia:e.dia, achados:e.achados, album:e.album, premioDia:e.premioDia, completo:!!e.completo}; o[quem] = c; try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(err){} }
  function aviso(txt){ try{ if(w.TW_CELULAR && TW_CELULAR.toast) return TW_CELULAR.toast(txt, '🔎'); }catch(e){} try{ if(typeof toast === 'function') toast(txt); }catch(e){} }
  function petDar(k){
    if(typeof w.petLoad !== 'function' || typeof w.petAtivo !== 'function') return false;
    w.petLoad(); if(!w.petAtivo() || !w.petData) return false;
    var pd = w.petData; pd.inv = pd.inv || {}; pd.inv[k] = (+pd.inv[k] || 0) + 1;
    if(typeof w.petSave === 'function') w.petSave(true);
    return true;
  }
  var efeitos = [];   // {x,y,t0,emo}
  function desenhar(ctx, rua, tm, reduz, escala, ox, oy){
    var e = ler(); if(!e) return;
    var sc = Math.max(1, escala || 1);
    e.itens.forEach(function(it){
      if(it.rua !== rua || e.achados.indexOf(it.id) >= 0) return;
      var bob = reduz ? 0 : Math.sin(tm * 1.7 + it.x) * 2.5;
      ctx.save(); ctx.globalAlpha = .9; ctx.font = Math.round(19 * sc) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.emo, it.x, it.y + bob);
      // brilho de vez em quando (a cada ~3,5 s) para dar uma pista
      var fase = (tm + it.x * .01) % 3.5;
      if(fase < .6){ var a = Math.sin(fase / .6 * Math.PI); ctx.globalAlpha = a; ctx.fillStyle = '#fff6a8'; ctx.font = '900 ' + Math.round(15 * sc) + 'px system-ui,sans-serif'; ctx.fillText('✦', it.x + 14 * sc, it.y - 14 * sc + bob); }
      ctx.restore();
    });
    efeitos = efeitos.filter(function(f){
      var u = (tm - f.t0) / 1.2; if(u >= 1) return false;
      ctx.save(); ctx.globalAlpha = 1 - u; ctx.font = Math.round((19 + u * 18) * sc) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.emo, f.x, f.y - u * 60); ctx.restore(); return true;
    });
    // selo no canto: quantas achou hoje
    var n = e.achados.length;
    ctx.save(); ctx.font = '800 ' + Math.round(13 * sc) + 'px "M PLUS Rounded 1c",system-ui,sans-serif';
    var txt = '🔎 ' + t('hoje', {n:n}), wv = ctx.measureText(txt).width + 22 * sc, x0 = (ox || 0) + 24, y0 = (oy || 0) + 24;
    ctx.fillStyle = n >= 3 ? 'rgba(182,255,59,.92)' : 'rgba(255,255,255,.9)'; ctx.strokeStyle = 'rgba(123,63,240,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x0, y0, wv, 30 * sc, 15 * sc); else ctx.rect(x0, y0, wv, 30 * sc); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3c2a8f'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x0 + 11 * sc, y0 + 15 * sc + 1); ctx.restore();
    return efeitos.length > 0;
  }
  function tocar(rua, x, y, escala){
    var e = ler(); if(!e) return false;
    var raio = 34 * Math.max(1, escala || 1), it = null;
    e.itens.forEach(function(i){ if(i.rua === rua && e.achados.indexOf(i.id) < 0 && Math.hypot(i.x - x, i.y - y) <= raio) it = i; });
    if(!it) return false;
    e.achados.push(it.id); e.album[it.fig] = (+e.album[it.fig] || 0) + 1;
    efeitos.push({x:it.x, y:it.y, t0:performance.now() / 1000, emo:it.emo});
    var msg = it.emo + ' ' + t('achou', {f:nomeFig(it.fig)});
    if(e.achados.length >= 3 && !e.premioDia){ e.premioDia = true; msg += ' ' + (petDar('dango') ? t('dango') : t('dangoSemPet')); }
    if(!e.completo && Object.keys(NOME).every(function(k){ return e.album[k] > 0; })){ e.completo = true; if(petDar('tiramisu')) msg += ' ' + t('completo'); else e.completo = false; }
    gravar(e); aviso(msg);
    try{ w.dispatchEvent(new Event('tw-semana')); }catch(err){}
    return true;
  }
  function itemHtml(){
    var e = ler(); if(!e) return '';
    var tem = Object.keys(NOME).filter(function(k){ return e.album[k] > 0; }).length;
    var figs = Object.keys(NOME).map(function(k){ return '<i class="twcaca-fig' + (e.album[k] > 0 ? '' : ' falta') + '" title="' + esc(nomeFig(k)) + '">' + (e.album[k] > 0 ? emoFig(k) : '?') + '</i>'; }).join('');
    return '<div class="twc-hj-it tws-it twcaca"><span class="twc-hj-ico twc-g-ceu tws-emo" aria-hidden="true">🔎</span>' +
      '<span class="twc-hj-txt"><b>' + esc(t('tit')) + ' <em class="twms-ate">· ' + esc(t('hoje', {n:e.achados.length})) + '</em></b><small>' + esc(t('dica')) + '</small>' +
      '<span class="twcaca-album" aria-label="' + esc(t('album', {n:tem})) + '">' + figs + '</span><small>' + esc(t('album', {n:tem})) + '</small></span>' +
      (e.achados.length < 3 ? '<button type="button" class="twc-hj-bt" data-a="mapa">' + esc(t('ver')) + '</button>' : '') + '</div>';
  }
  w.TW_CACA = {estado:ler, desenhar:desenhar, tocar:tocar, itemHtml:itemHtml, _sorteio:sorteio, _FIG:FIG, _NOME:NOME};
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
