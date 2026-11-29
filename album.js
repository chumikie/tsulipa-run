/* TsuLiPa⭐World — Álbum de cards do Star⭐Gacha! (só leitura).
   Um espaço para cada Idol da vitrine; os cards que você já tirou ficam no lugar, os outros mostram "?".
   Os dados vêm da consulta album_cards (proposta para o Supabase: docs/ALBUM_CARDS_SUPABASE.md).
   Enquanto ela não existir no banco, o álbum mostra os espaços e avisa que começa em breve.
   Este arquivo só declara funções e tabelas. */
// Microtextos do resumo em todos os seis idiomas do site.
var ALBUM_RESUMO_TR = {
  pt:['Cards repetidos','Próxima meta','faltam'],
  en:['Duplicate cards','Next milestone','remaining'],
  es:['Cards repetidos','Próxima meta','faltan'],
  id:['Kartu duplikat','Target berikutnya','kurang'],
  th:['การ์ดซ้ำ','เป้าหมายถัดไป','เหลืออีก'],
  ja:['重複カード','次の目標','あと']
};
function albumResumoTexto(i){
  var l=typeof LANG==='string'&&ALBUM_RESUMO_TR[LANG]?LANG:'pt';
  return ALBUM_RESUMO_TR[l][i];
}
function albumBattleTexto(){
  var textos = {pt:'Monte seu trio de cards',en:'Build your card trio',es:'Arma tu trío de cartas',
    id:'Susun trio kartumu',th:'จัดทีมการ์ดสามใบ',ja:'カードで3人のユニットを組む'};
  return textos[typeof LANG === 'string' ? LANG : 'pt'] || textos.pt;
}
var ALBUM_POR_PAGINA = 9;
var albumPag = 0, albumDados = null, albumPronto = false;
function albumIdols(){
  var L = typeof hubIdolsDados !== 'undefined' && hubIdolsDados && Array.isArray(hubIdolsDados.idols) ? hubIdolsDados.idols : [];
  return L.filter(function(p){ return p && p.nick; }).map(function(p){ return String(p.nick); }).sort(function(a, b){ return a.localeCompare(b); });
}
function albumAbrir(){
  if(!contaJ){ contaEntrar(); return; }
  if($('albumTit')) $('albumTit').textContent = '📖 ' + tr('Álbum de cards');   // título completo por qualquer caminho (missões, Camarim, Gacha)
  albumOv.hidden = false; albumOv.scrollTop = 0; albumPag = 0; albumDados = null; albumPronto = false;
  if(typeof hubIdolsCarregar === 'function' && !(typeof hubIdolsDados !== 'undefined' && hubIdolsDados)) hubIdolsCarregar();
  albumUI();
  albumMetasSrv = null;
  contaRpc('album_metas').then(function(r){ albumMetasSrv = r && r.ok ? r : null; albumUI(); }).catch(function(){});   // prêmios das metas (21/11/2026)
  contaRpc('album_cards').then(function(L){ albumDados = Array.isArray(L) ? L : []; albumPronto = true; albumUI(); })
    .catch(function(){ albumDados = []; albumPronto = false; albumUI(); });
}
function albumFechar(){ albumOv.hidden = true; if(typeof TW_ALBUM_FOTOS !== 'undefined') TW_ALBUM_FOTOS.conferir(); petLifeRetornar('album'); }
function albumUI(){
  var corpo = $('albumCorpo'); if(!corpo) return;
  var nomes = albumIdols(), tenho = {};
  (albumDados || []).forEach(function(c){ var n = c && c.card && c.card.nick; if(n && !tenho[n]) tenho[n] = c; });
  // quem saiu no álbum mas não está mais na vitrine continua com o seu espaço
  Object.keys(tenho).forEach(function(n){ if(nomes.indexOf(n) < 0) nomes.push(n); });
  var total = nomes.length, achados = nomes.filter(function(n){ return tenho[n]; }).length;
  // Contagem informativa baseada exclusivamente em album_cards(). Repetidos não
  // são moeda nem "pó de estrela" enquanto não existir regra de servidor aprovada.
  var repetidos = Object.keys(tenho).reduce(function(n, nick){
    var vezes = Number(tenho[nick].vezes);
    return n + (Number.isFinite(vezes) ? Math.max(0, Math.floor(vezes) - 1) : 0);
  }, 0);
  var proximaMeta = ALBUM_METAS.find(function(m){ return m[0] > achados; });
  var pags = Math.max(1, Math.ceil(total / ALBUM_POR_PAGINA)); albumPag = Math.min(albumPag, pags - 1);
  var pg = nomes.slice(albumPag * ALBUM_POR_PAGINA, (albumPag + 1) * ALBUM_POR_PAGINA), lista = [];
  var h = '<p class="albumprog"><b>' + achados + '</b> / ' + total + ' ' + escHtml(tr('Idols no seu álbum')) + '</p>' +
    '<div class="albumbarra" aria-hidden="true"><i style="width:' + (total ? Math.round(achados / total * 100) : 0) + '%"></i></div>';
  h += albumMetasHtml(achados);
  if(typeof TW_ALBUM_FOTOS !== 'undefined') h += TW_ALBUM_FOTOS.html();
  if(albumPronto){
    h += '<p class="albumresumo" aria-live="polite">🃏 ' + achados + ' / ' + total +
      ' · ' + escHtml(albumResumoTexto(0)) + ': <b>' + repetidos + '</b>' +
      (proximaMeta ? ' · ' + escHtml(albumResumoTexto(1)) + ': ' +
        proximaMeta[0] + ' (' + escHtml(albumResumoTexto(2)) + ' ' + (proximaMeta[0] - achados) + ')' : '') +
      '</p>';
  }
  if(albumDados === null) h += '<p class="perfcarr">' + escHtml(tr('Carregando...')) + '</p>';
  else if(!albumPronto) h += '<p class="albumaviso">🛠️ ' + escHtml(tr('O álbum começa a guardar seus cards em breve. Por enquanto, veja quem falta!')) + '</p>';
  h += '<div class="albumgrade">' + pg.map(function(n){
    var c = tenho[n];
    if(!c) return '<div class="albumslot vazio"><div class="cardvazio"><b>🃏</b><span>?</span></div><small>' + escHtml(n) + '</small></div>';
    var i = lista.push(c) - 1;
    return '<button type="button" class="albumslot" data-cardz="album|' + i + '" title="' + escHtml(tr('Ver card')) + '"><canvas id="albumCv' + i + '" width="360" height="504"></canvas><small>' + escHtml(n) + (+c.vezes > 1 ? ' ×' + (+c.vezes) : '') + '</small></button>';
  }).join('') + '</div>';
  if(pags > 1) h += '<div class="albumpags"><button type="button" class="btn alt" data-album="-1"' + (albumPag ? '' : ' disabled') + '>◀</button><span>' + (albumPag + 1) + ' / ' + pags + '</span><button type="button" class="btn alt" data-album="1"' + (albumPag < pags - 1 ? '' : ' disabled') + '>▶</button></div>';
  if(albumPronto) h += '<div class="btns"><button type="button" class="btn" id="albumTrocar">🔁 ' + escHtml(tr('Trocar cards')) + '</button></div>';
  if(typeof battleAbrir === 'function') h += '<div class="btns"><button type="button" class="btn alt" id="albumBattle">Idol⭐Battle! · ' + escHtml(albumBattleTexto()) + '</button></div>';
  var fotos = typeof TW_ALBUM_FOTOS !== 'undefined' && corpo.querySelector('details.album-fotos');
  corpo.innerHTML = h;
  if(fotos && fotos.open && corpo.querySelector('details.album-fotos')) corpo.querySelector('details.album-fotos').replaceWith(fotos);
  if(typeof TW_ALBUM_FOTOS !== 'undefined') TW_ALBUM_FOTOS.conferir();
  cardsMem.album = lista;
  lista.forEach(function(c, i){ var cv = $('albumCv' + i); if(cv && c.card) try{ gachaCardDesenhar(cv, cardsDados(c)); }catch(e){} });
}
// metas de coleção (só visuais): 5, 15, 30 e 50 Idols. A primeira vez que alcança uma, comemora uma vez neste aparelho.
var ALBUM_METAS = [[5, '🌱'], [15, '🌸'], [30, '💎'], [50, '👑']];
// 21/11/2026: cada meta paga uma vez (album_meta_resgatar, conferido no servidor) e o álbum diz quanto falta
var albumMetasSrv = null;
function albumMetaResgatar(meta, bt){
  if(bt) bt.disabled = true;
  contaRpc('album_meta_resgatar', {p_meta: meta}).then(function(r){
    if(r && r.ok){
      if(typeof r.stars === 'number'){ starT = r.stars; try{ localStorage.setItem('brs48cr_st', starT); }catch(e){} if(typeof setBest === 'function') setBest(); }
      if(typeof contaAviso === 'function') contaAviso('🎁 +★' + r.premio);
      if(albumMetasSrv) (albumMetasSrv.metas || []).forEach(function(m){ if(m.meta === meta) m.resgatado = true; });
      albumUI();
    } else if(bt) bt.disabled = false;
  }).catch(function(){ if(bt) bt.disabled = false; });
}
// 29/11/2026: o botão não usa mais onclick="" no HTML (a política de scripts do site bloqueia atributos on*); um ouvinte só, no documento.
var albumMetaOuvinte = false;
function albumMetasExtras(achados){
  if(!albumMetaOuvinte && typeof document !== 'undefined'){ albumMetaOuvinte = true;
    document.addEventListener('click', function(e){ var b = e.target && e.target.closest && e.target.closest('.albummetapremio[data-meta]'); if(b) albumMetaResgatar(+b.getAttribute('data-meta'), b); }); }
  var h = '', prox = ALBUM_METAS.filter(function(m){ return achados < m[0]; })[0];
  if(prox) h += '<p class="albummetafalta">' + escHtml(tr('Faltam {n} Idols para a próxima meta').replace('{n}', prox[0] - achados)) + '</p>';
  (albumMetasSrv && albumMetasSrv.metas || []).forEach(function(m){
    if(m.ok && !m.resgatado) h += '<button type="button" class="btn albummetapremio" data-meta="' + (+m.meta) + '">🎁 ' +
      escHtml(tr('Pegar ★{p} da meta de {n} Idols').replace('{p}', +m.premio).replace('{n}', +m.meta)) + '</button>';
  });
  return h;
}
function albumMetasHtml(achados){
  if(!albumPronto) return '';
  var visto = 0; try{ visto = +localStorage.getItem('tw_album_meta') || 0; }catch(e){}
  var nova = 0;
  var h = '<div class="albummetas">' + ALBUM_METAS.map(function(m){
    var ok = achados >= m[0]; if(ok && m[0] > visto) nova = m[0];
    return '<span class="albummeta' + (ok ? ' ok' : '') + '" title="' + m[0] + ' Idols"><i>' + m[1] + '</i><b>' + m[0] + '</b></span>';
  }).join('') + '</div>';
  h += albumMetasExtras(achados);
  if(nova){ try{ localStorage.setItem('tw_album_meta', String(nova)); }catch(e){}
    h += '<p class="albummetanova">✨ ' + escHtml(tr('Nova meta do álbum: {n} Idols!').replace('{n}', nova)) + '</p>';
    if(typeof sfx !== 'undefined' && sfx && sfx.rank) try{ sfx.rank(); }catch(e){} }
  return h;
}
function albumPagina(d){ albumPag = Math.max(0, albumPag + d); albumUI(); if(sfx && sfx.card) try{ sfx.card(); }catch(e){} }
