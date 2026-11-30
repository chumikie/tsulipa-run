/* TsuLiPa⭐World · Lista de desejos da Zipper⭐Shop! (30/11/2026).
   Na loja, cada peça que você ainda não tem ganha um 🤍: tocar guarda na lista (até 6 peças).
   No "Esta semana" do Início aparecem as peças da lista com quanto falta (★ e uma barrinha); quando as estrelas
   já dão, o aviso vem uma vez por peça e a atendente da loja comenta ao abrir. Comprou, sai da lista sozinha.
   Fica neste aparelho, separado por conta (tw_desejos_v1). Não compra nada, não mexe em preço nem no servidor.
   API: window.TW_DESEJOS = {tem, alternar, lista, podeLevar, itemHtml}. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_DESEJOS) return;
  var CHAVE = 'tw_desejos_v1', MAX = 6;
  var TX = {
    tit:{pt:'Lista de desejos',en:'Wishlist',es:'Lista de deseos',id:'Daftar keinginan',th:'รายการที่อยากได้',ja:'ほしいものリスト'},
    falta:{pt:'faltam ★{n}',en:'★{n} to go',es:'faltan ★{n}',id:'kurang ★{n}',th:'ขาดอีก ★{n}',ja:'あと★{n}'},
    da:{pt:'já dá para levar!',en:'you can take it now!',es:'¡ya puedes llevarla!',id:'sudah bisa dibeli!',th:'ซื้อได้แล้ว!',ja:'もう買えるよ！'},
    loja:{pt:'Ir à loja',en:'Go to the shop',es:'Ir a la tienda',id:'Ke toko',th:'ไปที่ร้าน',ja:'お店へ'},
    por:{pt:'por ★{p}',en:'for ★{p}',es:'por ★{p}',id:'seharga ★{p}',th:'ราคา ★{p}',ja:'★{p}'},
    add:{pt:'Guardar na lista de desejos',en:'Add to wishlist',es:'Guardar en la lista de deseos',id:'Simpan ke daftar keinginan',th:'เก็บในรายการที่อยากได้',ja:'ほしいものリストに入れる'},
    rem:{pt:'Tirar da lista de desejos',en:'Remove from wishlist',es:'Quitar de la lista de deseos',id:'Hapus dari daftar keinginan',th:'นำออกจากรายการที่อยากได้',ja:'ほしいものリストから外す'},
    cheia:{pt:'A lista guarda até 6 peças.',en:'The wishlist holds up to 6 pieces.',es:'La lista guarda hasta 6 prendas.',id:'Daftar memuat hingga 6 barang.',th:'รายการเก็บได้สูงสุด 6 ชิ้น',ja:'リストは6つまでです。'},
    pode:{pt:'💜 Já dá para levar {i} da sua lista!',en:'💜 You can already take {i} from your wishlist!',es:'💜 ¡Ya puedes llevarte {i} de tu lista!',id:'💜 {i} dari daftarmu sudah bisa dibeli!',th:'💜 ซื้อ {i} จากรายการของคุณได้แล้ว!',ja:'💜 リストの{i}がもう買えるよ！'}
  };
  function L(){ return typeof LANG === 'string' && TX.tit[LANG] ? LANG : 'pt'; }
  function t(k, o){ var s = TX[k][L()] || TX[k].pt; if(o) Object.keys(o).forEach(function(c){ s = s.split('{' + c + '}').join(o[c]); }); return s; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function trad(s){ return typeof tr === 'function' ? tr(s) : s; }
  function dono(){
    if(typeof contaJ === 'undefined' || !contaJ) return '';
    return typeof petPhoneContaChave === 'function' ? String(petPhoneContaChave() || '') : String(contaJ.id || contaJ.nick || '');
  }
  function tudo(){ try{ var o = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
  function gravar(lista){ var k = dono(); if(!k) return; var o = tudo(); o[k] = lista; try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(e){} }
  // Peça: 'roupa_<chave>' (roupa da lojinha) ou a chave do LOJA_EXTRA / pose da loja ('det_coelho', 'pose_x', ...).
  function info(k){
    if(/^roupa_/.test(k)){
      var r = typeof perfLojaInfo === 'function' ? perfLojaInfo(k.slice(6)) : null; if(!r) return null;
      var preco = typeof w.twPrecoLoja === 'function' ? +w.twPrecoLoja(r[0], r[3]) : +r[3];
      var tem = typeof perfLojaDono === 'function' && perfLojaDono().indexOf(r[0]) >= 0;
      return {k:k, emo:r[1], nome:trad(r[2]), preco:preco, tem:tem};
    }
    var e = typeof shopExtraInfo === 'function' ? shopExtraInfo(k) : null; if(!e) return null;
    return {k:k, emo:e[1], nome:trad(e[2]), preco:+e[3], tem:typeof lojaTem === 'function' && lojaTem(k)};
  }
  function saldo(){ return Math.max(0, +(typeof starT !== 'undefined' ? starT : 0) || 0); }
  // A lista já sem o que foi comprado (ou saiu da loja).
  function lista(){
    var k = dono(); if(!k) return [];
    var bruta = Array.isArray(tudo()[k]) ? tudo()[k] : [], limpa = bruta.filter(function(x){ var i = info(x); return i && !i.tem; });
    if(limpa.length !== bruta.length && typeof perfLojaInfo === 'function' && typeof PERF_LOJA !== 'undefined') gravar(limpa);
    return limpa;
  }
  function tem(k){ return lista().indexOf(k) >= 0; }
  function alternar(k){
    var l = lista(), i = l.indexOf(k);
    if(i >= 0) l.splice(i, 1);
    else { if(l.length >= MAX){ aviso(t('cheia')); return false; } if(!info(k)) return false; l.push(k); }
    gravar(l); avisarSemana(); return i < 0;
  }
  function aviso(txt){ try{ if(w.TW_CELULAR && TW_CELULAR.toast) return TW_CELULAR.toast(txt, '🛍️'); }catch(e){} try{ if(typeof toast === 'function') toast(txt); }catch(e){} }
  function avisarSemana(){ try{ w.dispatchEvent(new Event('tw-semana')); }catch(e){} }
  function podeLevar(){
    var s = saldo(), l = lista();
    for(var i = 0; i < l.length; i++){ var x = info(l[i]); if(x && x.preco <= s) return {k:x.k, nome:x.emo + ' ' + x.nome}; }
    return null;
  }
  // Aviso único por peça quando as estrelas passam a dar (guardado junto da lista).
  function conferir(){
    var p = podeLevar(); if(!p) return;
    var k = dono(), o = tudo(), av = o['avisado:' + k] || [];
    if(av.indexOf(p.k) >= 0) return;
    av.push(p.k); o['avisado:' + k] = av.slice(-20); try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(e){}
    aviso(t('pode', {i:p.nome}));
  }
  function itemHtml(){
    if(!dono()) return '';
    var l = lista().map(info).filter(Boolean); if(!l.length) return '';
    var s = saldo();
    setTimeout(conferir, 0);
    var linhas = l.slice(0, 3).map(function(x){
      var pct = Math.min(100, Math.round(s / Math.max(1, x.preco) * 100)), ok = s >= x.preco;
      return '<span class="twd-linha' + (ok ? ' twd-ok' : '') + '"><span class="twd-nome">' + esc(x.emo + ' ' + x.nome) + ' <em>' + esc(t('por', {p:x.preco})) + '</em></span>' +
        '<i class="twd-barra" aria-hidden="true"><b style="width:' + pct + '%"></b></i><small>' + esc(ok ? t('da') : t('falta', {n:x.preco - s})) + '</small></span>';
    }).join('') + (l.length > 3 ? '<small class="twd-mais">+' + (l.length - 3) + '</small>' : '');
    return '<div class="twc-hj-it tws-it twd"><span class="twc-hj-ico twc-g-rosa tws-emo" aria-hidden="true">💜</span>' +
      '<span class="twc-hj-txt"><b>' + esc(t('tit')) + '</b>' + linhas + '</span>' +
      '<button type="button" class="twc-hj-bt" data-ir="loja">' + esc(t('loja')) + '</button></div>';
  }
  // Na loja: um coração em cada peça que ainda não é sua.
  function marcar(){
    if(typeof shopOv === 'undefined' || shopOv.hidden || !dono()) return;
    d.querySelectorAll('#shopCorpo .perfroupa').forEach(function(card){
      var compra = card.querySelector('[data-comprar],[data-comprar2]'), velho = card.querySelector('.twd-coracao');
      if(!compra){ if(velho) velho.remove(); return; }
      var k = compra.getAttribute('data-comprar') || compra.getAttribute('data-comprar2'), on = tem(k);
      var b = velho || d.createElement('button');
      b.type = 'button'; b.className = 'twd-coracao'; b.setAttribute('data-desejo', k); b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? t('rem') : t('add')); b.title = b.getAttribute('aria-label'); b.textContent = on ? '💜' : '🤍';
      if(!velho) card.appendChild(b);
    });
    if(w.TW_LOOKS) try{ TW_LOOKS.ui(); }catch(e){}   // looks e recomendação acompanham as compras
  }
  function embrulhar(nome){
    var f = w[nome]; if(typeof f !== 'function' || f.twDesejos) return false;
    var novo = function(){ var r = f.apply(this, arguments); try{ marcar(); }catch(e){} return r; };
    novo.twDesejos = true; w[nome] = novo; return true;
  }
  function ligar(n){
    var a = embrulhar('perfLojaUI'), b = embrulhar('perfLoja2UI');
    if((!a && typeof w.perfLojaUI !== 'function') || (!b && typeof w.perfLoja2UI !== 'function')){ if(n < 40) setTimeout(function(){ ligar(n + 1); }, 250); }
  }
  d.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('[data-desejo]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    var entrou = alternar(b.getAttribute('data-desejo'));
    marcar();
    if(entrou && typeof shopFalar === 'function' && typeof shopFalaTxt === 'function') shopFalar(shopFalaTxt(3));
  }, true);
  w.TW_DESEJOS = {tem:tem, alternar:alternar, lista:lista, podeLevar:podeLevar, itemHtml:itemHtml, marcar:marcar, _info:info};
  if(d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function(){ ligar(0); }); else ligar(0);
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
