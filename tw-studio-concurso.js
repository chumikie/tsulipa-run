/* TsuLiPa⭐World · Concurso semanal do Photo⭐Studio! (30/11/2026, PR #135).
   Regras (as mesmas do mural que já existe, nada novo para gravar):
   - Concorre a foto do mural que cumpre o desafio de foto do dia em que foi publicada (o desafio troca todo domingo;
     no banco ele se chama "tema da semana" do Studio).
   - Vale a semana do mural (segunda a domingo, Brasília), a mesma dos corações e da Capa do Idol⭐News!.
   - Ganha quem tiver mais corações; empate: quem publicou antes. Não dá estrelas (o ★3 do tema continua como era).
   Com public.studio_concurso() no banco (proposta 20261130_studio_concurso.sql) vem o placar parcial, o pódio da
   semana passada e a sua posição. Sem ela, o parcial sai dos dados de studio_mural() que o Studio já carrega, e o
   mapa mostra a Capa da semana (studio_capa) no lugar do vencedor.
   Mostra: painel no mural do Studio (studio.js chama painelHtml) e vitrine no Mapa, na rua do céu, onde fica o Studio. */
(function(w){
  'use strict';
  if(!w || w.TW_CONCURSO) return;
  var TEMAS = ['neon', 'ceu', 'sol', 'flores', 'palco', 'close', 'fofura'];
  var TXT = {
    pt:{tit:'Concurso da semana', regra:'Concorre a foto que cumpre o desafio de foto do dia em que foi publicada. Quem tiver mais corações até domingo vence.', vazio:'Ninguém cumpriu o desafio ainda. A primeira foto já começa na frente!',
      voce:'você', pos:'Sua foto está em {p}º de {n}.', fora:'Sua foto desta semana não cumpre o desafio de foto.', passada:'Semana passada', mapaTit:'Foto da semana passada', capaTit:'Capa da semana', ver:'Ver no Studio', parcial:'Placar parcial'},
    en:{tit:'Contest of the week', regra:'Photos that meet the photo challenge of the day they were posted compete. Most hearts by Sunday wins.', vazio:'No one has met the challenge yet. The first photo starts in the lead!',
      voce:'you', pos:'Your photo is #{p} of {n}.', fora:'Your photo this week does not meet the photo challenge.', passada:'Last week', mapaTit:'Photo of last week', capaTit:'Cover of the week', ver:'See in the Studio', parcial:'Current standings'},
    es:{tit:'Concurso de la semana', regra:'Compite la foto que cumple el reto de foto del día en que se publicó. Gana quien tenga más corazones hasta el domingo.', vazio:'Nadie cumplió el reto todavía. ¡La primera foto ya empieza ganando!',
      voce:'tú', pos:'Tu foto está en el puesto {p} de {n}.', fora:'Tu foto de esta semana no cumple el reto de foto.', passada:'Semana pasada', mapaTit:'Foto de la semana pasada', capaTit:'Portada de la semana', ver:'Ver en el Studio', parcial:'Marcador parcial'},
    id:{tit:'Kontes minggu ini', regra:'Foto yang memenuhi tantangan foto pada hari diunggah ikut bersaing. Hati terbanyak sampai Minggu menang.', vazio:'Belum ada yang memenuhi tantangan. Foto pertama langsung memimpin!',
      voce:'kamu', pos:'Fotomu di posisi {p} dari {n}.', fora:'Fotomu minggu ini tidak memenuhi tantangan foto.', passada:'Minggu lalu', mapaTit:'Foto minggu lalu', capaTit:'Sampul minggu ini', ver:'Lihat di Studio', parcial:'Klasemen sementara'},
    th:{tit:'ประกวดประจำสัปดาห์', regra:'รูปที่ผ่านภารกิจถ่ายรูปของวันที่โพสต์ได้เข้าประกวด ได้หัวใจมากที่สุดถึงวันอาทิตย์ชนะ', vazio:'ยังไม่มีใครผ่านภารกิจ รูปแรกนำไปก่อนเลย!',
      voce:'คุณ', pos:'รูปของคุณอยู่อันดับ {p} จาก {n}', fora:'รูปของคุณสัปดาห์นี้ไม่ผ่านภารกิจถ่ายรูป', passada:'สัปดาห์ที่แล้ว', mapaTit:'รูปแห่งสัปดาห์ที่แล้ว', capaTit:'ปกประจำสัปดาห์', ver:'ดูใน Studio', parcial:'คะแนนตอนนี้'},
    ja:{tit:'今週のコンテスト', regra:'投稿した日のフォトチャレンジに合った写真が参加。日曜までにハートがいちばん多い写真が優勝。', vazio:'まだチャレンジ達成の写真がありません。最初の1枚がいきなり1位！',
      voce:'あなた', pos:'あなたの写真は{n}枚中{p}位。', fora:'今週のあなたの写真はフォトチャレンジに合っていません。', passada:'先週', mapaTit:'先週のベストショット', capaTit:'今週の表紙', ver:'Studioで見る', parcial:'途中経過'}
  };
  var MEDALHA = ['🥇', '🥈', '🥉'];
  function L(){ var l = String(w.LANG || 'pt').slice(0, 2); return TXT[l] ? l : 'pt'; }
  function t(k, v){ var s = TXT[L()][k] || TXT.pt[k]; if(v) Object.keys(v).forEach(function(c){ s = s.replace('{' + c + '}', v[c]); }); return s; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]; }); }
  function logado(){ return typeof w.contaJ !== 'undefined' ? !!w.contaJ : (typeof contaJ !== 'undefined' && !!contaJ); }
  // tema de um dia 'AAAA-MM-DD' (mesma régua de private.studio_tema_de e do studio.js)
  function temaDe(dia){
    var n = Math.floor((Date.parse(String(dia).slice(0, 10) + 'T00:00:00Z') - Date.UTC(2026, 10, 1)) / 6048e5);
    return TEMAS[((n % 7) + 7) % 7];
  }
  function noTema(m){ try{ return typeof w.studioNoTemaDe === 'function' && w.studioNoTemaDe(m.escolhas || {}, temaDe(m.dia)); }catch(e){ return false; } }

  var srv = null, srvIndisp = false, capa = null, carregando = false, quando = 0, esperando = [];
  function avisar(){ var l = esperando; esperando = []; l.forEach(function(f){ try{ f(); }catch(e){} }); }
  function carregar(forcar){
    if(!logado() || typeof w.contaRpc !== 'function'){ srv = null; capa = null; return; }
    if(carregando || (!forcar && Date.now() - quando < 60e3)) return;
    carregando = true; quando = Date.now();
    var p = srvIndisp ? Promise.reject({code:'PGRST202'}) : w.contaRpc('studio_concurso');
    p.then(function(r){ srv = r && r.ok ? r : null; }, function(e){ if(e && e.code === 'PGRST202') srvIndisp = true; srv = null; })
     .then(function(){
        if(srv){ capa = null; return; }
        return w.contaRpc('studio_capa').then(function(c){ capa = c && c.nick ? c : null; }, function(){ capa = null; });
     })
     .then(function(){ carregando = false; avisar(); });
  }
  // placar parcial: do servidor, ou montado a partir do mural carregado no Studio
  function parcial(mural){
    if(srv) return {lista:srv.parcial || [], pos:srv.minha_pos, n:srv.concorrentes || 0, temMinha:(mural || []).some(function(m){ return m.minha; })};
    var lista = (mural || []).filter(noTema).slice().sort(function(a, b){
      return (+b.coracoes || 0) - (+a.coracoes || 0) || String(a.criado || '').localeCompare(String(b.criado || ''));
    });
    var pos = 0; lista.forEach(function(m, i){ if(m.minha && !pos) pos = i + 1; });
    return {lista:lista.slice(0, 3), pos:pos || null, n:lista.length, temMinha:(mural || []).some(function(m){ return m.minha; })};
  }
  function linha(m, i){
    return '<li' + (m.minha ? ' class="minha"' : '') + '><span class="stc-med" aria-hidden="true">' + MEDALHA[i] + '</span><b>' + esc(m.nick) + '</b>' +
      (m.minha ? ' <small>(' + esc(t('voce')) + ')</small>' : '') + '<span class="stc-cor">❤️ ' + (+m.coracoes || 0) + '</span></li>';
  }
  function painelHtml(mural, depois){
    if(!logado()) return '';
    carregar();
    if(carregando && depois && esperando.indexOf(depois) < 0) esperando.push(depois);
    var p = parcial(mural), h = '<section class="stconcurso" aria-labelledby="stcTit"><h3 id="stcTit">🏆 ' + esc(t('tit')) + '</h3><p class="stc-regra">' + esc(t('regra')) + '</p>';
    h += p.lista.length ? '<p class="stc-sub">' + esc(t('parcial')) + '</p><ol class="stc-lista">' + p.lista.map(linha).join('') + '</ol>' : '<p class="stc-vazio">' + esc(t('vazio')) + '</p>';
    if(p.pos) h += '<p class="stc-pos">' + esc(t('pos', {p:p.pos, n:p.n})) + '</p>';
    else if(p.temMinha) h += '<p class="stc-pos">' + esc(t('fora')) + '</p>';
    if(srv && srv.passada && srv.passada.length) h += '<p class="stc-sub">' + esc(t('passada')) + '</p><ol class="stc-lista stc-passada">' + srv.passada.map(linha).join('') + '</ol>';
    return h + '</section>';
  }
  // vitrine do mapa (rua do céu): vencedora da semana passada; sem o placar no servidor, a Capa da semana
  function vitrineMapa(depois){
    if(!logado()) return '';
    if(depois && (carregando || (!srv && !capa && Date.now() - quando > 60e3))){ esperando.push(depois); carregar(); }
    var v = srv && srv.passada && srv.passada[0], tit = t('mapaTit'), emo = '🏆';
    if(!v && capa){ v = capa; tit = t('capaTit'); emo = '📰'; }
    if(!v) return '';
    return '<h3>' + emo + ' ' + esc(tit) + '</h3><p class="stc-mapa"><b>' + esc(v.nick) + '</b> · ❤️ ' + (+v.coracoes || 0) + '</p>' +
      '<button type="button" class="twc-hj-bt" data-stc-ver>' + esc(t('ver')) + '</button>';
  }
  if(w.document) w.document.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('[data-stc-ver]');
    if(b && typeof w.studioAbrir === 'function'){ e.preventDefault(); w.studioAbrir({aba:'mural'}); }
  });
  w.TW_CONCURSO = {carregar:carregar, painelHtml:painelHtml, vitrineMapa:vitrineMapa, temaDe:temaDe, _parcial:parcial, estado:function(){ return {srv:srv, srvIndisp:srvIndisp, capa:capa}; }};
})(typeof window !== 'undefined' ? window : null);
