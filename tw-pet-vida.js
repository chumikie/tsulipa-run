/* TsuLiPa⭐World · o pet sente o que você joga (29/11/2026).
   O pet tinha 4 necessidades que só caíam com o relógio; agora o dia do jogador conta:
   · corrida terminada no Center⭐Run!: ele correu junto → +8 humor, −6 energia, −4 fome (até 5 corridas por dia);
   · foto salva (Studio, Polaroid, Camarim): pose junto → +5 humor (até 3 por dia);
   · música terminada no Karaoke⭐Time! (confirmada pelo servidor, aviso do TW_HUMOR): cantou junto → +6 humor, −3 energia (até 3 por dia);
   · buquê do Bloom⭐Garden!: precisa ter colhido flor; não gasta a flor → +20 humor e +10 higiene (1 por dia).
   Tudo no save do pet que já existe (brs48cr_pet, campo novo "vida" dentro dele); nenhuma estrela, nada no servidor.
   Tetos por dia (Brasília) para não virar fazenda. Sem pet adotado, nada acontece.
   API: window.TW_PET_VIDA = {buque, podeBuque, estado}. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_PET_VIDA) return;
  var TXT = {
    corrida:{pt:'{p} correu junto: +humor, −energia',en:'{p} ran along: +mood, −energy',es:'{p} corrió contigo: +ánimo, −energía',id:'{p} ikut lari: +suasana, −energi',th:'{p} วิ่งไปด้วย: +อารมณ์ −พลังงาน',ja:'{p}もいっしょに走った：ごきげん↑ 元気↓'},
    karaoke:{pt:'{p} cantou junto: +humor, −energia',en:'{p} sang along: +mood, −energy',es:'{p} cantó contigo: +ánimo, −energía',id:'{p} ikut bernyanyi: +suasana, −energi',th:'{p} ร้องเพลงไปด้วย: +อารมณ์ −พลังงาน',ja:'{p}もいっしょに歌った：ごきげん↑ 元気↓'},
    foto:{pt:'{p} gostou da foto: +humor',en:'{p} liked the photo: +mood',es:'A {p} le gustó la foto: +ánimo',id:'{p} suka fotonya: +suasana',th:'{p} ชอบรูปนี้: +อารมณ์',ja:'{p}は写真が気に入った：ごきげん↑'},
    buque:{pt:'{p} ganhou um buquê: +humor, +higiene',en:'{p} got a bouquet: +mood, +hygiene',es:'{p} recibió un ramo: +ánimo, +higiene',id:'{p} dapat buket: +suasana, +kebersihan',th:'{p} ได้ช่อดอกไม้: +อารมณ์ +ความสะอาด',ja:'{p}に花束：ごきげん↑ きれい↑'},
    buqueBt:{pt:'💐 Dar buquê ao pet',en:'💐 Give the pet a bouquet',es:'💐 Dar un ramo a la mascota',id:'💐 Beri buket ke peliharaan',th:'💐 ให้ช่อดอกไม้กับสัตว์เลี้ยง',ja:'💐 ペットに花束をあげる'},
    buqueJa:{pt:'O buquê de hoje já foi entregue 💐',en:"Today's bouquet was already given 💐",es:'El ramo de hoy ya fue entregado 💐',id:'Buket hari ini sudah diberikan 💐',th:'ให้ช่อดอกไม้ของวันนี้แล้ว 💐',ja:'今日の花束はもう渡したよ 💐'},
    semPet:{pt:'Adote um pet no Camarim para dar o buquê.',en:'Adopt a pet in the Dressing Room to give the bouquet.',es:'Adopta una mascota en el Camerino para dar el ramo.',id:'Adopsi peliharaan di Ruang Ganti untuk memberi buket.',th:'รับเลี้ยงสัตว์ในห้องแต่งตัวก่อนจึงจะให้ช่อดอกไม้ได้',ja:'楽屋でペットを迎えると花束をあげられるよ。'}
  };
  var TETO = {corrida:5, foto:3, buque:1, karaoke:3};
  var EFEITO = {corrida:{humor:8, energia:-6, fome:-4}, foto:{humor:5}, karaoke:{humor:6, energia:-3}, buque:{humor:20, higiene:10}};
  function L(){ var l = typeof LANG === 'string' ? LANG : 'pt'; return TXT.corrida[l] ? l : 'pt'; }
  function t(k, p){ return (TXT[k][L()] || TXT[k].pt).replace('{p}', p || ''); }
  function hoje(){ return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); }
  function aviso(txt){ if(w.TW_CELULAR && TW_CELULAR.toast) TW_CELULAR.toast(txt, '🐾'); else if(typeof w.contaAviso === 'function') w.contaAviso(txt); }
  function pronto(){ return typeof w.petLoad === 'function' && typeof w.petAtivo === 'function' && typeof w.petSave === 'function'; }
  function ativo(){ if(!pronto()) return null; w.petLoad(); return w.petAtivo(); }
  function vida(){ var pd = w.petData; if(!pd) return null; if(!pd.vida || pd.vida.dia !== hoje()) pd.vida = {dia:hoje(), corrida:0, foto:0, buque:0, karaoke:0};
    if(typeof pd.vida.karaoke !== 'number') pd.vida.karaoke = 0; return pd.vida; }
  function nome(p){ return p && p.nome ? p.nome : 'Pet'; }
  function aplicar(tipo){
    var p = ativo(); if(!p) return false;
    var v = vida(); if(!v || v[tipo] >= TETO[tipo]) return false;
    if(typeof w.petTick === 'function') w.petTick();   // primeiro a queda do relógio, depois o efeito
    var e = EFEITO[tipo];
    Object.keys(e).forEach(function(k){ var n = Number(p[k]); if(!isNaN(n)) p[k] = Math.max(0, Math.min(100, Math.round((n + e[k]) * 100) / 100)); });
    v[tipo]++;
    w.petSave(true);
    try{ if(typeof w.petUI === 'function' && d.getElementById('petNm')) w.petUI(); }catch(err){}
    aviso(t(tipo, nome(p)));
    return true;
  }
  d.addEventListener('tw-corrida-fim', function(e){
    var x = e && e.detail || {}; if(x.teste || !(Number(x.pontos) > 0)) return;
    aplicar('corrida');
  });
  d.addEventListener('tw-foto-salva', function(){ aplicar('foto'); });
  // Karaoke: o TW_HUMOR só avisa jogo confirmado pelo servidor (kt_run_finish com ok) ou treino de visitante.
  (function ouvirHumor(n){
    var H = w.TW_HUMOR;
    if(H && typeof H.ouvir === 'function'){ H.ouvir(function(tipo, ev, fraco){ if(ev === 'karaoke' && !fraco && (tipo === 'humor' || tipo === 'desejo')) aplicar('karaoke'); }); return; }
    if(n < 20) setTimeout(function(){ ouvirHumor(n + 1); }, 500);
  })(0);
  function podeBuque(){ var p = ativo(); if(!p) return 'semPet'; var v = vida(); return v && v.buque >= TETO.buque ? 'buqueJa' : ''; }
  function buque(){ var m = podeBuque(); if(m){ aviso(t(m)); return false; } return aplicar('buque'); }
  w.TW_PET_VIDA = {buque:buque, podeBuque:podeBuque, t:t, estado:function(){ ativo(); return vida(); }, _aplicar:aplicar};
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
