/* TsuLiPa⭐World · Passatempos do dia (21/11/2026 · PR das melhorias, parte 5).
   Inspirados nos joguinhos antigos do site da Turma da Mônica: caça-palavras, 5 diferenças e labirinto, rápidos,
   desenhados aqui mesmo no Canvas e iguais para todo mundo no mesmo dia (sorteio pelo dia de Brasília).
   Cada um vale ★5 uma vez por dia (passatempo_feito); fazer os três no mesmo dia dá a insígnia 🧩 Passatempo em dia.
   29/11/2026: mais dois, Chamada da plateia e Quiz da semana. Continuam valendo ★ só os 3 primeiros do dia (teto ★15);
   os novos só pagam depois da migração supabase/sql/proposta/20261129_passatempos_cinco.sql (até lá, só diversão).
   Entra no "Hoje" e no Menu. Atalhos: [data-twpa="abrir"] e [data-twpa="caca"|"dif"|"lab"|"plateia"|"quiz"].
   API: window.TW_PASSA = {t, feitos, abrir, contaMudou}. */
(function(){
  'use strict';
  var TXT = {
    tit:{pt:'Passatempos do dia',en:'Daily puzzles',es:'Pasatiempos del día',id:'Teka-teki harian',th:'เกมคลายเครียดประจำวัน',ja:'今日のあそび'},
    sub:{pt:'{f}/3 feitos · ★{p} cada',en:'{f}/3 done · ★{p} each',es:'{f}/3 hechos · ★{p} cada uno',id:'{f}/3 selesai · ★{p} masing-masing',th:'ทำแล้ว {f}/3 · ★{p} ต่ออัน',ja:'{f}/3 クリア · 各★{p}'},
    subOk:{pt:'Os 3 de hoje feitos!',en:'All 3 done today!',es:'¡Los 3 de hoy hechos!',id:'Ketiganya selesai hari ini!',th:'ทำครบ 3 อย่างวันนี้แล้ว!',ja:'今日の3つクリア！'},
    jogar:{pt:'Jogar',en:'Play',es:'Jugar',id:'Main',th:'เล่น',ja:'あそぶ'},
    caca:{pt:'Caça-palavras',en:'Word search',es:'Sopa de letras',id:'Cari kata',th:'ค้นหาคำ',ja:'ことばさがし'},
    dif:{pt:'5 diferenças',en:'Spot 5 differences',es:'5 diferencias',id:'5 perbedaan',th:'จับผิดภาพ 5 จุด',ja:'まちがいさがし5つ'},
    lab:{pt:'Labirinto',en:'Maze',es:'Laberinto',id:'Labirin',th:'เขาวงกต',ja:'めいろ'},
    cacaDica:{pt:'Toque na primeira e na última letra de cada palavra.',en:'Tap the first and last letter of each word.',es:'Toca la primera y la última letra de cada palabra.',id:'Ketuk huruf pertama dan terakhir tiap kata.',th:'แตะตัวอักษรตัวแรกและตัวสุดท้ายของแต่ละคำ',ja:'ことばの最初と最後の文字をタップしてね。'},
    difDica:{pt:'Toque nas 5 coisas que mudaram na foto de baixo.',en:'Tap the 5 things that changed in the bottom picture.',es:'Toca las 5 cosas que cambiaron en la foto de abajo.',id:'Ketuk 5 hal yang berubah di gambar bawah.',th:'แตะ 5 จุดที่เปลี่ยนไปในรูปล่าง',ja:'下の絵でちがう5か所をタップしてね。'},
    dica:{pt:'Dica',en:'Hint',es:'Pista',id:'Petunjuk',th:'คำใบ้',ja:'ヒント'},
    dicaSem:{pt:'Sem estrelas: a dica só ajuda a brincar.',en:'No stars lost: hints only help you play.',es:'No pierdes estrellas: la pista solo ayuda a jugar.',id:'Tidak ada bintang yang hilang: petunjuk hanya membantu bermain.',th:'ไม่เสียดาว: คำใบ้ช่วยให้เล่นง่ายขึ้นเท่านั้น',ja:'スターは減りません。ヒントは遊びを助けるだけです。'},
    recomecar:{pt:'Recomeçar',en:'Restart',es:'Reiniciar',id:'Mulai ulang',th:'เริ่มใหม่',ja:'やり直す'},
    passosN:{pt:'{n} passos',en:'{n} steps',es:'{n} pasos',id:'{n} langkah',th:'{n} ก้าว',ja:'{n}歩'},
    labDica:{pt:'Leve o gatinho até o microfone (setas, deslizar ou teclado).',en:'Take the kitten to the microphone (arrows, swipe or keyboard).',es:'Lleva al gatito hasta el micrófono (flechas, deslizar o teclado).',id:'Bawa anak kucing ke mikrofon (panah, geser, atau keyboard).',th:'พาลูกแมวไปหาไมโครโฟน (ลูกศร ปัด หรือคีย์บอร์ด)',ja:'子ねこをマイクまで連れていこう（矢印・スワイプ・キーボード）。'},
    achou:{pt:'{n}/{t} achadas',en:'{n}/{t} found',es:'{n}/{t} encontradas',id:'{n}/{t} ketemu',th:'เจอแล้ว {n}/{t}',ja:'{n}/{t} みつけた'},
    pronto:{pt:'Conseguiu! 🎉',en:'You did it! 🎉',es:'¡Lo lograste! 🎉',id:'Berhasil! 🎉',th:'ทำได้แล้ว! 🎉',ja:'できた！🎉'},
    ganhou:{pt:'{j}: +★{p}',en:'{j}: +★{p}',es:'{j}: +★{p}',id:'{j}: +★{p}',th:'{j}: +★{p}',ja:'{j}: +★{p}'},
    jaFeito:{pt:'Hoje este já valeu estrelas; jogar de novo é só pela diversão.',en:'This one already paid stars today; replay just for fun.',es:'Este ya dio estrellas hoy; jugar de nuevo es solo por diversión.',id:'Yang ini sudah memberi bintang hari ini; main lagi cuma untuk seru-seruan.',th:'อันนี้ได้ดาววันนี้แล้ว เล่นอีกเพื่อความสนุก',ja:'今日はもうスター獲得ずみ。あとはお楽しみで！'},
    semConta:{pt:'Entre com Google para ganhar as estrelas.',en:'Sign in with Google to earn the stars.',es:'Entra con Google para ganar las estrellas.',id:'Masuk dengan Google untuk dapat bintang.',th:'เข้าสู่ระบบด้วย Google เพื่อรับดาว',ja:'スターをもらうにはGoogleでログインしてね。'},
    voltar:{pt:'Voltar',en:'Back',es:'Volver',id:'Kembali',th:'กลับ',ja:'もどる'},
    fechar:{pt:'Fechar',en:'Close',es:'Cerrar',id:'Tutup',th:'ปิด',ja:'とじる'},
    cima:{pt:'Cima',en:'Up',es:'Arriba',id:'Atas',th:'ขึ้น',ja:'うえ'},
    baixo:{pt:'Baixo',en:'Down',es:'Abajo',id:'Bawah',th:'ลง',ja:'した'},
    esq:{pt:'Esquerda',en:'Left',es:'Izquierda',id:'Kiri',th:'ซ้าย',ja:'ひだり'},
    dir:{pt:'Direita',en:'Right',es:'Derecha',id:'Kanan',th:'ขวา',ja:'みぎ'},
    salvar:{pt:'Salvar PNG',en:'Save PNG',es:'Guardar PNG',id:'Simpan PNG',th:'บันทึก PNG',ja:'PNGで保存'},
    semIdol:{pt:'Abra o jogo uma vez para montar o seu Idol.',en:'Open the game once to set up your Idol.',es:'Abre el juego una vez para crear tu Idol.',id:'Buka gim sekali untuk membuat Idol-mu.',th:'เปิดเกมหนึ่งครั้งเพื่อสร้างไอดอลของคุณ',ja:'一度ゲームを開いてアイドルを作ってね。'},
    parte:{"pt":"Área {n} de {t}. Enter para pintar.","en":"Area {n} of {t}. Enter to paint.","es":"Área {n} de {t}. Enter para pintar.","id":"Area {n} dari {t}. Enter untuk mewarnai.","th":"พื้นที่ {n} จาก {t} กด Enter เพื่อระบายสี","ja":"エリア {n}/{t}。Enterでぬる。"},
    pintou:{"pt":"Cor aplicada.","en":"Color applied.","es":"Color aplicado.","id":"Warna diterapkan.","th":"ระบายสีแล้ว","ja":"色をぬりました。"},
    objeto:{"pt":"Objeto {n} de {t}. Enter para conferir.","en":"Object {n} of {t}. Enter to check.","es":"Objeto {n} de {t}. Enter para comprobar.","id":"Objek {n} dari {t}. Enter untuk memeriksa.","th":"วัตถุ {n} จาก {t} กด Enter เพื่อตรวจสอบ","ja":"オブジェクト {n}/{t}。Enterでチェック。"},
    difTeclas:{"pt":"Encontre as diferenças. Setas escolhem um objeto; Enter confere.","en":"Find the differences. Arrows select an object; Enter checks.","es":"Encuentra las diferencias. Las flechas eligen un objeto; Enter comprueba.","id":"Cari perbedaan. Panah memilih objek; Enter memeriksa.","th":"ค้นหาจุดต่าง ใช้ลูกศรเลือกวัตถุและ Enter เพื่อตรวจสอบ","ja":"まちがいさがし。矢印で選び、Enterでチェック。"},
    plateia:{pt:'Chamada da plateia',en:'Crowd call',es:'Grito del público',id:'Seruan penonton',th:'เสียงเชียร์จากผู้ชม',ja:'コール＆MIX'},
    quiz:{pt:'Quiz da semana',en:'Weekly quiz',es:'Quiz de la semana',id:'Kuis mingguan',th:'ควิซประจำสัปดาห์',ja:'今週のクイズ'},
    escolha:{pt:'escolha 3 dos 5',en:'pick 3 of the 5',es:'elige 3 de los 5',id:'pilih 3 dari 5',th:'เลือก 3 จาก 5',ja:'5つから3つ選んでね'},
    extra:{pt:'só diversão',en:'just for fun',es:'solo diversión',id:'sekadar seru',th:'เล่นสนุก',ja:'おたのしみ'},
    plaDica:{pt:'Toque (ou aperte Espaço) quando a fala chegar no círculo. Acerte 12 de 16.',en:'Tap (or press Space) when the call reaches the circle. Hit 12 of 16.',es:'Toca (o pulsa Espacio) cuando el grito llegue al círculo. Acierta 12 de 16.',id:'Ketuk (atau tekan Spasi) saat seruan sampai di lingkaran. Kena 12 dari 16.',th:'แตะ (หรือกด Space) เมื่อคำเชียร์ถึงวงกลม ให้โดน 12 จาก 16',ja:'コールが円に来たらタップ（またはスペース）。16回中12回成功で達成。'},
    comecar:{pt:'Começar',en:'Start',es:'Empezar',id:'Mulai',th:'เริ่ม',ja:'スタート'},
    plaPlacar:{pt:'{n}/16 no tempo',en:'{n}/16 on time',es:'{n}/16 a tiempo',id:'{n}/16 tepat waktu',th:'ตรงจังหวะ {n}/16',ja:'タイミング {n}/16'},
    plaQuase:{pt:'{n}/16: quase! Precisa de 12. Tente de novo.',en:'{n}/16: so close! You need 12. Try again.',es:'{n}/16: ¡casi! Necesitas 12. Inténtalo de nuevo.',id:'{n}/16: hampir! Perlu 12. Coba lagi.',th:'{n}/16: เกือบแล้ว! ต้อง 12 ลองอีกครั้ง',ja:'{n}/16：おしい！12回必要。もう一度。'},
    quizDica:{pt:'5 perguntas sobre o trio e o TsuLiPa⭐World. Acerte 4 para valer.',en:'5 questions about the trio and TsuLiPa⭐World. Get 4 right to count.',es:'5 preguntas sobre el trío y TsuLiPa⭐World. Acierta 4 para que cuente.',id:'5 pertanyaan tentang trio dan TsuLiPa⭐World. Benar 4 agar dihitung.',th:'5 คำถามเกี่ยวกับทริโอและ TsuLiPa⭐World ตอบถูก 4 ข้อจึงนับ',ja:'トリオとTsuLiPa⭐Worldのクイズ5問。4問正解で達成。'},
    quizN:{pt:'Pergunta {n} de 5',en:'Question {n} of 5',es:'Pregunta {n} de 5',id:'Pertanyaan {n} dari 5',th:'คำถามที่ {n} จาก 5',ja:'第{n}問 / 5'},
    quizCerto:{pt:'Isso! ✓',en:'Right! ✓',es:'¡Eso! ✓',id:'Benar! ✓',th:'ถูกต้อง! ✓',ja:'正解！✓'},
    quizErrado:{pt:'Era: {r}',en:'It was: {r}',es:'Era: {r}',id:'Jawabannya: {r}',th:'คำตอบคือ: {r}',ja:'正解は：{r}'},
    quizFim:{pt:'{n}/5 certas. Precisa de 4: tente de novo.',en:'{n}/5 right. You need 4: try again.',es:'{n}/5 correctas. Necesitas 4: inténtalo de nuevo.',id:'{n}/5 benar. Perlu 4: coba lagi.',th:'ถูก {n}/5 ต้อง 4 ข้อ ลองอีกครั้ง',ja:'{n}/5問正解。4問必要：もう一度。'},
    seguir:{pt:'Próxima',en:'Next',es:'Siguiente',id:'Berikutnya',th:'ถัดไป',ja:'つぎへ'},
    insignia:{pt:'Os 3 passatempos de hoje! 🧩',en:'All 3 puzzles today! 🧩',es:'¡Los 3 pasatiempos de hoy! 🧩',id:'3 teka-teki hari ini! 🧩',th:'ครบ 3 เกมวันนี้! 🧩',ja:'今日の3つ全部！🧩'}
  };
  var PREMIO = 5, TIPOS = ['caca', 'dif', 'lab', 'plateia', 'quiz'], PAGOS = 3, NOVOS = ['plateia', 'quiz'];   // 29/11: 5 passatempos, os 3 primeiros do dia valem ★ (o teto diário continua ★15)
  function L(){ var l = typeof LANG === 'string' ? LANG : 'pt'; return TXT.tit[l] ? l : 'pt'; }
  function t(k, v){ var s = (TXT[k] && (TXT[k][L()] || TXT[k].pt)) || k; return s.replace(/\{(\w+)\}/g, function(_, n){ return v && v[n] != null ? v[n] : ''; }); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function logado(){ return typeof contaJ !== 'undefined' && !!contaJ; }
  function rpc(n, a){ return typeof contaRpc === 'function' ? contaRpc(n, a) : Promise.reject(new Error('sem conta')); }
  function lerLS(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function gravarLS(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function aviso(txt, ic){ if(window.TW_CELULAR && TW_CELULAR.toast) TW_CELULAR.toast(txt, ic || '🧩'); else if(typeof contaAviso === 'function') contaAviso(txt); }
  function som(f, d){ if(typeof beep === 'function') try{ beep(f, d || .05, 'triangle', .04); }catch(e){} }
  function redesenhar(){ try{ window.dispatchEvent(new Event('tw-semana')); }catch(e){} }
  function hoje(){ return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); }   // Brasília
  // sorteio do dia: o mesmo para todo mundo
  function semente(s){ var h = 1779033703 ^ s.length; for(var i = 0; i < s.length; i++){ h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
  function sorteio(s){ var a = semente(s); return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var r = Math.imul(a ^ a >>> 15, 1 | a); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }

  // ---------- o que já foi feito hoje ----------
  var feitosSrv = null, feitosDia = '', servidorNovos = true;   // vira false se o servidor ainda recusar os tipos novos (migração não aplicada)
  function chaveLocal(){ return 'tw_passa:' + hoje(); }
  function feitos(){
    var loc = (lerLS(chaveLocal()) || '').split(',').filter(Boolean);
    var srv = feitosDia === hoje() && feitosSrv ? feitosSrv : [];
    return TIPOS.filter(function(k){ if(NOVOS.indexOf(k) >= 0 && logado() && !servidorNovos) return srv.indexOf(k) >= 0; return loc.indexOf(k) >= 0 || srv.indexOf(k) >= 0; });
  }
  function carregar(){
    if(!logado()) return;
    rpc('passatempos_hoje').then(function(r){ if(r && Array.isArray(r.feitos)){ feitosSrv = r.feitos; feitosDia = hoje(); redesenhar(); } }).catch(function(){});
  }
  function concluir(tipo){
    var antes = feitos(), loc = (lerLS(chaveLocal()) || '').split(',').filter(Boolean);
    if(loc.indexOf(tipo) < 0){ loc.push(tipo); gravarLS(chaveLocal(), loc.join(',')); }
    som(1319, .12); setTimeout(function(){ som(1568, .14); }, 110);
    var depois = feitos();
    if(depois.length === 3 && antes.length < 3 && typeof conqGanhar === 'function'){ try{ if(conqGanhar('jogo_passatempo')) aviso(t('insignia'), '🧩'); }catch(e){} }
    if(!logado()){ status(t('pronto') + ' ' + t('semConta')); redesenhar(); return; }
    rpc('passatempo_feito', {p_tipo:tipo}).then(function(r){
      if(r && r.ok){
        feitosSrv = (feitosDia === hoje() && feitosSrv ? feitosSrv : []).concat([tipo]); feitosDia = hoje();
        if(r.pago){ if(typeof r.stars === 'number' && typeof starT !== 'undefined'){ starT = r.stars; gravarLS('brs48cr_st', starT); if(typeof setBest === 'function') setBest(); } aviso(t('ganhou', {j:t(tipo), p:r.premio || PREMIO}), '🌟'); status(t('pronto') + ' +★' + (r.premio || PREMIO)); }
        else status(t('pronto'));
      } else { if(r && r.erro === 'tipo' && NOVOS.indexOf(tipo) >= 0) servidorNovos = false; status(t('pronto')); }
      redesenhar();
    }).catch(function(){ status(t('pronto')); redesenhar(); });
  }

  // ---------- janela ----------
  var ov = null, voltarFoco = null, jogo = null;
  function fechar(){ jogo = null; if(ov){ ov.hidden = true; ov.replaceChildren(); } var f = voltarFoco; voltarFoco = null; if(f && f.isConnected) try{ f.focus(); }catch(e){} }
  function janela(html){
    if(!ov){
      ov = document.createElement('div'); ov.className = 'ov twp-ov twk-ov twpa-ov'; ov.hidden = true; document.body.appendChild(ov);
      ov.addEventListener('click', function(e){ if(e.target === ov || (e.target.closest && e.target.closest('[data-twpa-x]'))) fechar(); });
    }
    if(ov.hidden){ var at = document.activeElement; voltarFoco = at && at !== document.body ? at : null; }
    ov.innerHTML = '<div class="panel twp-panel twk-panel twpa-panel" role="dialog" aria-modal="true" aria-labelledby="twpaTit">' + html + '</div>';
    ov.hidden = false;
    var foco = ov.querySelector('[data-twpa-foco]') || ov.querySelector('.btn'); if(foco) try{ foco.focus(); }catch(e){}
  }
  function efeito(el, nome){
    if(!el)return;el.classList.remove(nome);void el.offsetWidth;el.classList.add(nome);
  }
  function status(txt){ var s = ov && ov.querySelector('.twpa-status'); if(s) s.textContent = txt; }
  window.addEventListener('keydown', function(e){
    if(!ov || ov.hidden) return;
    if(e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); fechar(); return; }
    if(jogo && jogo.tecla && /^Arrow/.test(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); jogo.tecla(e.key); return; }
    if(e.key !== 'Tab') return;
    var it = Array.from(ov.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')).filter(function(el){ return !el.disabled && el.getClientRects().length; });
    if(!it.length) return;
    var a = document.activeElement, p = it[0], u = it[it.length - 1];
    if(e.shiftKey && (a === p || !ov.contains(a))){ e.preventDefault(); e.stopImmediatePropagation(); u.focus(); }
    else if(!e.shiftKey && (a === u || !ov.contains(a))){ e.preventDefault(); e.stopImmediatePropagation(); p.focus(); }
  }, true);
  function topo(tipo){
    return '<h2 class="twp-tit" id="twpaTit">' + icone(tipo) + esc(tipo ? t(tipo) : t('tit')) + '</h2>';
  }
  function rodape(){ return '<p class="twpa-status" role="status" aria-live="polite"></p><div class="btns"><button type="button" class="btn alt" data-twpa="abrir">' + esc(t('voltar')) + '</button><button type="button" class="btn alt" data-twpa-x>' + esc(t('fechar')) + '</button></div>'; }
  function abrir(){
    jogo = null; carregar();
    var f = feitos();
    janela(topo() + '<ul class="twpa-lista">' + TIPOS.map(function(k){
      var ok = f.indexOf(k) >= 0;
      return '<li><button type="button" class="twpa-item' + (ok ? ' ok' : '') + '" data-twpa="' + k + '"><span class="twpa-ic" aria-hidden="true">' + icone(k) + '</span><b>' + esc(t(k)) + '</b><em>' + (ok ? '✓' : f.length >= PAGOS ? esc(t('extra')) : '★' + PREMIO) + '</em></button></li>';
    }).join('') + '</ul><p class="twk-nota">' + esc(f.length >= PAGOS ? t('subOk') : t('sub', {f:f.length, p:PREMIO}) + ' · ' + t('escolha')) + '</p><div class="btns"><button type="button" class="btn alt" data-twpa-x>' + esc(t('fechar')) + '</button></div>');
  }
  function aviso1(tipo){ return feitos().indexOf(tipo) >= 0 ? '<p class="twk-nota">' + esc(t('jaFeito')) + '</p>' : ''; }

  // Pequenas peças do palco, desenhadas localmente; não dependem da fonte de emojis.
  function selo(x,k,cx,cy,s){
    x.save();x.translate(cx,cy);x.scale(s/30,s/30);x.lineWidth=1.6;x.lineJoin='round';x.lineCap='round';x.strokeStyle='#49306e';
    function el(a,b,rx,ry,c){x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,Math.PI*2);x.fill();x.stroke();}
    function linha(a,b,c,d){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();}
    function estrela(a,b,r,c){x.fillStyle=c;x.beginPath();for(var i=0;i<10;i++){var t=i*Math.PI/5-Math.PI/2,R=i%2?r*.45:r;x[i?'lineTo':'moveTo'](a+Math.cos(t)*R,b+Math.sin(t)*R);}x.closePath();x.fill();x.stroke();}
    if(k==='estrela'||k==='brilho'||k==='sol'){estrela(0,0,12,k==='sol'?'#ffae58':'#ffd166');if(k==='brilho')estrela(10,-9,4,'#ff9dcc');}
    else if(k==='coracao'||k==='luz'){x.fillStyle=k==='luz'?'#9b70f0':'#ff82bb';x.beginPath();x.moveTo(0,11);x.bezierCurveTo(-23,-2,-10,-20,0,-9);x.bezierCurveTo(10,-20,23,-2,0,11);x.fill();x.stroke();if(k==='luz'){x.fillStyle='#ece0ff';x.fillRect(-2,10,4,8);x.strokeRect(-2,10,4,8);}}
    else if(k==='mic'){x.save();x.rotate(.4);x.fillStyle='#9d7de6';x.fillRect(-3,-1,6,15);x.strokeRect(-3,-1,6,15);el(0,-7,7,8,'#c9ddf6');linha(-5,-7,5,-7);linha(-4,-3,4,-3);x.restore();}
    else if(k==='nota'||k==='duasNotas'){x.lineWidth=3;x.strokeStyle='#8050d0';linha(3,7,3,-12);linha(3,-12,12,-9);el(-2,8,6,4,'#9d7de6');if(k==='duasNotas'){linha(12,-9,12,5);el(8,6,5,4,'#ff8dbd');}}
    else if(k==='flor'){for(var j=0;j<5;j++)el(Math.cos(j*1.26)*7,Math.sin(j*1.26)*7,5,5,'#ffa3ce');el(0,0,4,4,'#ffd166');}
    else if(k==='dango'){x.strokeStyle='#9a6c42';x.lineWidth=3;linha(0,-13,0,15);el(0,8,6,6,'#a8e2ac');el(0,-1,6,6,'#fff4de');el(0,-10,6,6,'#ffafcd');}
    else if(k==='laco'){x.fillStyle='#ff8cba';x.beginPath();x.moveTo(0,0);x.lineTo(-12,-9);x.quadraticCurveTo(-17,0,-12,9);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(0,0);x.lineTo(12,-9);x.quadraticCurveTo(17,0,12,9);x.closePath();x.fill();x.stroke();el(0,0,4,5,'#c799f4');}
    else if(k==='lua'){x.fillStyle='#ffe5a3';x.beginPath();x.moveTo(6,-13);x.bezierCurveTo(-18,-16,-18,15,6,13);x.bezierCurveTo(-4,7,-4,-7,6,-13);x.fill();x.stroke();}
    else if(k==='folha'){x.fillStyle='#b6eb8a';x.beginPath();x.moveTo(-10,11);x.quadraticCurveTo(-15,-13,13,-12);x.quadraticCurveTo(15,12,-10,11);x.fill();x.stroke();linha(-10,11,8,-7);}
    else if(k==='disco'){el(0,0,13,13,'#9da5f5');el(0,0,6,6,'#f5b4d8');el(0,0,2,2,'#fff');linha(-9,-3,-3,-9);}
    else if(k==='morango'){x.fillStyle='#ff7c9e';x.beginPath();x.moveTo(-11,-7);x.quadraticCurveTo(-16,2,0,14);x.quadraticCurveTo(16,2,11,-7);x.closePath();x.fill();x.stroke();x.fillStyle='#a3df9c';x.beginPath();x.moveTo(-12,-8);x.lineTo(-3,-13);x.lineTo(0,-9);x.lineTo(8,-14);x.lineTo(11,-7);x.closePath();x.fill();x.stroke();x.fillStyle='#fff1ae';[-5,1,6].forEach(function(a){x.fillRect(a,-1,1.5,3);});}
    else if(k==='bolo'){x.fillStyle='#ba97ec';x.fillRect(-9,-1,18,14);x.strokeRect(-9,-1,18,14);el(0,-3,12,7,'#fff2fa');el(0,-10,3,3,'#ff83ac');}
    else if(k==='gato'){x.fillStyle='#b79aef';x.beginPath();x.moveTo(-11,5);x.lineTo(-12,-13);x.lineTo(-4,-7);x.quadraticCurveTo(0,-10,4,-7);x.lineTo(12,-13);x.lineTo(11,5);x.quadraticCurveTo(0,17,-11,5);x.fill();x.stroke();el(-5,0,1.2,2,'#38265e');el(5,0,1.2,2,'#38265e');x.strokeStyle='#38265e';linha(-2,5,0,7);linha(0,7,2,5);}
    x.restore();
  }
  function icone(k){
    var p={plateia:'<path d="M6 20c0-4 3-7 7-7h2l9-6v22l-9-6h-2c-1 0-2 0-3-1"/><path d="M9 20l2 7h4l-1-6"/>',quiz:'<circle cx="16" cy="16" r="11"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v1"/><path d="M16 23v.5"/>',caca:'<rect x="5" y="5" width="22" height="22" rx="5"/><path d="M10 11h3m6 0h3M10 17h12m-12 6h3m6 0h3"/>',dif:'<circle cx="13" cy="13" r="8"/><path d="m19 19 8 8M10 13h6m-3-3v6"/>',lab:'<path d="M5 12V5h22v22H5v-9h8V11h7v10h-7"/>'};
    return '<svg class="twpa-icone" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+(p[k]||p.caca)+'</svg>';
  }

  // ---------- caça-palavras ----------
  var PALAVRAS = ['TSU', 'LIRIKA', 'PATI', 'CENTER', 'IDOL', 'PALCO', 'KARAOKE', 'SORA', 'CHU', 'KOALI', 'PUCCHI', 'ESTRELA', 'OSHI', 'SENBATSU', 'MOCHI', 'DANGO', 'ZIPPER', 'GACHA', 'FESTIVAL', 'CAMARIM', 'POLAROID', 'DUO', 'CAFE', 'BLOOM'];
  function montarCaca(){
    var N = 9, r = sorteio(hoje() + ':caca'), g = [], usadas = [], dirs = [[0, 1], [1, 0], [1, 1]];
    for(var i = 0; i < N * N; i++) g.push('');
    var pool = PALAVRAS.filter(function(w){ return w.length <= N - 1; }).slice();
    while(usadas.length < 5 && pool.length){
      var w = pool.splice(Math.floor(r() * pool.length), 1)[0];
      for(var tent = 0; tent < 200; tent++){
        var d = dirs[Math.floor(r() * dirs.length)], l0 = Math.floor(r() * (N - d[0] * (w.length - 1))), c0 = Math.floor(r() * (N - d[1] * (w.length - 1))), ok = true, cel = [];
        for(var j = 0; j < w.length; j++){ var ix = (l0 + d[0] * j) * N + c0 + d[1] * j; if(g[ix] && g[ix] !== w[j]){ ok = false; break; } cel.push(ix); }
        if(!ok) continue;
        cel.forEach(function(ix, j){ g[ix] = w[j]; }); usadas.push({w:w, cel:cel, ok:false}); break;
      }
    }
    var AZ = 'ABCDEFGHIJKLMNOPRSTUVZ';
    for(var k = 0; k < g.length; k++) if(!g[k]) g[k] = AZ[Math.floor(r() * AZ.length)];
    return {N:N, g:g, palavras:usadas};
  }
  function jogarCaca(){
    var C = montarCaca(), sel = -1, achados = {}, dicaCel = -1;
    function html(){
      return topo('caca') + '<p class="twk-txt">' + esc(t('cacaDica')) + '</p>' + aviso1('caca') +
        '<ul class="twpa-palavras">' + C.palavras.map(function(p){ return '<li' + (p.ok ? ' class="ok"' : '') + '>' + esc(p.w) + '</li>'; }).join('') + '</ul>' +
        '<div class="twpa-grade" style="--n:' + C.N + '" role="grid">' + C.g.map(function(ch, i){
          return '<button type="button" class="twpa-letra' + (achados[i] ? ' ok' : '') + (sel === i ? ' sel' : '') + (dicaCel === i ? ' dica' : '') + '" data-pc="' + i + '" aria-label="' + esc(ch + ' ' + (Math.floor(i / C.N) + 1) + '-' + (i % C.N + 1)) + '"' + (i === 0 ? ' data-twpa-foco' : '') + '>' + esc(ch) + '</button>';
        }).join('') + '</div><div class="btns"><button type="button" class="btn alt" data-twpa-dica>' + esc(t('dica')) + '</button></div>' + rodape();
    }
    function dica(){
      var q = C.palavras.filter(function(w){ return !w.ok; })[0]; if(!q) return;
      sel = -1; dicaCel = q.cel[0]; pintar(dicaCel); status(t('dicaSem'));
    }
    function tocar(i){
      if(dicaCel >= 0) dicaCel = -1;
      if(sel < 0){ sel = i; som(880); return pintar(i); }
      var a = sel; sel = -1;
      var la = Math.floor(a / C.N), ca = a % C.N, lb = Math.floor(i / C.N), cb = i % C.N, dl = Math.sign(lb - la), dc = Math.sign(cb - ca);
      var passos = Math.max(Math.abs(lb - la), Math.abs(cb - ca));
      if(a === i || !(la === lb || ca === cb || Math.abs(lb - la) === Math.abs(cb - ca))){ som(330); return pintar(i); }
      var cel = []; for(var j = 0; j <= passos; j++) cel.push((la + dl * j) * C.N + ca + dc * j);
      var s = cel.map(function(x){ return C.g[x]; }).join(''), inv = s.split('').reverse().join('');
      var p = C.palavras.filter(function(q){ return !q.ok && (q.w === s || q.w === inv) && (q.cel[0] === a && q.cel[q.cel.length-1] === i || q.cel[0] === i && q.cel[q.cel.length-1] === a); })[0];
      if(!p){ som(330); return pintar(i); }
      p.ok = true; cel.forEach(function(x){ achados[x] = 1; }); som(1175, .08);
      pintar(i); efeito(ov.querySelector('.twpa-grade'),'twpa-acerto');
      if(C.palavras.every(function(q){ return q.ok; })) concluir('caca');
      else status(t('achou', {n:C.palavras.filter(function(q){ return q.ok; }).length, t:C.palavras.length}));
    }
    function pintar(foco){
      janela(html());
      var b = ov.querySelector('[data-pc="' + foco + '"]'); if(b) try{ b.focus(); }catch(e){}
      if(C.palavras.every(function(q){ return q.ok; })) status(t('pronto'));
    }
    jogo = {tipo:'caca', tocar:tocar, dica:dica};
    janela(html());
  }

  // ---------- 5 diferenças ----------
  var COISAS = ['estrela','coracao','nota','flor','mic','dango','laco','brilho','lua','luz','folha','disco','morango','duasNotas','sol','bolo'];
  function montarDif(){
    var r = sorteio(hoje() + ':dif'), W = 320, H = 170, obj = [];
    var lugares=Array.from({length:15},function(_,i){return i;});
    while(obj.length<13){var cel=lugares.splice(Math.floor(r()*lugares.length),1)[0];obj.push({e:COISAS[Math.floor(r()*COISAS.length)],x:32+(cel%5)*64,y:29+Math.floor(cel/5)*49,s:22});}
    var idx = obj.map(function(_, i){ return i; }), dif = [];
    while(dif.length < 5){ var i = idx.splice(Math.floor(r() * idx.length), 1)[0], tipo = ['some', 'troca', 'grande'][Math.floor(r() * 3)], nova = obj[i].e;
      if(tipo === 'troca') while(nova === obj[i].e) nova = COISAS[Math.floor(r() * COISAS.length)];
      dif.push({i:i, tipo:tipo, e:nova, x:obj[i].x, y:obj[i].y, s:obj[i].s, ok:false}); }
    return {W:W, H:H, obj:obj, dif:dif};
  }
  function desenharDif(cv, D, b){
    var dpr = Math.min(2, window.devicePixelRatio || 1), x = cv.getContext('2d');
    cv.width = D.W * dpr; cv.height = D.H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gr = x.createLinearGradient(0, 0, 0, D.H); gr.addColorStop(0, '#d9ccff'); gr.addColorStop(.7, '#ffe0f0'); gr.addColorStop(1, '#ffd0e6');
    x.fillStyle = gr; x.fillRect(0, 0, D.W, D.H);
    x.fillStyle = '#c9a8f0'; x.fillRect(0, D.H - 10, D.W, 10); x.fillStyle = '#9b30d9'; x.fillRect(0, D.H - 10, D.W, 3);   // rodapé do palco
    // Prateleiras do camarim: cada peça tem um lugar estável e uma área de toque separada.
    x.fillStyle='rgba(255,255,255,.42)';x.fillRect(8,5,D.W-16,D.H-19);
    [49,98,147].forEach(function(y){x.fillStyle='#c3a0e4';x.fillRect(10,y,D.W-20,4);x.fillStyle='#eee0ff';x.fillRect(10,y,D.W-20,1);});
    x.textAlign = 'center'; x.textBaseline = 'middle';
    D.obj.forEach(function(o, i){
      var d = b ? D.dif.filter(function(q){ return q.i === i; })[0] : null, e = o.e, s = o.s;
      if(d && d.tipo === 'some') return;
      if(d && d.tipo === 'troca') e = d.e;
      if(d && d.tipo === 'grande') s = Math.round(s * 1.6);
      selo(x,e,o.x,o.y,s);
    });
    if(D.dica && !D.dica.ok){ x.save(); x.setLineDash([5,4]); x.strokeStyle = '#4169e1'; x.lineWidth = 3; x.beginPath(); x.arc(D.dica.x, D.dica.y, D.dica.s * 1.15, 0, Math.PI * 2); x.stroke(); x.restore(); }
    D.dif.forEach(function(q){ if(!q.ok) return; x.strokeStyle = '#ff2d8a'; x.lineWidth = 3; x.beginPath(); x.arc(q.x, q.y, q.s * .95, 0, Math.PI * 2); x.stroke(); });
  }
  function jogarDif(){
    var D = montarDif();
    janela(topo('dif') + '<p class="twk-txt">' + esc(t('difDica')) + '</p>' + aviso1('dif') +
      '<div class="twpa-fotos"><figure><figcaption>A</figcaption><canvas data-nitido="0" class="twpa-cv" data-difa="1" aria-hidden="true"></canvas></figure><figure><figcaption>B</figcaption><canvas data-nitido="0" tabindex="0" class="twpa-cv twpa-cv-b" data-difb="1" role="button" aria-label="' + esc(t('difTeclas')) + '"></canvas></figure></div><div class="btns"><button type="button" class="btn alt" data-twpa-dica>' + esc(t('dica')) + '</button></div>' + rodape());
    var A = ov.querySelector('[data-difa]'), B = ov.querySelector('[data-difb]');
    function pintar(){ desenharDif(A, D, false); desenharDif(B, D, true); }
    pintar();
    function conferir(px,py,cv){
      var q = D.dif.filter(function(d){ return !d.ok && Math.hypot(d.x - px, d.y - py) < Math.min(24, d.s+2); })[0];
      if(!q){ som(330); cv.classList.remove('twpa-erro'); void cv.offsetWidth; cv.classList.add('twpa-erro'); return; }
      q.ok = true; D.dica = null; som(1175, .08); pintar(); efeito(cv,'twpa-acerto');
      var n = D.dif.filter(function(d){ return d.ok; }).length;
      if(n === D.dif.length) concluir('dif'); else status(t('achou', {n:n, t:D.dif.length}));
    }
    // Escolhe o objeto mais próximo; o raio nunca invade a célula vizinha.
    function toque(e){var cv=e.currentTarget,rc=cv.getBoundingClientRect();conferir((e.clientX-rc.left)/rc.width*D.W,(e.clientY-rc.top)/rc.height*D.H,cv);}
    A.addEventListener('pointerup', toque); B.addEventListener('pointerup', toque);
    var cursor=0;
    B.addEventListener('keydown',function(e){
      if(/^Arrow/.test(e.key)){e.preventDefault();cursor=(cursor+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+D.obj.length)%D.obj.length;pintar();var o=D.obj[cursor],x=B.getContext('2d');x.strokeStyle='#4169e1';x.lineWidth=2;x.strokeRect(o.x-27,o.y-22,54,44);status(t('objeto',{n:cursor+1,t:D.obj.length}));}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();var o=D.obj[cursor];conferir(o.x,o.y,B);}
    });
    jogo = {tipo:'dif', dica:function(){
      var q = D.dif.filter(function(d){ return !d.ok; })[0]; if(!q) return;
      D.dica = q; pintar(); status(t('dicaSem'));
      setTimeout(function(){ if(D.dica === q){ D.dica = null; if(jogo && jogo.tipo === 'dif' && A.isConnected) pintar(); } }, 2200);
    }};
  }

  // ---------- labirinto ----------
  function montarLab(){
    var N = 9, r = sorteio(hoje() + ':lab'), P = [];   // paredes: [cima, direita, baixo, esquerda]
    for(var i = 0; i < N * N; i++) P.push([1, 1, 1, 1]);
    var vis = {}, pilha = [0]; vis[0] = 1;
    var DL = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
    while(pilha.length){
      var c = pilha[pilha.length - 1], l = Math.floor(c / N), k = c % N;
      var viz = DL.filter(function(d){ var l2 = l + d[0], k2 = k + d[1]; return l2 >= 0 && l2 < N && k2 >= 0 && k2 < N && !vis[l2 * N + k2]; });
      if(!viz.length){ pilha.pop(); continue; }
      var d = viz[Math.floor(r() * viz.length)], n = (l + d[0]) * N + k + d[1];
      P[c][d[2]] = 0; P[n][d[3]] = 0; vis[n] = 1; pilha.push(n);
    }
    return {N:N, P:P, eu:0, fim:N * N - 1, passos:0, trilha:[0]};
  }
  function desenharLab(cv, M){
    var T = 32, S = M.N * T + 4, dpr = Math.min(2, window.devicePixelRatio || 1), x = cv.getContext('2d');
    cv.width = S * dpr; cv.height = S * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var fundo=x.createLinearGradient(0,0,S,S);fundo.addColorStop(0,'#fff9fd');fundo.addColorStop(1,'#eee5ff');x.fillStyle=fundo;x.fillRect(0,0,S,S);
    x.strokeStyle='#d3b9ff';x.lineWidth=13;x.lineJoin='round';x.lineCap='round';x.beginPath();
    (M.trilha||[0]).forEach(function(i,j){var a=2+(i%M.N)*T+T/2,b=2+Math.floor(i/M.N)*T+T/2;x[j?'lineTo':'moveTo'](a,b);});x.stroke();
    x.strokeStyle = '#7b3ff0'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath();
    M.P.forEach(function(w, i){
      var X = 2 + (i % M.N) * T, Y = 2 + Math.floor(i / M.N) * T;
      if(w[0]){ x.moveTo(X, Y); x.lineTo(X + T, Y); } if(w[1]){ x.moveTo(X + T, Y); x.lineTo(X + T, Y + T); }
      if(w[2]){ x.moveTo(X, Y + T); x.lineTo(X + T, Y + T); } if(w[3]){ x.moveTo(X, Y); x.lineTo(X, Y + T); }
    });
    x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    var pos = function(i){ return [2 + (i % M.N) * T + T / 2, 2 + Math.floor(i / M.N) * T + T / 2 + 1]; };
    var f = pos(M.fim), halo = x.createRadialGradient(f[0], f[1], 2, f[0], f[1], 17); halo.addColorStop(0, 'rgba(255,111,181,.55)'); halo.addColorStop(1, 'rgba(255,111,181,0)');
    x.fillStyle = halo; x.beginPath(); x.arc(f[0], f[1], 17, 0, Math.PI * 2); x.fill();
    selo(x,'mic',f[0],f[1],22); var e = pos(M.eu); selo(x,'gato',e[0],e[1],26);
  }
  function jogarLab(){
    var M = montarLab(), fim = false;
    janela(topo('lab') + '<p class="twk-txt">' + esc(t('labDica')) + '</p>' + aviso1('lab') +
      '<canvas data-nitido="0" class="twpa-cv twpa-lab" role="img" aria-label="' + esc(t('labDica')) + '"></canvas>' +
      '<div class="twpa-setas"><button type="button" class="btn alt" data-twpa-seta="ArrowUp" aria-label="' + esc(t('cima')) + '" data-twpa-foco>▲</button><span><button type="button" class="btn alt" data-twpa-seta="ArrowLeft" aria-label="' + esc(t('esq')) + '">◀</button>' +
      '<button type="button" class="btn alt" data-twpa-seta="ArrowDown" aria-label="' + esc(t('baixo')) + '">▼</button><button type="button" class="btn alt" data-twpa-seta="ArrowRight" aria-label="' + esc(t('dir')) + '">▶</button></span></div><div class="btns"><button type="button" class="btn alt" data-twpa-dica>' + esc(t('recomecar')) + '</button></div>' + rodape());
    var cv = ov.querySelector('.twpa-lab'); desenharLab(cv, M);
    function mover(k){
      if(fim) return;
      var d = {ArrowUp:[-1, 0, 0], ArrowRight:[0, 1, 1], ArrowDown:[1, 0, 2], ArrowLeft:[0, -1, 3]}[k]; if(!d) return;
      if(M.P[M.eu][d[2]]){ som(262, .03); efeito(cv,'twpa-erro'); return; }
      M.eu += d[0] * M.N + d[1]; M.passos++; var anterior=M.trilha.indexOf(M.eu);if(anterior>=0)M.trilha=M.trilha.slice(0,anterior+1);else M.trilha.push(M.eu); som(660, .025); desenharLab(cv, M); if(M.eu !== M.fim) status(t('passosN', {n:M.passos}));
      if(M.eu === M.fim){ fim = true; efeito(cv,'twpa-acerto'); concluir('lab'); }
    }
    var ini = null;
    cv.addEventListener('pointerdown', function(e){ ini = [e.clientX, e.clientY]; });
    cv.addEventListener('pointercancel', function(){ini=null;});
    cv.addEventListener('pointerup', function(e){ if(!ini) return; var dx = e.clientX - ini[0], dy = e.clientY - ini[1]; ini = null;
      if(Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; mover(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp')); });
    jogo = {tipo:'lab', tecla:mover, dica:function(){
      if(fim) return; M.eu = 0; M.passos = 0; M.trilha = [0]; desenharLab(cv, M); status(t('passosN', {n:0}));
    }};
  }

  // ---------- chamada da plateia (29/11/2026) ----------
  // As falas da torcida de idol (o "MIX" japonês e os nomes do trio) chegam ao círculo no ritmo; 16 por partida, iguais
  // para todo mundo no dia. Acertar 12 no tempo (±200 ms) conclui. Metrônomo pelo mesmo beep do jogo.
  var FALAS = ['TIGER!', 'FIRE!', 'CYBER!', 'FIBER!', 'DIVER!', 'VIBER!', 'JYA-JYA!', 'HAI!', 'FU-FU!', 'OI!', 'TSU!', 'LIRIKA!', 'PATI!', 'L-O-V-E!'];
  function montarPlateia(){
    var r = sorteio(hoje() + ':plateia'), beat = 500, deixas = [], b = 4;
    while(deixas.length < 16){ deixas.push({b:b, txt:FALAS[Math.floor(r() * FALAS.length)], st:''}); b += r() < .25 ? 2 : 1; }
    return {beat:beat, deixas:deixas, fim:(b + 2) * beat};
  }
  function desenharPlateia(cv, P, agora){
    var W = 320, H = 170, dpr = Math.min(2, window.devicePixelRatio || 1), x = cv.getContext('2d');
    if(cv.width !== W * dpr){ cv.width = W * dpr; cv.height = H * dpr; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b1b55'); gr.addColorStop(1, '#5a2bc4'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    for(var i = 0; i < 18; i++){ x.fillStyle = ['#ff6fb5', '#b6ff3b', '#4169e1', '#ffd166'][i % 4]; x.globalAlpha = .55; x.fillRect(8 + i * 17.5, 132 + (i % 3) * 6 - (P.t0 && Math.floor((agora - P.t0) / P.beat) % 2 === i % 2 ? 4 : 0), 4, 22); }   // lightsticks
    x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 82); x.lineTo(W, 82); x.stroke();
    x.strokeStyle = '#ffd166'; x.lineWidth = 4; x.beginPath(); x.arc(56, 82, 22, 0, Math.PI * 2); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 13px "M PLUS Rounded 1c",sans-serif';
    P.deixas.forEach(function(d){
      if(d.st === 'ok') return;
      var dt = P.t0 ? (P.t0 + d.b * P.beat - agora) : (d.b * P.beat), px = 56 + dt / 1000 * 270;
      if(px < -40 || px > W + 60) return;
      var w = x.measureText(d.txt).width + 18;
      x.fillStyle = d.st === 'erro' ? 'rgba(255,255,255,.25)' : '#ff6fb5'; x.beginPath(); if(x.roundRect) x.roundRect(px - w / 2, 70, w, 24, 12); else x.rect(px - w / 2, 70, w, 24); x.fill();
      x.fillStyle = '#fff'; x.fillText(d.txt, px, 82.5);
    });
    var n = P.deixas.filter(function(d){ return d.st === 'ok'; }).length;
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '800 12px "M PLUS Rounded 1c",sans-serif'; x.fillText(t('plaPlacar', {n:n}), 10, 18);
  }
  function jogarPlateia(){
    var P = montarPlateia();
    janela(topo('plateia') + '<p class="twk-txt">' + esc(t('plaDica')) + '</p>' + aviso1('plateia') +
      '<canvas data-nitido="0" tabindex="0" class="twpa-cv" data-pla="1" aria-label="' + esc(t('plateia')) + '"></canvas>' +
      '<div class="btns"><button type="button" class="btn" data-pla-ir="1" data-twpa-foco>' + esc(t('comecar')) + '</button></div>' + rodape());
    var cv = ov.querySelector('[data-pla]'), ir = ov.querySelector('[data-pla-ir]'), meu = {tipo:'plateia'}, ativo = false;
    desenharPlateia(cv, P, 0);
    function quadro(){
      if(jogo !== meu || !cv.isConnected){ ativo = false; return; }
      var agora = performance.now(), b = Math.floor((agora - P.t0) / P.beat);
      if(b !== P.ultBeat && b >= 0){ P.ultBeat = b; som(b % 4 ? 880 : 1320, .03); }
      P.deixas.forEach(function(d){ if(!d.st && agora - (P.t0 + d.b * P.beat) > 200) d.st = 'erro'; });
      desenharPlateia(cv, P, agora);
      if(agora - P.t0 > P.fim){ ativo = false; terminar(); return; }
      requestAnimationFrame(quadro);
    }
    function terminar(){
      var n = P.deixas.filter(function(d){ return d.st === 'ok'; }).length;
      if(n >= 12){ efeito(cv, 'twpa-acerto'); concluir('plateia'); } else { status(t('plaQuase', {n:n})); P = montarPlateia(); ir.hidden = false; ir.textContent = t('recomecar'); }
    }
    function bater(){
      if(!ativo) return;
      var agora = performance.now(), melhor = null, dist = 999;
      P.deixas.forEach(function(d){ if(d.st) return; var q = Math.abs(agora - (P.t0 + d.b * P.beat)); if(q < dist){ dist = q; melhor = d; } });
      if(melhor && dist <= 200){ melhor.st = 'ok'; som(dist <= 90 ? 1568 : 1175, .06); } else { som(262, .04); efeito(cv, 'twpa-erro'); }
    }
    ir.addEventListener('click', function(){ ir.hidden = true; P.t0 = performance.now() + 600; P.ultBeat = -1; P.deixas.forEach(function(d){ d.st = ''; }); ativo = true; try{ cv.focus(); }catch(e){} requestAnimationFrame(quadro); });
    cv.addEventListener('pointerdown', function(e){ e.preventDefault(); bater(); });
    cv.addEventListener('keydown', function(e){ if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); bater(); } });
    jogo = meu;
  }

  // ---------- quiz da semana (29/11/2026) ----------
  // Só fatos que o próprio jogo já mostra (calendário, ficha do trio, nomes dos jogos). 5 perguntas por semana,
  // as mesmas para todo mundo (sorteio pela semana de Brasília). Acertar 4 conclui. A dona pode trocar o banco à vontade.
  function T6(pt, en, es, id, th, ja){ return {pt:pt, en:en, es:es, id:id, th:th, ja:ja}; }
  var QUIZ = [
    {p:T6('Quando é o aniversário do Tsu?', "When is Tsu's birthday?", '¿Cuándo es el cumpleaños de Tsu?', 'Kapan ulang tahun Tsu?', 'วันเกิดของ Tsu คือวันไหน?', 'Tsuの誕生日は？'),
     o:[T6('5 de setembro', 'September 5', '5 de septiembre', '5 September', '5 กันยายน', '9月5日'), T6('23 de setembro', 'September 23', '23 de septiembre', '23 September', '23 กันยายน', '9月23日'), T6('13 de novembro', 'November 13', '13 de noviembre', '13 November', '13 พฤศจิกายน', '11月13日')], c:0},
    {p:T6('Quando é o aniversário do Pati?', "When is Pati's birthday?", '¿Cuándo es el cumpleaños de Pati?', 'Kapan ulang tahun Pati?', 'วันเกิดของ Pati คือวันไหน?', 'Patiの誕生日は？'),
     o:[T6('23 de setembro', 'September 23', '23 de septiembre', '23 September', '23 กันยายน', '9月23日'), T6('5 de setembro', 'September 5', '5 de septiembre', '5 September', '5 กันยายน', '9月5日'), T6('27 de outubro', 'October 27', '27 de octubre', '27 Oktober', '27 ตุลาคม', '10月27日')], c:0},
    {p:T6('Em que mês a Lirika faz aniversário?', "In which month is Lirika's birthday?", '¿En qué mes cumple años Lirika?', 'Di bulan apa Lirika berulang tahun?', 'Lirika เกิดเดือนอะไร?', 'Lirikaの誕生月は？'),
     o:[T6('Maio', 'May', 'Mayo', 'Mei', 'พฤษภาคม', '5月'), T6('Agosto', 'August', 'Agosto', 'Agustus', 'สิงหาคม', '8月'), T6('Setembro', 'September', 'Septiembre', 'September', 'กันยายน', '9月')], c:0},
    {p:T6('Em que ano o BRS48 começou?', 'In which year did BRS48 start?', '¿En qué año empezó BRS48?', 'Tahun berapa BRS48 dimulai?', 'BRS48 เริ่มต้นปีไหน?', 'BRS48が始まった年は？'),
     o:[T6('2015', '2015', '2015', '2015', '2015', '2015年'), T6('2021', '2021', '2021', '2021', '2021', '2021年'), T6('2026', '2026', '2026', '2026', '2026', '2026年')], c:0},
    {p:T6('Quando o trio entrou na Draft 1st Generation?', 'When did the trio join the Draft 1st Generation?', '¿Cuándo entró el trío en la Draft 1st Generation?', 'Kapan trio bergabung dengan Draft 1st Generation?', 'ทริโอเข้าร่วม Draft 1st Generation เมื่อไหร่?', 'トリオがDraft 1st Generationに入ったのは？'),
     o:[T6('Agosto de 2021', 'August 2021', 'Agosto de 2021', 'Agustus 2021', 'สิงหาคม 2021', '2021年8月'), T6('Novembro de 2015', 'November 2015', 'Noviembre de 2015', 'November 2015', 'พฤศจิกายน 2015', '2015年11月'), T6('Maio de 2023', 'May 2023', 'Mayo de 2023', 'Mei 2023', 'พฤษภาคม 2023', '2023年5月')], c:0},
    {p:T6('Qual é a cor da Lirika no jogo?', "What is Lirika's color in the game?", '¿Cuál es el color de Lirika en el juego?', 'Apa warna Lirika di game?', 'สีของ Lirika ในเกมคือสีอะไร?', 'ゲームでのLirikaの色は？'),
     o:[T6('Verde-limão', 'Lime green', 'Verde lima', 'Hijau limau', 'เขียวมะนาว', 'ライムグリーン'), T6('Roxo', 'Purple', 'Morado', 'Ungu', 'ม่วง', 'むらさき'), T6('Azul', 'Blue', 'Azul', 'Biru', 'น้ำเงิน', 'あお')], c:0},
    {p:T6('Qual é a cor do Pati no jogo?', "What is Pati's color in the game?", '¿Cuál es el color de Pati en el juego?', 'Apa warna Pati di game?', 'สีของ Pati ในเกมคือสีอะไร?', 'ゲームでのPatiの色は？'),
     o:[T6('Azul', 'Blue', 'Azul', 'Biru', 'น้ำเงิน', 'あお'), T6('Verde-limão', 'Lime green', 'Verde lima', 'Hijau limau', 'เขียวมะนาว', 'ライムグリーン'), T6('Rosa', 'Pink', 'Rosa', 'Merah muda', 'ชมพู', 'ピンク')], c:0},
    {p:T6('Qual é a cor do Tsu no jogo?', "What is Tsu's color in the game?", '¿Cuál es el color de Tsu en el juego?', 'Apa warna Tsu di game?', 'สีของ Tsu ในเกมคือสีอะไร?', 'ゲームでのTsuの色は？'),
     o:[T6('Roxo', 'Purple', 'Morado', 'Ungu', 'ม่วง', 'むらさき'), T6('Azul', 'Blue', 'Azul', 'Biru', 'น้ำเงิน', 'あお'), T6('Verde-limão', 'Lime green', 'Verde lima', 'Hijau limau', 'เขียวมะนาว', 'ライムグリーン')], c:0},
    {p:T6('Em qual jogo você planta flores?', 'In which game do you grow flowers?', '¿En qué juego plantas flores?', 'Di game mana kamu menanam bunga?', 'เกมไหนที่ได้ปลูกดอกไม้?', 'お花を育てるゲームは？'),
     o:[T6('Bloom⭐Garden!', 'Bloom⭐Garden!', 'Bloom⭐Garden!', 'Bloom⭐Garden!', 'Bloom⭐Garden!', 'Bloom⭐Garden!'), T6('Sora⭐Jump!', 'Sora⭐Jump!', 'Sora⭐Jump!', 'Sora⭐Jump!', 'Sora⭐Jump!', 'Sora⭐Jump!'), T6('Idol⭐Battle!', 'Idol⭐Battle!', 'Idol⭐Battle!', 'Idol⭐Battle!', 'Idol⭐Battle!', 'Idol⭐Battle!')], c:0},
    {p:T6('Em qual jogo você monta a foto do dia?', 'In which game do you make the photo of the day?', '¿En qué juego armas la foto del día?', 'Di game mana kamu membuat foto hari ini?', 'เกมไหนที่ได้ถ่ายรูปประจำวัน?', '今日の一枚を作るゲームは？'),
     o:[T6('Photo⭐Studio!', 'Photo⭐Studio!', 'Photo⭐Studio!', 'Photo⭐Studio!', 'Photo⭐Studio!', 'Photo⭐Studio!'), T6('Happy⭐Cafe!', 'Happy⭐Cafe!', 'Happy⭐Cafe!', 'Happy⭐Cafe!', 'Happy⭐Cafe!', 'Happy⭐Cafe!'), T6('Karaoke⭐Time!', 'Karaoke⭐Time!', 'Karaoke⭐Time!', 'Karaoke⭐Time!', 'Karaoke⭐Time!', 'Karaoke⭐Time!')], c:0},
    {p:T6('Quem acompanha você no Sora⭐Jump!?', 'Who keeps you company in Sora⭐Jump!?', '¿Quién te acompaña en Sora⭐Jump!?', 'Siapa yang menemanimu di Sora⭐Jump!?', 'ใครเป็นเพื่อนคุณใน Sora⭐Jump!?', 'Sora⭐Jump!で一緒にいるのは？'),
     o:[T6('Chu', 'Chu', 'Chu', 'Chu', 'Chu', 'Chu'), T6('Koali', 'Koali', 'Koali', 'Koali', 'Koali', 'Koali'), T6('Pucchi', 'Pucchi', 'Pucchi', 'Pucchi', 'Pucchi', 'Pucchi')], c:0},
    {p:T6('Quando o TsuLiPa⭐World foi lançado?', 'When was TsuLiPa⭐World launched?', '¿Cuándo se lanzó TsuLiPa⭐World?', 'Kapan TsuLiPa⭐World diluncurkan?', 'TsuLiPa⭐World เปิดตัวเมื่อไหร่?', 'TsuLiPa⭐Worldが始まったのは？'),
     o:[T6('Outubro de 2026', 'October 2026', 'Octubre de 2026', 'Oktober 2026', 'ตุลาคม 2026', '2026年10月'), T6('Agosto de 2021', 'August 2021', 'Agosto de 2021', 'Agustus 2021', 'สิงหาคม 2021', '2021年8月'), T6('Novembro de 2015', 'November 2015', 'Noviembre de 2015', 'November 2015', 'พฤศจิกายน 2015', '2015年11月')], c:0}
  ];
  function semanaBr(){ var d = Math.floor((Date.now() - 3 * 36e5) / 864e5) + 3; return Math.floor(d / 7); }   // segunda a domingo, Brasília
  function montarQuiz(){
    var r = sorteio('quiz:' + semanaBr()), idx = QUIZ.map(function(_, i){ return i; }), out = [];
    while(out.length < 5){ var q = QUIZ[idx.splice(Math.floor(r() * idx.length), 1)[0]], ordem = [0, 1, 2];
      for(var i = 2; i > 0; i--){ var j = Math.floor(r() * (i + 1)), tmp = ordem[i]; ordem[i] = ordem[j]; ordem[j] = tmp; }
      out.push({p:q.p, o:ordem.map(function(k){ return q.o[k]; }), c:ordem.indexOf(q.c)}); }
    return out;
  }
  function tx6(o){ return o[L()] || o.pt; }
  function jogarQuiz(){
    var Q = montarQuiz(), i = 0, certas = 0, respondida = false;
    function tela(){
      var q = Q[i];
      janela(topo('quiz') + '<p class="twk-txt">' + esc(i === 0 ? t('quizDica') : t('quizN', {n:i + 1})) + '</p>' + (i === 0 ? aviso1('quiz') : '') +
        '<p class="twpa-quiz-p"><b>' + esc(t('quizN', {n:i + 1})) + ':</b> ' + esc(tx6(q.p)) + '</p><div class="twpa-quiz">' +
        q.o.map(function(o, k){ return '<button type="button" class="btn alt twpa-quiz-o" data-quiz="' + k + '"' + (k === 0 ? ' data-twpa-foco' : '') + '>' + esc(tx6(o)) + '</button>'; }).join('') +
        '</div><div class="btns"><button type="button" class="btn" data-quiz-seguir hidden>' + esc(t('seguir')) + '</button></div>' + rodape());
      respondida = false;
    }
    jogo = {tipo:'quiz', responder:function(k){
      if(respondida) return; respondida = true;
      var q = Q[i], bts = ov.querySelectorAll('[data-quiz]');
      bts.forEach(function(b, n){ b.disabled = true; if(n === q.c) b.classList.add('twpa-quiz-certa'); else if(n === k) b.classList.add('twpa-quiz-errada'); });
      if(k === q.c){ certas++; som(1175, .08); status(t('quizCerto')); } else { som(262, .06); status(t('quizErrado', {r:tx6(q.o[q.c])})); }
      var sg = ov.querySelector('[data-quiz-seguir]'); if(sg){ sg.hidden = false; try{ sg.focus(); }catch(e){} }
    }, seguir:function(){
      i++;
      if(i < Q.length){ tela(); return; }
      if(certas >= 4){ concluir('quiz'); return; }
      var n = certas; i = 0; certas = 0; tela(); status(t('quizFim', {n:n}));
    }};
    tela();
  }

  // ---------- cliques ----------
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target : null; if(!el) return;
    var qz = el.closest('[data-quiz]'); if(qz && jogo && jogo.responder){ jogo.responder(+qz.getAttribute('data-quiz')); return; }
    if(el.closest('[data-quiz-seguir]') && jogo && jogo.seguir){ jogo.seguir(); return; }
    var pc = el.closest('[data-pc]'); if(pc && jogo && jogo.tocar){ jogo.tocar(+pc.getAttribute('data-pc')); return; }
    var sa = el.closest('[data-twpa-seta]'); if(sa && jogo && jogo.tecla){ jogo.tecla(sa.getAttribute('data-twpa-seta')); return; }
    if(el.closest('[data-twpa-dica]') && jogo && jogo.dica){ jogo.dica(); return; }
    var b = el.closest('[data-twpa]'); if(!b) return;
    var k = b.getAttribute('data-twpa');
    if(k === 'abrir') abrir(); else if(k === 'caca') jogarCaca(); else if(k === 'dif') jogarDif(); else if(k === 'lab') jogarLab(); else if(k === 'plateia') jogarPlateia(); else if(k === 'quiz') jogarQuiz();
  });

  function contaMudou(){ fechar(); feitosSrv = null; feitosDia = ''; carregar(); redesenhar(); }
  window.TW_PASSA = {t:t, feitos:feitos, abrir:abrir, contaMudou:contaMudou, _montarCaca:montarCaca, _montarLab:montarLab, _montarDif:montarDif, _montarPlateia:montarPlateia, _montarQuiz:montarQuiz, _quiz:QUIZ};
  if(logado()) carregar();
})();

