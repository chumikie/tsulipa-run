//←petLifeCompanhiaVisual
// ML1.3-B: um gesto curto por escolha, calculado no loop existente.
// Nenhuma mudança nas necessidades, no hitbox ou nos dados guardados.
function petLifeCompanhiaVisual(k, cfg, t, pose, inicio, livre, telefone){
  if(!livre) return null;
  var jeito = petRecepcaoJeito(k, cfg);
  if(telefone) return {x:0,pulo:0,inclina:jeito === 'pati' ? -.055 : 0,
    ex:jeito === 'lirika' ? 'sono' : 'feliz',
    sinal:jeito === 'pati' ? '✧' : '',alfa:jeito === 'pati' ? .8 : 0};
  if(pose !== 'sentar' && pose !== 'descansar') return null;
  var idade = t - inicio;
  if(idade < 0 || idade >= 125) return null;
  var chega = idade < 20 ? 0 : idade < 65 ? Math.sin((idade - 20) / 45 * Math.PI / 2) :
    idade < 85 ? 1 : Math.max(0, 1 - (idade - 85) / 40);
  var distancia = pose === 'descansar' ? (jeito === 'tsu' ? 5 : jeito === 'lirika' ? 0 : 2) :
    (jeito === 'tsu' ? 12 : jeito === 'lirika' ? 6 : 10);
  var pulo = jeito === 'tsu' && pose === 'sentar' && idade >= 38 && idade <= 57 ?
    Math.sin((idade - 38) / 19 * Math.PI) * 4 : 0;
  return {x:-distancia * chega,pulo:pulo,
    inclina:jeito === 'pati' ? -.055 * Math.sin(Math.PI * Math.min(1,idade/75)) :
      jeito === 'lirika' ? .015 * chega : .025 * chega,
    ex:pose === 'descansar' && jeito === 'lirika' ? 'sono' : 'feliz',
    sinal:jeito === 'tsu' ? '♥' : jeito === 'pati' ? '✧' : '',
    alfa:idade >= 25 && idade < 78 ? Math.sin((idade - 25) / 53 * Math.PI) * .6 : 0};
}
//←petLifePoseEscolher
function petLifePoseEscolher(pose){
  if(!petOpen || petView !== 'room' || !petAtivo() || petGame || petAnim || petPhoneOpen) return false;
  if(['sentar','descansar','conviver'].indexOf(pose) < 0) return false;
  petLifePoseOrigem = petLifePoseDesenho(petT); // recomeça da posição visível, inclusive em toques rápidos
  petLifePose = petLifePose === pose ? '' : pose;
  petLifePoseInicio = petT;
  petLifePoseUI();
  return true;
}
//←petLifePoseUI
function petLifePoseUI(){
  var barra = $('petLifePoses'); if(!barra) return;
  barra.querySelectorAll('button[data-pose]').forEach(function(b){
    b.setAttribute('aria-pressed', String(b.dataset.pose === petLifePose));
    b.disabled = !!petGame || !!petAnim || petView !== 'room';
  });
}
//←petLifeSofaApoio
// Deformação só visual do assento; acompanha a transição já existente,
 // inclusive ao levantar ou trocar a pose rapidamente.
function petLifeSofaApoio(visual){
  if(!visual || visual.sit <= .001)return null;
  var q=petLifeQuadril(visual), t=Math.min(1,Math.max(0,visual.sit));
  return {x:Math.max(73,Math.min(126,q.x)), afunda:t*3, alfa:t*.21};
}
//←petLifeSofa
function petLifeSofa(x, frente, visual){
  x.save();
  if(!frente){
    x.fillStyle = 'rgba(88,44,112,.18)'; x.beginPath(); x.ellipse(95,199,57,6,0,0,7); x.fill();
    x.fillStyle='#b77bc4';x.fillRect(49,186,7,13);x.fillRect(136,186,7,13);
    // Carcaça estofada com lateral e base estruturais; as âncoras do assento não mudam.
    x.fillStyle='#a96ab7';x.beginPath();x.moveTo(40,160);x.quadraticCurveTo(37,153,45,148);
    x.lineTo(147,148);x.quadraticCurveTo(155,151,155,162);x.lineTo(155,187);
    x.quadraticCurveTo(151,196,140,196);x.lineTo(49,196);x.quadraticCurveTo(40,194,40,186);x.closePath();x.fill();
    // Encosto em duas peças estofadas, com topo arredondado e base dentro da carcaça.
    x.fillStyle='#c68bd0';x.beginPath();x.moveTo(40,171);x.lineTo(40,160);
    x.quadraticCurveTo(40,147,54,147);x.lineTo(136,147);x.quadraticCurveTo(150,147,150,161);
    x.lineTo(150,185);x.quadraticCurveTo(146,193,136,193);x.lineTo(54,193);
    x.quadraticCurveTo(40,193,40,181);x.closePath();x.fill();
    [46,95].forEach(function(l){
      x.fillStyle='#f4c9e8';x.beginPath();x.moveTo(l+3,176);x.quadraticCurveTo(l,170,l,161);
      x.quadraticCurveTo(l,151,l+10,151);x.lineTo(l+38,151);
      x.quadraticCurveTo(l+47,151,l+47,162);x.lineTo(l+44,176);
      x.quadraticCurveTo(l+23,179,l+3,176);x.closePath();x.fill();
    });
    var tecido=x.createLinearGradient(0,161,0,183);tecido.addColorStop(0,'#f2cbe9');tecido.addColorStop(.55,'#e6b5e4');tecido.addColorStop(1,'#cb94d0');x.fillStyle=tecido;x.beginPath();x.roundRect(51,161,88,22,8);x.fill();
    // Encosto capitonê: costuras e botões permanecem atrás dos ombros.
    for(var botao = 59; botao <= 131; botao += 24){
      x.strokeStyle = '#dfaad5'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(botao-8,153); x.lineTo(botao,159);
      x.lineTo(botao+8,153); x.stroke();
      x.fillStyle = '#cb92c4'; x.beginPath(); x.ellipse(botao,159,2,1.7,0,0,7); x.fill();
      x.fillStyle = '#fff1f8'; x.fillRect(botao-1,157.8,1.6,1);
    }
    var apoio=petLifeSofaApoio(visual);
    if(apoio){
      // Sombra e dobra curtas na almofada, atrás do avatar, sem alterar o quadril.
      x.save();x.globalAlpha=apoio.alfa;x.fillStyle='#9a67ac';
      x.beginPath();x.ellipse(apoio.x,176+apoio.afunda,27,3.8,0,0,7);x.fill();
      x.strokeStyle='#fff6fd';x.lineWidth=1.2;x.beginPath();
      x.moveTo(apoio.x-25,170+apoio.afunda);
      x.quadraticCurveTo(apoio.x,174+apoio.afunda,apoio.x+25,170+apoio.afunda);x.stroke();
      x.restore();
    }
    // A almofada única tem costura contínua e uma face frontal em tecido.
    x.fillStyle='#d7a1d3';x.beginPath();x.moveTo(52,173);x.quadraticCurveTo(95,179,138,173);
    x.lineTo(137,180);x.quadraticCurveTo(95,185,53,180);x.closePath();x.fill();
    x.strokeStyle='#ffe6f5'; x.lineWidth=1.4;
    x.beginPath(); x.roundRect(52,162,86,18,7); x.stroke();
    x.strokeStyle='rgba(130,75,150,.23)';x.lineWidth=.8;
    x.beginPath();x.moveTo(54,174);x.quadraticCurveTo(95,181,136,174);x.stroke();
  }else if(!visual || visual.sit <= .001){
    // Em pé: a frente do sofá é desenhada ANTES do Idol, que fica de pé no chão, à frente.
    x.fillStyle='#d7a0d9';x.beginPath();x.roundRect(47,181,97,13,6);x.fill();
    petLifeSofaBracos(x);
    x.fillStyle='#fff3fa';x.font='12px sans-serif';x.textAlign='center';x.fillText('♥',95,192);
  }else{
    // Sentado de verdade: o quadril fica SOBRE o assento, as coxas aparecem por cima
    // da almofada (na cor da roupa do avatar), os joelhos passam da borda e as
    // canelas descem até o chão. Cada pose tem lugar e postura próprios.
    var q = petLifeQuadril(visual), roupa = petLifeRoupaSaia();
    var borda=x.createLinearGradient(0,174,0,186);borda.addColorStop(0,'#e8b8e3');borda.addColorStop(1,'#c48dcc');x.fillStyle=borda;x.beginPath();x.roundRect(47,174,97,12,6);x.fill();   // borda do assento
    x.fillStyle='#e8b8e3';x.beginPath();x.moveTo(62,176);
    x.quadraticCurveTo(q.x,176+visual.sit*1.6,129,176);x.lineTo(129,178);
    x.quadraticCurveTo(q.x,178+visual.sit*1.6,62,178);x.closePath();x.fill();
    x.fillStyle='rgba(60,25,90,.13)';x.beginPath();x.ellipse(q.x+1,198,20,2.5,0,0,7);x.fill();
    x.save();x.globalAlpha *= visual ? visual.sit : 1;
    // O quadril continua apoiado enquanto cada Idol escolhe onde firmar os pés.
    var abertura = sel === 0 ? 1.4 : sel === 1 ? -1.4 : sel === 2 ? .4 : 0;
    // O descanso recolhe a perna de dentro; Conviver transfere o peso para o lado do Pet.
    var tecido = CH[sel] || {}, look = tecido.out || '';
    [-8.4, 10.8].forEach(function(o){
      var lado = o < 0 ? -1 : 1;
      var raiz = q.x + o * .7;
      var joelho = q.x + o + lado * abertura * visual.sit + visual.rot * 8;
      var topo = q.y + 6 + visual.sit * (8 + lado * visual.rot * 7);
      var px = joelho - lado * (sel===1 ? 2 : 1.2) * visual.sit + visual.rot * 10;
      var sola = PET_FLOOR - Math.max(0,-visual.rot) * (o<0 ? 24 : 0);
      var altura = Math.max(8,sola-topo);
      // Cisalhamento ao redor do tornozelo: o joelho avança e a sola fica horizontal.
      var inclinacao = (px-joelho)/altura;
      x.save(); x.transform(1,0,inclinacao,1,-inclinacao*sola,0);
      x.beginPath(); x.moveTo(px-6,topo);
      x.quadraticCurveTo(px-6.7,topo+altura*.4,px-4.7,sola);
      x.lineTo(px+4.8,sola); x.quadraticCurveTo(px+5.9,topo+altura*.35,px+6,topo);
      x.closePath(); x.clip();
      x.fillStyle = /^#[0-9a-f]{6}$/i.test(tecido.legcol || '') ? tecido.legcol : '#1c1c30';
      x.fillRect(px-6,topo,12,altura);
      petLifeCanelaRoupa(x, px, sola);
      x.restore();
      // Sapatos na ponta das canelas, paleta igual à do avatar em pé.
      var hex=(CH[sel] && /^#[0-9a-f]{6}$/i.test(CH[sel].legcol || ''))?CH[sel].legcol:'#1c1c30';
      var rgb=parseInt(hex.slice(1),16), claro=((rgb>>16&255)*.299+(rgb>>8&255)*.587+(rgb&255)*.114)/255<.5;
      var fimPe=sola, esqPe=px-6.7;
      x.fillStyle=claro?'#f6f1ff':'#3a2a4a';x.beginPath();x.roundRect(esqPe,fimPe-5.5,13.4,5.5,[2.2,2.2,1.1,1.1]);x.fill();
      x.fillStyle=claro?'#bfb1e3':'#1f1528';x.fillRect(esqPe+.8,fimPe-1.1,11.8,1.1);
      x.fillStyle=claro?'#ff8fc8':'rgba(255,255,255,.35)';x.fillRect(px-3,fimPe-4,6,.8);
      x.fillStyle=petLifeCorColo;
      // A coxa liga o quadril ao joelho deslocado, em vez de dois blocos paralelos.
      if(roupa==='zipper') x.fillStyle='#fff';
      x.save(); x.beginPath(); x.moveTo(raiz-6,q.y-3);
      x.quadraticCurveTo(joelho-8,q.y,joelho-7,topo);
      x.quadraticCurveTo(joelho,topo+4,joelho+7,topo-.5);
      x.quadraticCurveTo(joelho+7,q.y+2,raiz+6,q.y-3);
      x.closePath(); x.fill(); x.clip();
      x.strokeStyle=look==='estrelado'?'#a5d8ff':look==='zipper'||look==='sweet'?'#fff':'rgba(40,26,66,.32)';
      x.lineWidth=look==='estrelado'?2:1.1; x.beginPath();
      x.moveTo(joelho-7,topo-2); x.quadraticCurveTo(joelho,topo+1.6,joelho+7,topo-2.5); x.stroke();
      x.restore();
    });
    if(roupa){ // mesma silhueta trapezoidal do figurino; tecido repousa sobre as coxas
      var largura = roupa === 'sweet' ? 31 : roupa === 'zipper' ? 27 : 23;
      // Tecido sobra sobre a coxa que recebe o peso. A cintura continua no quadril.
      var deslocamento = visual.rot * 20;
      x.fillStyle=petLifeCorSaia;
      x.beginPath();x.moveTo(q.x-17,q.y-3);x.lineTo(q.x+17,q.y-3);
      x.quadraticCurveTo(q.x+largura-4,q.y+5,q.x+largura+deslocamento,q.y+11-deslocamento*.45);
      // A barra acompanha cada coxa, em vez de uma única linha horizontal.
      x.quadraticCurveTo(q.x+largura*.52,q.y+13.6,q.x+4+deslocamento,q.y+10.5);
      x.quadraticCurveTo(q.x-largura*.42,q.y+14,q.x-largura+deslocamento,q.y+11+deslocamento*.45);
      x.quadraticCurveTo(q.x-largura+4,q.y+5,q.x-17,q.y-3);x.closePath();x.fill();
      x.save();x.clip();var caimento=x.createLinearGradient(0,q.y-3,0,q.y+13);
      caimento.addColorStop(0,'rgba(40,10,70,.12)');caimento.addColorStop(.42,'rgba(255,255,255,.12)');caimento.addColorStop(1,'rgba(40,10,70,.17)');
      x.fillStyle=caimento;x.fillRect(q.x-largura,q.y-3,largura*2,16);
      x.strokeStyle='rgba(255,255,255,.19)';x.lineWidth=1;
      [-10,-3,5,12].forEach(function(d){var dx=d*largura/23+deslocamento;
        x.fillStyle='rgba(65,35,90,.10)';x.beginPath();x.moveTo(q.x+d*.65,q.y-2);
        x.quadraticCurveTo(q.x+dx*.85,q.y+4,q.x+dx,q.y+12);
        x.lineTo(q.x+dx+1.6,q.y+12);x.quadraticCurveTo(q.x+dx*.85+1,q.y+4,q.x+d*.65,q.y-2);
        x.closePath();x.fill();
      });
      if(roupa==='zipper'){
        // A abertura entre as duas abas deixa ver o short branco do look.
        x.fillStyle='#fff'; x.beginPath(); x.moveTo(q.x-3,q.y-2);
        x.quadraticCurveTo(q.x-7,q.y+7,q.x-17+deslocamento,q.y+14);
        x.lineTo(q.x+17+deslocamento,q.y+14); x.quadraticCurveTo(q.x+7,q.y+7,q.x+3,q.y-2);
        x.closePath(); x.fill();
      }
      if(roupa==='sweet'){x.fillStyle='rgba(255,255,255,.72)';
        for(var fr=-largura+3;fr<largura;fr+=6){x.beginPath();x.ellipse(q.x+fr,q.y+11.4,3.2,1.8,0,0,7);x.fill();}
      }
      x.restore();
    }
    if(petLifePose === 'descansar'){   // mantinha no colo na cor do Oshi
      var ac = { tsu:'#c58cf0', lirika:'#8fdca7', pati:'#9dbcf5' }[OSHI] || '#ffb3d6';
      // A manta acompanha os dois joelhos e cai mais pela borda livre.
      x.save(); x.beginPath(); x.moveTo(q.x-22,q.y);
      x.quadraticCurveTo(q.x-10,q.y-5,q.x+2,q.y-1);
      x.quadraticCurveTo(q.x+15,q.y-3,q.x+22,q.y+2);
      x.lineTo(q.x+25,q.y+20); x.quadraticCurveTo(q.x+16,q.y+24,q.x+5,q.y+17);
      x.quadraticCurveTo(q.x-8,q.y+13,q.x-22,q.y+16); x.closePath();
      x.fillStyle=ac; x.fill(); x.clip();
      x.strokeStyle='rgba(255,255,255,.48)'; x.lineWidth=2;
      for(var m=-17; m<24; m+=9){
        x.beginPath(); x.moveTo(q.x+m,q.y-4);
        x.lineTo(q.x+m+4,q.y+22); x.stroke();
      }
      x.strokeStyle='rgba(99,54,110,.19)'; x.lineWidth=1.5;
      for(var faixa=5; faixa<=17; faixa+=6){
        x.beginPath(); x.moveTo(q.x-23,q.y+faixa);
        x.quadraticCurveTo(q.x+1,q.y+faixa-6,q.x+25,q.y+faixa+2); x.stroke();
      }
      x.restore();
      x.fillStyle='rgba(255,255,255,.7)';x.font='9px sans-serif';x.textAlign='center';x.fillText('♥',q.x+1,q.y+12);
    }
    x.restore();
    petLifeSofaBracos(x); // o braço cobre a lateral da roupa/joelho, não o contrário
  }
  x.restore();
}
//←petLifeSofaBracos
function petLifeSofaBracos(x){
  var tecido=x.createLinearGradient(0,166,0,195);tecido.addColorStop(0,'#e3addc');tecido.addColorStop(.45,'#cd94d1');tecido.addColorStop(1,'#b87dc1');
  // Braços com superfície superior recuada e frente arredondada; mantêm a mesma extensão e oclusão.
  [1,-1].forEach(function(k){
    var a=k===1?38:154;function X(v){return a+k*v;}
    x.fillStyle='#b87dc1';x.beginPath();x.moveTo(X(0),177);x.quadraticCurveTo(X(0),166,X(7),166);
    x.lineTo(X(13),166);x.quadraticCurveTo(X(18),167,X(18),175);x.lineTo(X(18),188);
    x.quadraticCurveTo(X(18),195,X(10),195);x.quadraticCurveTo(X(0),195,X(0),187);x.closePath();x.fill();
    x.fillStyle=tecido;x.beginPath();x.moveTo(X(1),177);x.quadraticCurveTo(X(2),171,X(9),171);
    x.quadraticCurveTo(X(16),171,X(17),178);x.lineTo(X(17),187);
    x.quadraticCurveTo(X(16),194,X(9),194);x.quadraticCurveTo(X(1),194,X(1),187);x.closePath();x.fill();
    x.fillStyle='#f4c6e5';x.beginPath();x.moveTo(X(2),176);x.quadraticCurveTo(X(3),168,X(9),167);
    x.quadraticCurveTo(X(15),168,X(16),175);x.quadraticCurveTo(X(10),172,X(2),176);x.closePath();x.fill();
    x.strokeStyle='#d29bd0';x.lineWidth=.75;x.beginPath();x.moveTo(X(3),178);
    x.quadraticCurveTo(X(9),174,X(15),178);x.stroke();
  });
}
//←petLifeMovimentoReduzido
function petLifeMovimentoReduzido(){
  return typeof window !== 'undefined' && !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
//←petLifePoseDesenho
function petLifePoseDesenho(t){
  var alvo = PET_LIFE_POSES[petLifePose] || PET_LIFE_EM_PE;
  var ate = {x:alvo.x, y:alvo.y, rot:alvo.rot, sit:petLifePose ? 1 : 0};
  if(!petLifePoseOrigem || petLifeMovimentoReduzido()) return ate;
  var p = Math.max(0,Math.min(1,(t-petLifePoseInicio)/24));p=p*p*p*(p*(p*6-15)+10); // aceleração suave nas duas extremidades; mesma duração
  var de = petLifePoseOrigem;
  return {x:de.x+(ate.x-de.x)*p,y:de.y+(ate.y-de.y)*p,
    rot:de.rot+(ate.rot-de.rot)*p,sit:de.sit+(ate.sit-de.sit)*p};
}
//←petLifePetAproximar
function petLifePetAproximar(quer, delta){
  var alvo = quer ? 52 : 0, passo = Math.max(.1,Math.min(4,delta||1))*2.2;
  if(petLifeMovimentoReduzido()) return (petLifePetPerto=alvo);
  petLifePetPerto += Math.max(-passo,Math.min(passo,alvo-petLifePetPerto));
  return petLifePetPerto; // um único deslocamento limitado; sem fila ou novo loop
}
//←petLifeRoupaSaia
function petLifeRoupaSaia(){
  var c = CH[sel];if(!c)return '';
  var out = c.out || '';
  if(out === 'sweet' || out === 'zipper') return c.baixo==='bermuda'?'':out;
  if(out==='estrelado')return c.baixo==='saia'?'saia':'';
  if(['','y2k','seifuku','citypop'].indexOf(out) < 0) return '';
  return typeof TWAvatarRoupa !== 'undefined' && TWAvatarRoupa.qual(c,out) === 'saia' ? 'saia' : '';
}
//←petLifeQuadril
function petLifeQuadril(visual){   // centro do quadril (15u, 34u do avatar) já com a inclinação
  var c = visual || PET_LIFE_POSES[petLifePose] || PET_LIFE_POSES.sentar, cs = Math.cos(c.rot), sn = Math.sin(c.rot);
  return { x:c.x + cs * 36 - sn * 81.6, y:c.y + sn * 36 + cs * 81.6 };
}
//←petLifeCanelaRoupa
// Roupas que pintam a perna no drawChar (polainas do Estrelado/Nagareboshi) repetem o desenho na canela sentada,
// na mesma escala do avatar (2,4 px por unidade) e encostadas no pé, como em pé.
function petLifeCanelaRoupa(x, px, base){
  var c = CH[sel]; if(!c || c.out !== 'estrelado') return;
  var u = 2.4, topo = base - 5.5 * u;
  x.fillStyle = '#ff9ccd'; x.fillRect(px - 6, topo, 12, 5.5 * u);
  x.fillStyle = '#ffe14d'; x.fillRect(px - 6, topo + 1.6 * u, 12, 1 * u);
  x.fillStyle = '#4dd8ff'; x.fillRect(px - 6, topo + 3.4 * u, 12, .9 * u);
}
//←petLifeLerCorColo
function petLifeLerCorColo(x, q){   // 1 pixel do quadril: as coxas usam a mesma cor da roupa
  var tecido = CH[sel] || {}, look = tecido.out || '';
  var catalogo = typeof TWAvatarRoupa !== 'undefined' && TWAvatarRoupa.BAIXO;
  var corTecido = catalogo && Object.prototype.hasOwnProperty.call(catalogo,look) ? catalogo[look].cor : '';
  if(look==='sweet' || look==='zipper') corTecido = tecido.outcol || '#ffffff';
  if(look==='estrelado') corTecido = !tecido.outcol || /^#?f{6}$/i.test(tecido.outcol) ? '#3b5bdb' : tecido.outcol;
  if(corTecido){ petLifeCorColo=corTecido; petLifeCorSaia=corTecido; return; }
  var saia = petLifeRoupaSaia();petLifeCorSaia = petLifeCorColo;
  try{
    var extra = saia ? Math.round(8*petDpr) : 0;
    var pixels = x.getImageData(Math.round(q.x*petDpr),Math.round((q.y-2)*petDpr),1,extra+1).data;
    var d = pixels.subarray(0,4);
    if(d[3] > 200) petLifeCorColo = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
    if(saia){
      d=pixels.subarray(extra*4,extra*4+4);
      petLifeCorSaia=d[3]>200?'rgb('+d[0]+','+d[1]+','+d[2]+')':petLifeCorColo;
    }
  }catch(e){}
}
//←petLuzFase
// Luz da janela pelo horário de Brasília (UTC−3): só muda o desenho, nunca o jogo.
function petLuzFase(agora){
  var h = new Date((agora || Date.now()) - 3 * 36e5).getUTCHours();
  return h >= 6 && h < 10 ? 'manha' : h >= 10 && h < 16 ? 'dia' : h >= 16 && h < 19 ? 'tarde' : 'noite';
}
//←petDesenharJanela
function petDesenharJanela(x, fase){
  // Janela estreita à esquerda do espelho (livre dos botões e do mural).
  var L = 7, T = 62, W = 18, H = 52, ceu = PET_LUZ_CEU[fase] || PET_LUZ_CEU.dia;
  x.save();
  x.fillStyle = '#ffffff'; x.fillRect(L - 3, T - 3, W + 6, H + 6);              // moldura
  var g2 = x.createLinearGradient(0, T, 0, T + H); g2.addColorStop(0, ceu[0]); g2.addColorStop(1, ceu[1]);
  x.fillStyle = g2; x.fillRect(L, T, W, H);
  if(fase === 'noite'){
    x.fillStyle = '#fff6c9'; x.beginPath(); x.arc(L + 9, T + 11, 4.5, 0, 7); x.fill();
    x.fillStyle = ceu[0]; x.beginPath(); x.arc(L + 11.3, T + 9.6, 3.9, 0, 7); x.fill();   // lua crescente
    x.fillStyle = '#fff'; [[3, 5], [14, 20], [4, 31], [13, 40], [6, 46]].forEach(function(e){ x.fillRect(L + e[0], T + e[1], 1.3, 1.3); });
  } else {
    var sol = fase === 'tarde' ? [9, 40, '#ffdf6e'] : fase === 'manha' ? [9, 14, '#fff3a6'] : [10, 9, '#fff6c2'];
    x.fillStyle = sol[2]; x.beginPath(); x.arc(L + sol[0], T + sol[1], 5, 0, 7); x.fill();
    x.fillStyle = fase === 'tarde' ? 'rgba(255,225,235,.85)' : 'rgba(255,255,255,.9)';
    [[6, 28, 4], [11, 26, 4.5], [15, 29, 3.5]].forEach(function(n){ x.beginPath(); x.arc(L + n[0], T + n[1], n[2], 0, 7); x.fill(); });
  }
  x.fillStyle = '#ffffff'; x.fillRect(L + W / 2 - 1, T, 2, H); x.fillRect(L, T + H / 2 - 1, W, 2);   // caixilho
  x.fillStyle = '#ffc2e0'; x.fillRect(L - 5, T - 5, 4, H + 10); x.fillRect(L + W + 1, T - 5, 4, H + 10);  // cortininhas
  x.fillStyle = '#e9b8d3'; x.fillRect(L - 4, T + H + 3, W + 8, 3);                // peitoril
  x.restore();
}
//←petArrumoPersistivel
// Não substituir um arranjo existente quando o armazenamento falhar temporariamente.
var petArrumoPersistivel = true;
//←petArrumoDono
var petArrumoDono = '';
//←petArrumoAnterior
var petArrumoAnterior = null;
//←petArrumoChave
function petArrumoChave(){
  if(typeof contaJ === 'undefined' || !contaJ) return PET_ARRUMO_KEY + ':visitante';
  var id = typeof contaAuthUserId === 'string' && contaAuthUserId || contaJ.id;
  return PET_ARRUMO_KEY + (id ? ':id:' + id : ':nick:' + contaJ.nick);
}
//←petArrumoLer
function petArrumoLer(){
  var chave = petArrumoChave();
  if(petArrumo && chave === petArrumoDono) return petArrumo;
  if(petArrumoDono && chave !== petArrumoDono){
    petArrastando = null;
    petArrumoAnterior = null;
    petArrumando = false;
    petBg = null;
  }
  petArrumoDono = chave;
  petArrumo = null;
  petArrumoPersistivel = true;
  var bruto = null;
  try{ bruto = localStorage.getItem(chave);
    if(bruto === null) bruto = localStorage.getItem(PET_ARRUMO_KEY); }
  catch(e){ petArrumoPersistivel = false; }
  if(bruto){
    try{
      var salvo = JSON.parse(bruto);
      if(salvo && salvo.v === 1 && salvo.chao && typeof salvo.chao === 'object' &&
          !Array.isArray(salvo.chao) && salvo.parede && typeof salvo.parede === 'object' &&
          !Array.isArray(salvo.parede)) petArrumo = salvo;
      else petArrumoPersistivel = false;
    }catch(e){ petArrumoPersistivel = false; }
  }
  if(!petArrumo) petArrumo = {v:1, chao:{}, parede:{}};
  return petArrumo;
}
//←petArrumoSalvar
function petArrumoSalvar(){
  if(!petArrumoPersistivel || petArrumoDono !== petArrumoChave()) return;
  try{ localStorage.setItem(petArrumoDono, JSON.stringify(petArrumoLer())); }
  catch(e){ petArrumoPersistivel = false; }
}
//←petArrumoX
function petArrumoX(k){
  var m = PET_MOVEIS[k], v = petArrumoLer().chao[k];
  return m ? (typeof v === 'number' && v >= m.min && v <= m.max ? v : m.cx) : 0;
}
//←petArrumoDx
function petArrumoDx(k){ return PET_MOVEIS[k] ? petArrumoX(k) - PET_MOVEIS[k].cx : 0; }
//←petArrumoQuadro
function petArrumoQuadro(it){   // posição do quadro na parede (padrão = tabela PET_DECOR)
  var v = petArrumoLer().parede[it[0]];
  if(!Array.isArray(v) || typeof v[0] !== 'number' || typeof v[1] !== 'number') return [it[3], it[4]];
  return [Math.max(4, Math.min(356 - it[5], v[0])), Math.max(28, Math.min(150 - it[6], v[1]))];
}
//←petArrumoLivre
function petArrumoLivre(k, cx){   // dois móveis não ocupam o mesmo lugar no chão
  var m = PET_MOVEIS[k];
  if(cx < m.min || cx > m.max) return false;
  return Object.keys(PET_MOVEIS).every(function(o){
    return o === k || Math.abs(petArrumoX(o) - cx) >= (PET_MOVEIS[o].w + m.w) / 2;
  });
}
//←petArrumoPegar
function petArrumoPegar(lx, ly){
  var achou = null;
  Object.keys(PET_MOVEIS).forEach(function(k){
    var m = PET_MOVEIS[k], cx = petArrumoX(k), topo = k === 'abajur' ? 104 : 122;
    if(Math.abs(lx - cx) <= m.w / 2 + 3 && ly >= topo && ly <= 180) achou = {tipo:'chao', k:k, dx:cx - lx};
  });
  if(achou) return achou;
  if(petData && petData.decor) PET_DECOR.forEach(function(it){
    if(!petData.decor[it[0]]) return;
    var p = petArrumoQuadro(it);
    if(lx >= p[0] - 3 && lx <= p[0] + it[5] + 3 && ly >= p[1] - 3 && ly <= p[1] + it[6] + 6) achou = {tipo:'parede', k:it[0], dx:p[0] - lx, dy:p[1] - ly, it:it};
  });
  return achou;
}
//←petArrumoMover
function petArrumoMover(lx, ly){
  var A = petArrumoLer();
  var a = petArrastando; if(!a) return;
  if(a.tipo === 'chao'){
    var m = PET_MOVEIS[a.k], cx = Math.round(Math.max(m.min, Math.min(m.max, lx + a.dx)));
    if(petArrumoLivre(a.k, cx)) A.chao[a.k] = cx;
  } else {
    A.parede[a.k] = [Math.round(Math.max(4, Math.min(356 - a.it[5], lx + a.dx))), Math.round(Math.max(28, Math.min(150 - a.it[6], ly + a.dy)))];
  }
  petBg = null;   // o fundo em cache é refeito no próximo quadro
}
//←petArrumoAbaixo
function petArrumoAbaixo(lx, ly){
  var A = petArrumoLer();
  if(!petArrumando) return false;
  petArrastando = petArrumoPegar(lx, ly);
  if(petArrastando){
    var a = petArrastando, valor = A[a.tipo][a.k];
    a.antes = valor === undefined ? undefined : JSON.parse(JSON.stringify(valor));
    a.dono = petArrumoDono;
    beep(880, .04, 'triangle', .03);
  }
  return true;   // no modo arrumar, o toque não vira carinho nem abre objetos
}
//←petArrumoSoltar
function petArrumoSoltar(ev){
  var A = petArrumoLer(), a = petArrastando;
  if(!a) return false;
  petArrastando = null;
  if(ev && ev.type !== 'pointerup'){
    if(a.dono===petArrumoDono){if(a.antes===undefined)delete A[a.tipo][a.k];else A[a.tipo][a.k]=a.antes;petBg=null;}
    return true;
  }
  if(a.dono === petArrumoDono && JSON.stringify(a.antes) !== JSON.stringify(A[a.tipo][a.k])){
    petArrumoAnterior = {tipo:a.tipo, k:a.k, antes:a.antes, dono:a.dono};
    petArrumoSalvar();
    if(typeof document !== 'undefined'){
      var b = document.querySelector('[data-k="arrumar-desfazer"]'); if(b) b.disabled = false;
    }
  }
  beep(660, .05, 'triangle', .03);
  return true;
}
//←petArrumoModo
function petArrumoModo(on){   // liga/desliga o modo e o gesto de arrastar no toque
  petArrumoLer();
  // Apenas pointerup confirma a mudança. Fechar o modo durante o gesto desfaz o deslocamento.
  if(petArrastando)petArrumoSoltar({type:'pointercancel'});
  if(typeof petArrumoPointer!=='undefined' && petArrumoPointer!==null){
    var id=petArrumoPointer;petArrumoPointer=null;
    if(typeof petCv!=='undefined'&&petCv&&petCv.releasePointerCapture)try{petCv.releasePointerCapture(id);}catch(e){}
  }
  petArrumando = !!on; petArrastando = null; petArrumoAnterior = null;
  if(!on) petArrumoSalvar();
  if(typeof petCv !== 'undefined' && petCv && petCv.style) petCv.style.touchAction = on ? 'none' : '';
}
//←petArrumoPadrao
function petArrumoPadrao(){
  petArrumoLer();
  // Reposição padrão é uma ação explícita; não sobrescrever dados ilegíveis.
  if(!petArrumoPersistivel) return;
  petArrumoAnterior = null;
  petArrumo = {v:1, chao:{}, parede:{}}; petArrumoSalvar(); petBg = null;
}
//←petArrumoDesenhar
function petArrumoDesenhar(x){   // contornos tracejados só enquanto arruma
  if(!petArrumando) return;
  x.save(); x.setLineDash([3, 3]); x.lineWidth = 1.5;
  Object.keys(PET_MOVEIS).forEach(function(k){
    var m = PET_MOVEIS[k], cx = petArrumoX(k), topo = k === 'abajur' ? 104 : 122;
    x.strokeStyle = petArrastando && petArrastando.k === k ? '#ff6fb5' : 'rgba(123,63,240,.7)';
    x.strokeRect(cx - m.w / 2 - 2, topo, m.w + 4, 179 - topo);
  });
  if(petData && petData.decor) PET_DECOR.forEach(function(it){
    if(!petData.decor[it[0]]) return;
    var p = petArrumoQuadro(it);
    x.strokeStyle = petArrastando && petArrastando.k === it[0] ? '#ff6fb5' : 'rgba(123,63,240,.55)';
    x.strokeRect(p[0] - 4, p[1] - 4, it[5] + 8, it[6] + 10);
  });
  x.setLineDash([]);
  x.strokeStyle = 'rgba(255,111,181,.55)'; x.beginPath(); x.moveTo(0, 177.5); x.lineTo(360, 177.5); x.stroke();   // linha do chão
  x.restore();
}
//←petDesenharAbajur
function petDesenharAbajur(x, aceso){
  var cx = (typeof petArrumoX === 'function') ? petArrumoX('abajur') : PET_ABAJUR_X;
  x.save();
  if(!aceso){
    x.fillStyle = 'rgba(88,44,112,.16)'; x.beginPath(); x.ellipse(cx, 177, 11, 2.5, 0, 0, 7); x.fill();
    x.fillStyle = '#b97fb5'; x.fillRect(cx - 7, 173, 14, 4); x.fillRect(cx - 1, 120, 2, 54);
    x.fillStyle = '#ffd1e6'; x.beginPath(); x.moveTo(cx - 8, 106); x.lineTo(cx + 8, 106); x.lineTo(cx + 12, 121); x.lineTo(cx - 12, 121); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(cx - 6, 108, 3, 11);
  } else {   // à noite, a cúpula acende e espalha uma luz quentinha
    var g3 = x.createRadialGradient(cx, 118, 3, cx, 130, 70);
    g3.addColorStop(0, 'rgba(255,226,150,.55)'); g3.addColorStop(1, 'rgba(255,226,150,0)');
    x.fillStyle = g3; x.fillRect(cx - 80, 50, 160, 150);
    x.fillStyle = '#fff1b8'; x.beginPath(); x.moveTo(cx - 8, 106); x.lineTo(cx + 8, 106); x.lineTo(cx + 12, 121); x.lineTo(cx - 12, 121); x.closePath(); x.fill();
  }
  x.restore();
}
//←petLuzAmbiente
function petLuzAmbiente(x){   // tom do horário por cima do quarto, antes dos personagens
  var f = petLuzFase();
  x.save();
  if(f === 'manha' || f === 'tarde'){
    x.fillStyle = f === 'manha' ? 'rgba(255,246,205,.16)' : 'rgba(255,150,90,.11)';
    x.fillRect(0, 0, 360, 220);
    x.fillStyle = f === 'manha' ? 'rgba(255,250,225,.2)' : 'rgba(255,190,120,.18)';   // raio de sol da janela
    x.beginPath(); x.moveTo(7, 114); x.lineTo(25, 114); x.lineTo(150, 205); x.lineTo(40, 205); x.closePath(); x.fill();
  } else if(f === 'noite'){
    x.fillStyle = 'rgba(30,22,92,.22)'; x.fillRect(0, 0, 360, 220);
    petDesenharAbajur(x, true);
  }
  x.restore();
}
//←petFitCanvas
function petFitCanvas(){
  // Resolução pelo tamanho NA TELA (não só pelo zoom): no visual novo do computador o quarto aparece com ~700 px
  // e, desenhado em 360 × zoom, ficava ampliado ~2× e borrado (relato de 17/11/2026). Degraus de 0,25 evitam
  // refazer o fundo a cada pixel de redimensionamento; teto de 3× para não pesar.
  var z = window.devicePixelRatio || 1, vis = petCv.clientWidth || 360;
  var d = Math.min(3, Math.max(1, Math.ceil(z * vis / 360 * 4) / 4));   // só o tamanho na tela × zoom (sem "pelo menos o zoom")
  if(d !== petDpr || petCv.width !== Math.round(360 * d)){ petDpr = d; petCv.width = Math.round(360 * d); petCv.height = Math.round(220 * d); petBg = null; }
}
//←petMakeBg
// Fundo fixo desenhado uma vez num canvas fora da tela (refeito ao trocar o Oshi)
function petMakeBg(){
  var c = document.createElement('canvas'); c.width = 360 * petDpr; c.height = 220 * petDpr;
  var x = c.getContext('2d'); x.scale(petDpr, petDpr);
  var ac = { tsu:'#9b30d9', lirika:'#22c55e', pati:'#4169e1' }[OSHI] || '#ff6fb5';
  function RR(px, py, w, h, r){ x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }

  // Parede com listras na cor do Oshi
  var wg = x.createLinearGradient(0, 0, 0, 170); wg.addColorStop(0, '#fff0f8'); wg.addColorStop(1, '#ecdcff');
  x.fillStyle = wg; x.fillRect(0, 0, 360, 170);
  x.globalAlpha = .07; x.fillStyle = ac; for(var s = 0; s < 360; s += 24) x.fillRect(s, 0, 12, 170); x.globalAlpha = 1;

  // Varal de bandeirinhas
  x.strokeStyle = 'rgba(123,63,240,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 14); x.quadraticCurveTo(180, 34, 360, 14); x.stroke();
  var fc = ['#9b30d9', '#b6ff3b', '#4169e1', '#ff6fb5'];
  for(var f = 0; f < 12; f++){ var fx = 15 + f * 30, fy = 14 + Math.sin(f / 11 * Math.PI) * 9.5; x.fillStyle = fc[f % 4]; x.beginPath(); x.moveTo(fx - 6, fy); x.lineTo(fx + 6, fy); x.lineTo(fx, fy + 11); x.closePath(); x.fill(); }

  petDrawDecor(x);   // mural com pôsteres e quadros (V2)

  // Penteadeira + espelho de camarim (moldura e vidro; as lâmpadas piscam no loop)
  x.fillStyle = '#f7d9ea'; RR(18, 140, 132, 30, 6); x.fill();
  x.fillStyle = '#e9b8d3'; x.fillRect(18, 152, 132, 3);
  x.fillStyle = 'rgba(104,64,111,.18)'; RR(31,43,109,96,11); x.fill();
  var moldura = x.createLinearGradient(30,40,137,133);
  moldura.addColorStop(0,'#fff5ca'); moldura.addColorStop(.55,'#f6d19a'); moldura.addColorStop(1,'#db9fb5');
  x.fillStyle = moldura; RR(30,40,108,96,10); x.fill();
  x.strokeStyle = '#fff1cf'; x.lineWidth = 1.4; RR(33,43,102,90,8); x.stroke();
  var mg = x.createLinearGradient(40, 50, 128, 126); mg.addColorStop(0, '#dff3ff'); mg.addColorStop(.55, '#bfe3ff'); mg.addColorStop(1, '#e9dcff');
  x.fillStyle = mg; RR(40, 50, 88, 76, 6); x.fill();
  x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.moveTo(52, 56); x.lineTo(66, 56); x.lineTo(48, 92); x.lineTo(46, 80); x.closePath(); x.fill();
  // Itens na penteadeira: batom, perfume, foto do TsuLiPa
  x.fillStyle = '#ff6fb5'; x.fillRect(118, 130, 6, 10); x.fillStyle = '#c0265f'; x.fillRect(118, 127, 6, 4);
  x.fillStyle = 'rgba(180,220,255,.9)'; RR(130, 126, 12, 14, 3); x.fill(); x.fillStyle = '#4169e1'; x.fillRect(134, 122, 4, 5);

  // Piso de madeira rosada
  var fg = x.createLinearGradient(0, 170, 0, 220); fg.addColorStop(0, '#f5c9dd'); fg.addColorStop(1, '#e4a9c6');
  x.fillStyle = fg; x.fillRect(0, 170, 360, 50);
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1;
  // As juntas das tábuas convergem sob o espelho.
  var limites = [170, 176, 186, 200, 220];
  x.beginPath();
  for(var fila=1; fila<limites.length; fila++){
    var tras=limites[fila-1], frente=limites[fila];
    x.moveTo(0,frente); x.lineTo(360,frente);
    for(var tabua=-140+(fila%2)*55; tabua<520; tabua+=110){
      x.moveTo(126+(tabua-126)*(tras-92)/128,tras);
      x.lineTo(126+(tabua-126)*(frente-92)/128,frente);
    }
  }
  x.stroke();
  x.fillStyle = '#edc4db'; x.fillRect(0,166,360,4);
  x.fillStyle = 'rgba(123,63,240,.18)'; x.fillRect(0, 170, 360, 2);
  // Meu Camarim⭐Life! ML1: objetos estáticos no mesmo fundo em cache.
  // Celular na mesinha lateral, sem cobrir o personagem nem os controles do pet.
  // Mesinha e estante têm pés até o chão (y 170+) e sombra de contato.
  x.save(); x.translate(petArrumoDx('mesa'), 0);   // posição escolhida em Arrumar o quarto
  x.fillStyle = 'rgba(88,44,112,.16)'; x.beginPath(); x.ellipse(166, 177, 17, 3, 0, 0, 7); x.fill();
  x.fillStyle = '#b97fb5'; x.fillRect(154, 158, 3, 19); x.fillRect(175, 158, 3, 19);   // pés
  x.fillStyle = '#dfb1dc'; RR(152, 150, 28, 13, 3); x.fill();                           // gaveta
  x.fillStyle = '#c68dbd'; x.fillRect(155, 156, 22, 1.5);
  x.fillStyle = '#fff4c9'; x.beginPath(); x.arc(166, 159.5, 1.4, 0, 7); x.fill();
  x.fillStyle='#ae77b0';x.beginPath();x.moveTo(178,150);x.lineTo(183,146);x.lineTo(183,159);x.lineTo(178,163);x.closePath();x.fill();
  x.fillStyle='#f8ddf0';x.beginPath();x.moveTo(150,147);x.lineTo(155,143);x.lineTo(185,143);x.lineTo(181,147);x.closePath();x.fill();
  x.fillStyle = '#efc6ea'; RR(150, 147, 32, 4, 2); x.fill();                            // tampo
  // Celular em pé no suporte, proporcional à mesinha.
  x.fillStyle = '#b77bc4'; x.beginPath(); x.moveTo(160, 147); x.lineTo(172, 147); x.lineTo(170, 143); x.lineTo(162, 143); x.closePath(); x.fill();
  x.fillStyle = '#ffb9dd'; RR(160, 125, 12, 20, 3); x.fill();
  x.strokeStyle = '#b8eaff'; x.lineWidth = 1.2; x.stroke();
  x.fillStyle = '#b6eaff'; RR(161.6, 127.5, 8.8, 13.5, 1.5); x.fill();
  x.fillStyle = ac; x.beginPath(); x.arc(166, 133.5, 2.4, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.font = '6px sans-serif'; x.textAlign = 'center'; x.fillText('★', 166, 135.7);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(166, 142.8, 1, 0, 7); x.fill();
  x.fillStyle = '#ff80c4'; x.font = '8px sans-serif'; x.fillText('✦', 177, 141);
  x.restore();

  // Pequena estante de lembranças sob o mural: dois andares, pés no chão.
  x.save(); x.translate(petArrumoDx('estante'), 0);
  x.fillStyle = 'rgba(88,44,112,.16)'; x.beginPath(); x.ellipse(200, 177, 22, 3, 0, 0, 7); x.fill();
  x.fillStyle = '#84539d'; x.fillRect(184, 147, 3, 30); x.fillRect(213, 147, 3, 30);
  x.fillStyle = '#bd82c1'; RR(182, 162, 36, 3.5, 1.5); x.fill();
  x.fillStyle = '#ff9fd0'; x.fillRect(186, 154, 4, 8); x.fillStyle = '#9fd3ff'; x.fillRect(191, 156, 4, 6);
  x.fillStyle = '#ffe37a'; RR(197, 152, 7, 10, 2); x.fill();
  x.fillStyle = '#9b30d9'; x.fillRect(207, 153, 8, 9);
  x.fillStyle = '#fff4c9'; x.font = '7px sans-serif'; x.fillText('★', 211, 160);
  x.fillStyle='#a66bb0';x.beginPath();x.moveTo(216,149);x.lineTo(220,145);x.lineTo(220,173);x.lineTo(216,177);x.closePath();x.fill();
  x.fillStyle='#efd0e9';x.beginPath();x.moveTo(181,144);x.lineTo(185,141);x.lineTo(222,141);x.lineTo(219,144);x.closePath();x.fill();
  x.fillStyle = '#bd82c1'; RR(181, 144, 38, 5, 2); x.fill();
  x.restore();

  petDesenharJanela(x, petLuzFase());
  petDesenharAbajur(x, false);
  petPremiosDesejo(x, ac);   // móveis ganhos cumprindo desejos do dia (tw-humor.js)

  // Arara de roupas com os figurinos nas cores do TsuLiPa
  x.strokeStyle = '#b9a3d6'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(292, 58); x.lineTo(292, 170); x.moveTo(350, 58); x.lineTo(350, 170); x.moveTo(288, 60); x.lineTo(354, 60); x.stroke();
  [['#9b30d9', 300], ['#b6ff3b', 316], ['#4169e1', 332], ['#ff6fb5', 344]].forEach(function(r){
    x.strokeStyle = '#8f7bb0'; x.lineWidth = 1; x.beginPath(); x.arc(r[1], 64, 3, Math.PI, 0); x.stroke();
    x.fillStyle = r[0]; x.beginPath(); x.moveTo(r[1] - 7, 67); x.lineTo(r[1] + 7, 67); x.lineTo(r[1] + 10, 112); x.lineTo(r[1] - 10, 112); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(r[1] - 1, 68, 2, 40);
  });

  // Tapetinho redondo embaixo do pet
  x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(PET_X, PET_FLOOR + 4, 46, 9, 0, 0, 7); x.fill();
  x.strokeStyle = ac; x.globalAlpha = .4; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1;
  petBg = c; petBgOshi = OSHI; petBgFase = petLuzFase();
}
//←petPremiosDesejo
// Prêmios do Desejo do dia no camarim (desenhados aqui, sem imagem nova): 3 dias seguidos = troféu na estante;
// 7 dias = lâmpadas douradas de camarim VIP no espelho; foto no Camarim VIP = tapetinho vermelho.
function petPremiosDesejo(x, ac){
  var P = typeof window !== 'undefined' && window.TW_HUMOR && window.TW_HUMOR.premios ? window.TW_HUMOR.premios() : null; if(!P) return;
  if(P.espelho){
    for(var i = 0; i < 12; i++){ var t = i / 11, bx, by;
      if(t < .5){ bx = 30 + t * 2 * 108; by = 40; } else { bx = 30 + (i % 2 ? 0 : 108); by = 46 + (t - .5) * 2 * 86; }
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(bx, by, 3.2, 0, 7); x.fill(); x.fillStyle = '#fff6c4'; x.beginPath(); x.arc(bx - .8, by - .8, 1.2, 0, 7); x.fill(); }
  }
  if(P.trofeu){
    var dx = typeof petArrumoDx === 'function' ? petArrumoDx('estante') : 0;
    x.save(); x.translate(dx, 0);
    x.fillStyle = '#d4a017'; x.fillRect(196, 140, 8, 3); x.fillRect(199, 135, 2, 6);
    x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(193, 125); x.lineTo(207, 125); x.lineTo(204, 134); x.lineTo(196, 134); x.closePath(); x.fill();
    x.strokeStyle = '#ffd23f'; x.lineWidth = 1.4; x.beginPath(); x.arc(193, 128, 3, Math.PI * .5, Math.PI * 1.5); x.moveTo(207, 125); x.arc(207, 128, 3, -Math.PI * .5, Math.PI * .5); x.stroke();
    x.fillStyle = '#fff'; x.font = '6px sans-serif'; x.textAlign = 'center'; x.fillText('★', 200, 132);
    x.restore();
  }
  if(P.tapete){
    x.fillStyle = 'rgba(194,24,91,.85)'; x.beginPath(); x.moveTo(98, 220); x.lineTo(262, 220); x.lineTo(232, 184); x.lineTo(128, 184); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,215,63,.8)'; x.fillRect(128, 184, 104, 2);
  }
}
//←petLifeHit
// Áreas pequenas e explícitas: o espelho fica acima do hitbox do Idol e
// a estante acima do item de temporada. Botões HTML oferecem alvos maiores.
function petLifeHit(lx, ly){
  if(lx >= 45 && lx <= 126 && ly >= 52 && ly <= 82) return 'espelho';
  var dm = typeof petArrumoDx === 'function' ? petArrumoDx('mesa') : 0, de = typeof petArrumoDx === 'function' ? petArrumoDx('estante') : 0;
  if(lx >= 156 + dm && lx <= 180 + dm && ly >= 122 && ly <= 156) return 'celular';
  if(lx >= 180 + de && lx <= 211 + de && ly >= 123 && ly <= 149) return 'estante';
  return '';
}
//←petPhonePapel
function petPhonePapel(){
  var c = $('petPhoneWp'); if(!c || !petCv || !petCv.width) return;
  var x = c.getContext('2d'); if(!x) return;
  x.clearRect(0, 0, c.width, c.height);
  // Visor 360:220: enquadramento inteiro, sem cortar as bordas do Idol/Pet.
  x.drawImage(petCv, 0, 0, petCv.width, petCv.height, 0, 0, c.width, c.height);
}
//←petPhoneCapaDesenhar
function petPhoneCapaDesenhar(){
  var c = $('petPhoneCapa'); if(!c || !c.getContext) return;
  var x = c.getContext('2d'); if(!x) return;
  var p = petAtivo && petAtivo();
  if(typeof drawChar !== 'function' || typeof drawPet !== 'function' || !x.setTransform || !p || !petData){
    // Sem os desenhos: recorta o quarto mantendo a proporção, sem esticar.
    if(!petCv || !petCv.width) return;
    var sh = petCv.width * PET_CAPA_H / PET_CAPA_W, sy = Math.max(0, (petCv.height - sh) / 2);
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(petCv, 0, sy, petCv.width, Math.min(sh, petCv.height), 0, 0, c.width, c.height);
    return;
  }
  var d = Math.min(2, window.devicePixelRatio || 1);
  if(c.width !== PET_CAPA_W * d){ c.width = PET_CAPA_W * d; c.height = PET_CAPA_H * d; }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, PET_CAPA_W, PET_CAPA_H);
  var ac = { tsu:'#9b30d9', lirika:'#22c55e', pati:'#4169e1' }[OSHI] || '#ff6fb5';
  var W = PET_CAPA_W, H = PET_CAPA_H, chao = 110;   // pés acima das etiquetas de nome
  var fundo = x.createLinearGradient(0, 0, 0, H);
  fundo.addColorStop(0, petMix(ac, 1, .72)); fundo.addColorStop(.62, petMix('#ff6fb5', 1, .8)); fundo.addColorStop(1, '#fff3fa');
  x.fillStyle = fundo; x.fillRect(0, 0, W, H);
  // Holofotes e brilho central (formas chapadas, sem contorno)
  x.fillStyle = 'rgba(255,255,255,.28)';
  [[52, -.22], [W - 52, .22]].forEach(function(f){
    x.beginPath(); x.moveTo(f[0] - 7, 0); x.lineTo(f[0] + 7, 0); x.lineTo(W / 2 + f[1] * 260 + 34, chao); x.lineTo(W / 2 + f[1] * 260 - 34, chao); x.closePath(); x.fill();
  });
  var luz = x.createRadialGradient(W / 2, chao - 34, 6, W / 2, chao - 34, 92);
  luz.addColorStop(0, 'rgba(255,255,255,.75)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = luz; x.fillRect(0, 0, W, H);
  // Bandeirinhas e estrelinhas
  var fc = ['#9b30d9', '#b6ff3b', '#4169e1', '#ff6fb5'];
  x.strokeStyle = 'rgba(123,63,240,.3)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 8); x.quadraticCurveTo(W / 2, 22, W, 8); x.stroke();
  for(var f = 0; f < 10; f++){ var fx = 13 + f * 26, fy = 8 + Math.sin(f / 9 * Math.PI) * 6.5; x.fillStyle = fc[f % 4]; x.beginPath(); x.moveTo(fx - 5, fy); x.lineTo(fx + 5, fy); x.lineTo(fx, fy + 9); x.closePath(); x.fill(); }
  x.textAlign = 'center'; x.fillStyle = '#fff';
  [[24, 46, 9], [236, 40, 11], [212, 74, 7], [40, 84, 7], [130, 30, 8], [100, 62, 6]].forEach(function(e, i){
    x.globalAlpha = .55 + (i % 3) * .15; x.font = e[2] + 'px sans-serif'; x.fillText(i % 2 ? '✦' : '★', e[0], e[1]);
  });
  x.globalAlpha = 1;
  // Palquinho
  x.fillStyle = 'rgba(255,255,255,.62)'; x.beginPath(); x.ellipse(W / 2, chao + 6, 118, 15, 0, 0, 7); x.fill();
  x.fillStyle = petMix(ac, 1, .55); x.fillRect(0, chao + 10, W, H - chao - 10);
  x.fillStyle = 'rgba(255,255,255,.35)'; for(var t = 0; t < W; t += 16) x.fillRect(t, chao + 10, 8, 2);
  // Sombras, Idol (sorrindo) e Pet lado a lado
  x.fillStyle = 'rgba(60,25,90,.2)';
  x.beginPath(); x.ellipse(98, chao + 1, 25, 4, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(170, chao + 1, 23, 4, 0, 0, 7); x.fill();
  var og = g;
  try{ g = x; g.save(); g.translate(98 - 15 * 2, chao - 44 * 2); g.scale(2, 2); drawChar(CH[sel], 0, 0, 0, 2); g.restore(); }
  finally { g = og; }
  drawPet(x, petType(petData.ativo), 170, chao - 12 * 2, 2, 0, p.dorme ? 'sono' : 'feliz');
  x.fillStyle = '#ff6fb5'; x.font = '12px sans-serif'; x.fillText('♥', 134, chao - 66); x.font = '9px sans-serif'; x.fillText('♥', 143, chao - 77);
  x.setTransform(1, 0, 0, 1, 0, 0);
}
//←petPhoneIcon
// Quatro ícones originais do Idol⭐Touch, desenhados uma vez em Canvas 2D.
// Reutilizam a paleta T2; não há imagens externas, timers ou animação extra.
function petPhoneIcon(c, tipo){
  if(!c || !c.getContext) return;
  var x = c.getContext('2d'); if(!x) return;
  x.save(); x.clearRect(0,0,c.width,c.height); x.scale(c.width/64,c.height/64);
  function rr(a,b,w,h,r){
    x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);
    x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();
  }
  function box(a,b,w,h,r,fill,stroke,lw){
    rr(a,b,w,h,r);x.fillStyle=fill;x.fill();
    if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||2;x.stroke();}
  }
  function star(a,b,r,fill){
    x.beginPath();for(var i=0;i<10;i++){
      var z=-Math.PI/2+i*Math.PI/5,d=i%2?r*.44:r;
      if(!i)x.moveTo(a+Math.cos(z)*d,b+Math.sin(z)*d);
      else x.lineTo(a+Math.cos(z)*d,b+Math.sin(z)*d);
    }
    x.closePath();x.fillStyle=fill;x.fill();
  }
  var cor={agenda:['#ffe0f0','#ff6fb5'],chat:['#cbefff','#4169e1'],
    fotos:['#e8d5ff','#9b30d9'],cartas:['#ffe4d6','#ff6fb5'],humor:['#e6ffd9','#7be35a']}[tipo];
  if(!cor){x.restore();return;}
  var bg=x.createLinearGradient(6,5,57,60);
  bg.addColorStop(0,'#fff');bg.addColorStop(.53,cor[0]);bg.addColorStop(1,'#d7eaff');
  box(3,3,58,58,17,bg,'#fff',2.2);
  x.fillStyle='rgba(255,255,255,.6)';rr(9,7,37,7,4);x.fill();
  if(tipo==='agenda'){
    box(12,15,40,37,7,'#fff','#c184c7',2);
    box(12,15,40,12,6,'#ff6fb5');
    x.strokeStyle='#fff';x.lineWidth=3;x.lineCap='round';
    for(var d=22;d<=42;d+=20){x.beginPath();x.moveTo(d,12);x.lineTo(d,20);x.stroke();}
    x.fillStyle='#b9a0e4';x.font='bold 18px sans-serif';x.textAlign='center';
    x.fillText('♥',31,45);star(47,46,7,'#ffe37a');
  }else if(tipo==='chat'){
    box(11,17,36,27,11,'#fff','#7a78cb',2.3);
    x.fillStyle='#fff';x.beginPath();x.moveTo(20,42);x.lineTo(17,51);x.lineTo(29,43);x.fill();
    x.fillStyle='#4169e1';for(var j=0;j<3;j++){x.beginPath();x.arc(23+j*8,30,2.6,0,7);x.fill();}
    box(35,35,16,14,6,'#ffd5ef','#fff',1.8);
    x.fillStyle='#d4549a';x.font='bold 12px sans-serif';x.textAlign='center';x.fillText('♥',43,45);
  }else if(tipo==='fotos'){
    x.save();x.translate(28,32);x.rotate(-.13);box(-19,-19,37,43,4,'#fff','#c79fd6',2);
    box(-15,-15,29,28,3,'#c5edff');
    x.fillStyle='#b6e64b';x.beginPath();x.moveTo(-15,13);x.lineTo(-4,-1);x.lineTo(3,7);x.lineTo(12,-4);x.lineTo(14,13);x.fill();
    star(4,-8,5,'#ffe16a');x.restore();
    star(48,16,8,'#ffcf48');
    x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(48,5);x.lineTo(48,27);x.moveTo(37,16);x.lineTo(59,16);x.stroke();
  }else if(tipo==='humor'){   // app Humor: diamantinho + barrinhas
    var dc=(typeof window!=='undefined'&&window.TW_HUMOR&&window.TW_HUMOR.cor())||'#7be35a';
    x.fillStyle=dc;x.strokeStyle='#5a4a7a';x.lineWidth=2;x.beginPath();x.moveTo(24,10);x.lineTo(34,27);x.lineTo(24,36);x.lineTo(14,27);x.closePath();x.fill();x.stroke();
    // Cristal Oshi: facetas estáticas no ícone do Humor (sem custo de animação).
    x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(24,10);x.lineTo(14,27);x.lineTo(24,36);x.closePath();x.fill();
    x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.beginPath();x.moveTo(24,10);x.lineTo(24,36);x.moveTo(14,27);x.lineTo(34,27);x.stroke();
    x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.moveTo(24,20);x.lineTo(27,26);x.lineTo(24,31);x.lineTo(21,26);x.closePath();x.fill();
    [['#b6ff3b',22],['#ff6fb5',16],['#ffd23f',19],['#4169e1',13]].forEach(function(b,i){box(38,14+i*9,22,5,2.5,'#fff');box(38,14+i*9,b[1],5,2.5,b[0]);});
    star(47,50,7,'#ffdf5f');
  }else if(tipo==='cartas'){
    x.save();x.translate(31,34);x.rotate(.08);
    box(-21,-14,42,29,5,'#fff','#e9a5c9',2);
    x.fillStyle='#ffd7ea';x.beginPath();x.moveTo(-19,-12);x.lineTo(0,3);x.lineTo(19,-12);x.closePath();x.fill();
    x.strokeStyle='#e9a5c9';x.lineWidth=1.6;x.beginPath();x.moveTo(-19,-12);x.lineTo(0,3);x.lineTo(19,-12);x.stroke();
    x.fillStyle='#ff6fb5';x.font='bold 13px sans-serif';x.textAlign='center';x.fillText('♥',0,7);
    x.restore();
    star(48,15,8,'#ffdf5f');
  }
  x.restore();
}
//←petPhoneIcones
function petPhoneIcones(corpo){
  if(!corpo || !corpo.querySelectorAll) return;
  corpo.querySelectorAll('canvas[data-phone-icon]').forEach(function(c){petPhoneIcon(c,c.dataset.phoneIcon);});
}
//←petPhoneMarca
function petPhoneMarca(){
  var nome = petPhoneNome(), marca = $('petPhoneMarca'), caixa = $('petPhone');
  if(marca) marca.textContent = '✦ ' + nome + '⭐';
  var sh = caixa && caixa.querySelector && caixa.querySelector('.petphone-shell');
  if(sh && sh.setAttribute) sh.setAttribute('aria-label', nome + '⭐');
  var x = $('petPhoneX'); if(x && x.setAttribute) x.setAttribute('aria-label', tr('Fechar') + ' ' + nome);
}
//←petCartaHash
function petCartaHash(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
//←petCartaDia
function petCartaDia(atras){ return new Date(Date.now() - 3 * 36e5 - atras * 864e5).toISOString().slice(0, 10); }
//←petCartasLidas
function petCartasLidas(){ return petCartasLidasSessao; }
//←petCartaRecorde
function petCartaRecorde(k){ try{ return typeof recMaiorLocal === 'function' ? +recMaiorLocal(k) || 0 : 0; }catch(e){ return 0; } }
//←petCartasLista
function petCartasLista(){
  var nick = String(contaJ && contaJ.nick || ''), pet = petAtivo(), lidas = petCartasLidas(), lista = [];
  var bestRun = typeof best === 'number' ? best : 0;
  var nomes = typeof hsNomesLivres === 'function' ? hsNomesLivres() : PET_CARTA_FAS;
  if(!nomes.length) nomes = PET_CARTA_FAS;
  var anterior = '';
  for(var i = 3; i >= 0; i--){   // do dia mais antigo para hoje, sem repetir o assunto do dia anterior
    var dia = petCartaDia(i), h = petCartaHash(dia + '|' + nick);
    var temas = ['apoio', 'look'];
    if(pet) temas.push('pet');
    if(bestRun > 0) temas.push('rec');
    if(petCartaRecorde('hand') > 0) temas.push('hand');
    if(petCartaRecorde('cafe') > 0) temas.push('cafe');
    if(i === 0 && typeof petVontadeFeitas === 'number' && petVontadeFeitas > 0 && pet) temas = ['vontade'];   // a carta de hoje comenta o cuidado de hoje
    var livres = temas.filter(function(t){ return t !== anterior; });
    var tema = (livres.length ? livres : temas)[h % (livres.length || temas.length)];
    anterior = tema;
    var texto = tr(PET_CARTA_TEXTOS[tema]).split('{b}').join(bestRun.toLocaleString(LANG === 'pt' ? 'pt-BR' : undefined))
      .split('{p}').join(pet ? pet.nome : '').split('{n}').join(nick || tr('Meu Idol'));
    lista.unshift({id:dia, dia:dia, tema:tema, texto:texto, fa:nomes[(h >>> 4) % nomes.length],
      selo:PET_CARTA_SELOS[(h >>> 9) % PET_CARTA_SELOS.length], nova:i === 0 && lidas.indexOf(dia) < 0});
  }
  petCartaComFoto(lista);
  return lista;
}
//←petCartaFotoMomento
function petCartaFotoMomento(){
  if(typeof petPhoneMomentos === 'undefined' || !petPhoneMomentos.length || typeof petPhoneFotoChave !== 'function') return null;
  var dono = petPhoneFotoChave();
  for(var i = petPhoneMomentos.length - 1; i >= 0; i--) if(petPhoneMomentos[i].dono === dono) return petPhoneMomentos[i];
  return null;
}
//←petCartaComFoto
function petCartaComFoto(lista){
  var m = petCartaFotoMomento(); if(!m) return;
  var nomes = typeof hsNomesLivres === 'function' ? hsNomesLivres() : PET_CARTA_FAS;
  if(!nomes.length) nomes = PET_CARTA_FAS;
  var h = petCartaHash(m.id), pet = petAtivo();
  var textoStudio = '';
  if(m.tipo === 'studio'){
    var flores = {
      pt:['Amei sua foto no Studio!','O ramo de sakura ficou lindo na sua foto!','A tulipa rosa ficou linda na sua foto!','O girassol ficou lindo na sua foto!','A flor lunar ficou linda na sua foto!'],
      en:['I loved your Studio photo!','The cherry blossoms look lovely in your photo!','The pink tulip looks lovely in your photo!','The sunflower looks lovely in your photo!','The lunar flower looks lovely in your photo!'],
      es:['¡Me encantó tu foto del Studio!','¡El ramo de sakura quedó precioso en tu foto!','¡El tulipán rosa quedó precioso en tu foto!','¡El girasol quedó precioso en tu foto!','¡La flor lunar quedó preciosa en tu foto!'],
      id:['Aku suka foto Studiomu!','Bunga sakura terlihat cantik di fotomu!','Tulip pink terlihat cantik di fotomu!','Bunga matahari terlihat cantik di fotomu!','Bunga bulan terlihat cantik di fotomu!'],
      th:['ชอบรูปในสตูดิโอของเธอจัง!','ซากุระในรูปของเธอสวยจัง!','ทิวลิปสีชมพูในรูปของเธอสวยจัง!','ทานตะวันในรูปของเธอสวยจัง!','ดอกไม้จันทราในรูปของเธอสวยจัง!'],
      ja:['スタジオの写真、素敵だったよ！','桜が写真にぴったりだったよ！','ピンクのチューリップが写真にぴったりだったよ！','ひまわりが写真にぴったりだったよ！','月の花が写真にぴったりだったよ！']
    };
    textoStudio = (flores[LANG] || flores.pt)[['sakura','tulipa','girassol','lunar'].indexOf(m.especie) + 1];
  }
  lista.unshift({id:'foto:' + m.id, dia:petCartaDia(0), tema:'foto', momento:m.id, rotulo:m.rotulo,
    texto:(textoStudio || (m.tipo === 'karaoke' ? PET_CARTA_PALCO[LANG] || PET_CARTA_PALCO.pt : tr(PET_CARTA_FOTO_TEXTOS[m.tipo] || PET_CARTA_FOTO_TEXTOS.pet))).split('{p}').join(m.nomePet || (pet ? pet.nome : '')),
    fa:nomes[(h >>> 3) % nomes.length], selo:'📸', nova:petCartasLidas().indexOf('foto:' + m.id) < 0});
}
//←petCartaFotoRender
function petCartaFotoRender(corpo){
  if(!corpo || !corpo.querySelector || typeof petPhoneMomentos === 'undefined') return;
  var img = corpo.querySelector('[data-carta-foto]'); if(!img) return;
  var m = petPhoneMomentos.filter(function(f){ return f.id === img.getAttribute('data-carta-foto'); })[0];
  if(m) img.src = m.miniUrl || m.url;
}
//←petCartasNovas
function petCartasNovas(){ return contaJ ? petCartasLista().filter(function(c){ return c.nova; }).length : 0; }
//←petCartaAbrir
function petCartaAbrir(id){
  if(!petPhoneOpen || petPhoneTela !== 'cartas') return false;
  petPhoneCartaAberta = String(id || '');
  var lidas = petCartasLidas();
  if(petPhoneCartaAberta && lidas.indexOf(petPhoneCartaAberta) < 0) lidas.push(petPhoneCartaAberta);
  petPhoneRender(); petLifeUI(); petPhoneSom('carta');
  return true;
}
//←petCartaDataTxt
function petCartaDataTxt(dia){
  var p = dia.split('-');
  return LANG === 'pt' || LANG === 'es' || LANG === 'id' ? p[2] + '/' + p[1] : p[1] + '/' + p[2];
}
//←petCartasHtml
function petCartasHtml(){
  var lista = petCartasLista(), perfil = '<button type="button" class="petphone-carta-perfil" data-phone="abrir-perfil">👤 ' + escHtml(tr('Abrir Perfil')) + '</button>';
  var aberta = lista.filter(function(c){ return c.id === petPhoneCartaAberta; })[0];
  if(aberta){
    return '<article class="petphone-carta"><span class="petphone-carta-selo" aria-hidden="true">' + aberta.selo + '</span>' +
      '<p class="petphone-carta-oi">' + escHtml(tr('Oi, {n}!').split('{n}').join(contaJ && contaJ.nick || tr('Meu Idol'))) + '</p>' +
      '<p>' + escHtml(aberta.texto) + '</p>' +
      (aberta.momento ? '<figure class="petphone-carta-foto"><img data-carta-foto="' + escHtml(aberta.momento) + '" alt="' + escHtml(tr('Foto guardada nos Momentos')) + '"><figcaption>' + escHtml(aberta.rotulo || '') + '</figcaption></figure>' : '') +
      '<p class="petphone-carta-ass">' + escHtml(tr('Com carinho,')) + '<br><b>' + escHtml(aberta.fa) + '</b> · ' + escHtml(petCartaDataTxt(aberta.dia)) + '</p></article>' +
      '<button type="button" class="petphone-carta-voltar" data-phone="voltar">‹ ' + escHtml(tr('Voltar às cartas')) + '</button>';
  }
  return '<p class="petphone-chat-aviso">✦ ' + escHtml(tr('Cartinhas de fãs do jogo · uma nova por dia')) + '</p>' +
    '<ul class="petphone-cartas">' + lista.map(function(c){
      return '<li><button type="button" data-phone="carta-abrir" data-carta="' + escHtml(c.id) + '"' + (c.nova ? ' class="nova"' : '') + '>' +
        '<span class="petphone-carta-env" aria-hidden="true">' + (c.nova ? '💌' : '✉️') + '</span>' +
        '<span class="petphone-carta-txt"><b>' + escHtml(c.fa) + ' ' + c.selo + '</b><small>' + escHtml(c.texto) + '</small></span>' +
        '<span class="petphone-carta-dia">' + (c.nova ? '<i>' + escHtml(tr('carta nova')) + '</i>' : escHtml(petCartaDataTxt(c.dia))) + '</span></button></li>';
    }).join('') + '</ul>' + perfil;
}
//←petPhoneAgendaHtml
function petPhoneAgendaHtml(){
  if(!contaJ) return '<p class="petphone-dica">🔒 ' + escHtml(tr('Entre com Google para ver sua Agenda.')) + '</p>';
  if(petPhoneAgendaDono !== petPhoneContaChave()) return '<p class="petphone-dica">⌛ ' + escHtml(tr('Carregando...')) + '</p>';
  if(petPhoneAgendaDados === null) return '<p class="petphone-dica" role="status">⌛ ' + escHtml(tr('Carregando...')) + '</p>';
  if(petPhoneAgendaDados === false) return '<p class="petphone-dica" role="status">⚠️ ' + escHtml(tr('Não deu para falar com o servidor. Tente de novo.')) + '</p>';
  if(!petPhoneAgendaDados.length) return '<p class="petphone-dica">📅 ' + escHtml(tr('Nenhum compromisso disponível agora.')) + '</p>';
  var validas = petPhoneAgendaDados.filter(function(m){ return m && typeof m.k === 'string' && +m.meta > 0; }).slice(0, 6);
  if(!validas.length) return '<p class="petphone-dica">📅 ' + escHtml(tr('Nenhum compromisso disponível agora.')) + '</p>';
  return '<ul class="petphone-agenda">' + validas.map(function(m){
    var cfg = m.k === 'collect' && typeof hubCollectHoje === 'function' ? hubCollectHoje() : (typeof HUB_MIS !== 'undefined' && HUB_MIS[m.k]) || ['🎯',m.k];
    var meta = Math.max(1,+m.meta||1), prog = Math.min(meta,Math.max(0,+m.prog||0));
    return '<li><span>' + cfg[0] + '</span><div><b>' + escHtml(tr(cfg[1]).replace('{n}',String(meta))) + '</b><small>' + (m.feito ? '✓ ' + escHtml(tr('Concluída')) : prog + '/' + meta) + '</small></div></li>';
  }).join('') + '</ul>';
}
//←petPhoneFotoLimpar
function petPhoneFotoLimpar(){
  petPhoneFotoUrl = ''; petPhoneFotoDono = ''; petPhoneFotoErro = '';
}
//←petPhoneMomentosHtml
//←PET_FOTO_QUADRO
var PET_FOTO_QUADRO = {
  pt:['Colocar no Camarim','Retirar do porta-retrato'],en:['Put in the dressing room','Remove from the frame'],
  es:['Colocar en el camerino','Quitar del portarretrato'],id:['Taruh di ruang ganti','Lepas dari bingkai'],
  th:['วางในห้องแต่งตัว','นำออกจากกรอบรูป'],ja:['楽屋に飾る','写真立てから外す']
};
//←PET_QUADRO_ESTADO_TR
var PET_QUADRO_ESTADO_TR = {
  pt:['Foto no porta-retrato','Não foi possível guardar a foto neste aparelho.'],
  en:['Photo in the frame','Could not save the photo on this device.'],
  es:['Foto en el portarretrato','No se pudo guardar la foto en este dispositivo.'],
  id:['Foto di bingkai','Foto tidak dapat disimpan di perangkat ini.'],
  th:['รูปในกรอบ','บันทึกรูปไว้ในอุปกรณ์นี้ไม่ได้'],
  ja:['写真立ての写真','この端末に写真を保存できませんでした。']
};
function petPhoneMomentosHtml(){
  petPhoneMomentosConferir();
  var escolhida = petPhoneMomentos.find(function(f){ return f.id === petPhoneMomentoSelecionado && f.dono === petPhoneFotoChave(); });
  if(petPhoneMomentoSelecionado && !escolhida) petPhoneMomentoSelecionado = '';
  var quadro = petVidaQuadroLer(), botoes = PET_FOTO_QUADRO[LANG] || PET_FOTO_QUADRO.pt;
  if(quadro && quadro.url) petPhoneMomentosDono = petPhoneFotoChave();
  var texto = PET_QUADRO_ESTADO_TR[LANG] || PET_QUADRO_ESTADO_TR.pt;
  var erro = '<p id="petQuadroAviso" class="petphone-photo-erro" role="status"></p>';
  var exposta = quadro && quadro.url ? '<section class="petphone-momento-revisao"><figure class="petphone-momento-polaroid">' +
    '<img id="petPhoneQuadroImagem" alt="' + escHtml(texto[0]) + '"><figcaption>' + escHtml(texto[0]) + '</figcaption></figure>' + (window.TW_RITMO ? TW_RITMO.memoriaHtml(quadro) : '') +
    '<button type="button" data-phone="momento-quadro">' + escHtml(botoes[1]) + '</button>' + erro + '</section>' : '';
  if(escolhida) return '<section class="petphone-momento-revisao"><figure class="petphone-momento-polaroid petphone-momento-' + escolhida.tipo + '">' +
    '<img id="petPhoneMomentoImagem" alt="' + escHtml(escolhida.rotulo) + '"><figcaption>✦ ' + escHtml(escolhida.rotulo) + ' ✦</figcaption></figure>' +
    '<a id="petPhoneMomentoBaixar" download="tsulipa-momento.png">⬇️ ' + escHtml(petPhoneMomentoTexto(5)) + '</a>' +
    '<button type="button" data-phone="momento-quadro">' +
    escHtml(botoes[quadro && quadro.id === escolhida.id ? 1 : 0]) + '</button>' + erro +
    '<button type="button" data-phone="momento-voltar">‹ ' + escHtml(petPhoneMomentoTexto(8)) + '</button>' +
    '<p class="petphone-photo-ajuda">' + escHtml(petPhoneMomentoTexto(6)) + '</p></section>';
  if(!petPhoneMomentos.length) return exposta || '<section class="petphone-fotos-espera"><div class="petphone-fotos-ilustra" aria-hidden="true"><span>🏁</span><span>🐾</span><span>🌙</span></div><strong>' + escHtml(petPhoneMomentoTexto(3)) + '</strong><p>' + escHtml(petPhoneMomentoTexto(4)) + '</p></section>';
  return exposta + '<section class="petphone-momentos"><div class="petphone-momentos-grid">' + petPhoneMomentos.slice().reverse().map(function(f){
    return '<article class="petphone-momento petphone-momento-' + f.tipo + '"><button type="button" class="petphone-momento-ver" data-phone="momento-abrir" data-momento="' + f.id + '" aria-label="' + escHtml(petPhoneMomentoTexto(7) + ': ' + f.rotulo) + '">' +
      '<span class="petphone-momento-print"><img data-momento-id="' + f.id + '" alt="' + escHtml(f.rotulo) + '" loading="lazy"></span><b>✦ ' + escHtml(f.rotulo) + '</b></button>' +
      '<a data-momento-baixar="' + f.id + '" download="tsulipa-momento.png">⬇️ ' + escHtml(petPhoneMomentoTexto(5)) + '</a></article>';
  }).join('') + '</div><p class="petphone-photo-ajuda">' + escHtml(petPhoneMomentoTexto(6)) + '</p></section>';
}
//←petPhoneMomentosRender
function petPhoneMomentosRender(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'momentos') return;
  var corpo = $('petPhoneCorpo'); if(!corpo || !corpo.querySelectorAll) return;
  var escolhida = petPhoneMomentos.find(function(f){return f.id === petPhoneMomentoSelecionado && f.dono === petPhoneFotoChave();});
  if(escolhida){
    var imagem=$('petPhoneMomentoImagem'), baixar=$('petPhoneMomentoBaixar');
    if(imagem) imagem.src=escolhida.url;
    if(baixar){baixar.href=escolhida.url;baixar.download='tsulipa-'+escolhida.tipo+'-'+escolhida.id+'.png';}
    return;
  }
  var imagemQuadro = $('petPhoneQuadroImagem'), quadro = petVidaQuadroLer();
  if(imagemQuadro && quadro && quadro.url) imagemQuadro.src = quadro.url;
  petPhoneMomentos.forEach(function(f){
    if(f.dono !== petPhoneFotoChave())return; // defesa também na pintura, após troca de conta
    var img = corpo.querySelector('[data-momento-id="' + f.id + '"]');
    var dl = corpo.querySelector('[data-momento-baixar="' + f.id + '"]');
    if(img) img.src = f.miniUrl || f.url;
    if(dl){dl.href = f.url;dl.download = 'tsulipa-' + f.tipo + '-' + f.id + '.png';}
  });
}
//←petPhoneMomentoAbrir
function petPhoneMomentoAbrir(id){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'momentos') return false;
  petPhoneMomentosConferir();
  if(!petPhoneMomentos.some(function(f){return f.id === id && f.dono === petPhoneFotoChave();})) return false;
  petPhoneMomentoSelecionado=id;petPhoneRender();
  var corpo=$('petPhoneCorpo');if(corpo)corpo.scrollTop=0;
  var voltar=document.querySelector('#petPhoneCorpo [data-phone="momento-voltar"]');if(voltar)voltar.focus();
  return true;
}
//←petPhoneMomentoQuadro
async function petPhoneMomentoQuadro(botao){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'momentos') return false;
  petPhoneMomentosConferir();
  var chave = petVidaQuadroCampo(), dono = petPhoneFotoChave(), id = petPhoneMomentoSelecionado;
  var quadro = petVidaQuadroLer();
  var momento = petPhoneMomentos.find(function(f){return f.id === id && f.dono === dono;});
  if(!chave) return false;
  if(quadro && quadro.url && (!id || quadro.id === id)){
    if(petVidaQuadroSalvar(chave,{id:'',url:''})){
      petPhoneRender();
      var foco = document.querySelector('#petPhoneCorpo [data-phone="momento-quadro"], #petPhoneCorpo [data-phone="voltar"]');
      if(foco) foco.focus();
      return true;
    }
  }else if(momento){
    botao.disabled = true;
    try{
      var imagem = new Image();
      await new Promise(function(resolve,reject){
        imagem.onload = resolve; imagem.onerror = reject; imagem.src = momento.miniUrl || momento.url;
      });
      if(!botao.isConnected || !petPhoneOpen || petPhoneMomentoSelecionado !== id || petPhoneFotoChave() !== dono) return false;
      var escala = Math.min(1,184/imagem.naturalWidth,224/imagem.naturalHeight);
      var cv = document.createElement('canvas');
      cv.width = Math.max(1,Math.round(imagem.naturalWidth*escala));
      cv.height = Math.max(1,Math.round(imagem.naturalHeight*escala));
      var x = cv.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0,0,cv.width,cv.height);
      x.drawImage(imagem,0,0,cv.width,cv.height);
      if(petVidaQuadroSalvar(chave,{id:id,url:cv.toDataURL('image/jpeg',.8),tipo:momento.tipo,quando:momento.quando})){
        petVidaRetornoInicio = petT;
        petPhoneFechar();
        return true;
      }
    }catch(e){}
    finally{if(botao.isConnected) botao.disabled = false;}
  }
  var aviso = $('petQuadroAviso'), textos = PET_QUADRO_ESTADO_TR[LANG] || PET_QUADRO_ESTADO_TR.pt;
  if(botao.isConnected && aviso) aviso.textContent = textos[1];
  return false;
}
//←petPhoneMomentoVoltar
function petPhoneMomentoVoltar(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'momentos' || !petPhoneMomentoSelecionado) return false;
  var anterior=petPhoneMomentoSelecionado;petPhoneMomentoSelecionado='';petPhoneRender();
  var botao=document.querySelector('#petPhoneCorpo [data-phone="momento-abrir"][data-momento="' + anterior + '"]');
  if(botao)botao.focus();
  return true;
}
//←petPhoneFotoHtml
function petPhoneFotoHtml(){
  var fotoPronta = !!petPhoneFotoUrl && petPhoneFotoDono === petPhoneFotoChave();
  return '<div class="petphone-photo' + (fotoPronta ? ' petphone-photo-revisando' : '') + '">' +
    '<div class="petphone-photo-preview ' + (fotoPronta ? 'petphone-photo-review' : 'petphone-photo-visor') + '">' + (fotoPronta
      ? '<img id="petPhoneFotoImg" alt="' + escHtml(tr('Selfie do Idol com o Pet')) + '">'
      : '<div class="petphone-photo-espera"><canvas id="petPhoneWp" width="360" height="220" aria-hidden="true"></canvas><span>📸 ' + escHtml(tr('Idol + Pet')) + '</span></div>') + '</div>' +
    (fotoPronta
      ? '<div class="petphone-photo-actions"><a class="petphone-photo-baixar" id="petPhoneFotoBaixar" download="tsulipa-camarim.png">⬇️ ' + escHtml(tr('Baixar PNG')) + '</a>' +
        '<button type="button" data-phone="guardar-selfie">💗 ' + escHtml(petPhoneMomentoTexto(0)) + '</button></div>' +
        '<button type="button" class="petphone-photo-retomar" data-phone="repetir-selfie">📸 ' + escHtml(tr('Tirar outra selfie!')) + '</button>'
      : '<button type="button" class="petphone-photo-tirar" data-phone="tirar-selfie">📸 ' + escHtml(tr('Tirar selfie!')) + '</button>') +
    (petPhoneFotoErro ? '<p class="petphone-photo-erro" role="status">' + escHtml(petPhoneFotoErro) + '</p>' : '') +
    (!fotoPronta ? '<p class="petphone-photo-dica">' + escHtml(tr('Use as poses e molduras já disponíveis na câmera do Camarim. A foto só fica aqui até fechar o TsuPhone.').split('TsuPhone').join(petPhoneNome())) + '</p>' : '') +
    '<button type="button" class="petphone-photo-album" data-phone="abrir-album">🃏 ' + escHtml(tr('Ver Álbum de cards')) + '</button>' +
    (fotoPronta ? '<p class="petphone-photo-ajuda">' + escHtml(tr('No iPhone, segure a imagem para salvar se o download não abrir.')) + '</p>' : '') + '</div>';
}
//←petPhoneJornalLimpar
function petPhoneJornalLimpar(){
  var imagem = $('petPhoneJornalImg'), baixar = $('petPhoneJornalBaixar');
  if(imagem) imagem.removeAttribute('src');
  if(baixar) baixar.removeAttribute('href');
  petPhoneJornalIndice = -1; petPhoneJornalUrl = '';
}
//←petPhoneJornalHtml
function petPhoneJornalHtml(){
  var txt = PET_PHONE_JORNAL_TEXTO[LANG] || PET_PHONE_JORNAL_TEXTO.pt;
  if(petPhoneJornalIndice >= 0 && petPhoneJornalUrl){
    var selecionada = petPhoneJornalFotos[petPhoneJornalIndice];
    return '<section class="petphone-jornal-revisao"><img id="petPhoneJornalImg" alt="' + escHtml(selecionada && typeof jornalLegenda === 'function' ? jornalLegenda(selecionada) : txt[3]) + '">' +
      '<a id="petPhoneJornalBaixar" download="idol-news.png">⬇️ ' + escHtml(txt[5]) + '</a>' +
      '<button type="button" data-phone="jornal-voltar">‹ ' + escHtml(txt[4]) + '</button>' +
      '<p class="petphone-photo-ajuda">' + escHtml(txt[6]) + '</p></section>';
  }
  // A vitrine e o sorteio são os mesmos do Jornal; nunca copiar a foto pessoal
  // do Idol/Pet para uma galeria de cenas públicas.
  petPhoneJornalFotos = typeof jornalFotosMontarDoDia === 'function'
    ? jornalFotosMontarDoDia().filter(function(f){ return f && f.tipo !== 'pet'; }) : [];
  if(!petPhoneJornalFotos.length) return '<section class="petphone-fotos-espera"><div class="petphone-fotos-ilustra" aria-hidden="true"><span>📰</span><span>🌷</span><span>📸</span></div>' +
    '<strong>' + escHtml(txt[1]) + '</strong><button type="button" class="petphone-jornal-atualizar" data-phone="jornal-atualizar">↻ ' + escHtml(txt[2]) + '</button></section>';
  return '<section class="petphone-jornal"><p class="petphone-jornal-nota">📰 ' + escHtml(txt[0]) + '</p>' +
    '<div class="petphone-jornal-grid">' + petPhoneJornalFotos.map(function(f,i){
      return '<button type="button" data-phone="jornal-foto" data-foto="' + i + '" aria-label="' + escHtml(txt[3] + ': ' + jornalLegenda(f)) + '">' +
        '<canvas data-jornal-mini="' + i + '" width="240" height="150" aria-hidden="true"></canvas><span>' + escHtml(jornalLegenda(f)) + '</span></button>';
    }).join('') + '</div></section>';
}
//←petPhoneJornalRender
function petPhoneJornalRender(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'jornal') return;
  if(petPhoneJornalIndice >= 0 && petPhoneJornalUrl){
    var img = $('petPhoneJornalImg'), dl = $('petPhoneJornalBaixar');
    if(img) img.src = petPhoneJornalUrl;
    if(dl){
      var dia = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0,10);
      dl.href = petPhoneJornalUrl;
      dl.download = 'idol-news-' + dia + '-' + (petPhoneJornalIndice + 1) + '.png';
    }
    return;
  }
  var corpo = $('petPhoneCorpo'); if(!corpo || !corpo.querySelectorAll || typeof jornalFotoDesenhar !== 'function') return;
  corpo.querySelectorAll('canvas[data-jornal-mini]').forEach(function(cv){
    var i = Number(cv.dataset.jornalMini), foto = petPhoneJornalFotos[i];
    if(foto) jornalFotoDesenhar(cv, foto, false);
  });
}
//←petPhoneJornalAbrir
function petPhoneJornalAbrir(i){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'jornal' ||
    !Number.isInteger(i) || i < 0 || i >= petPhoneJornalFotos.length || typeof jornalFotoDesenhar !== 'function') return false;
  var cv = document.createElement('canvas');cv.width = 1440;cv.height = 900;
  var url = '';
  try{ jornalFotoDesenhar(cv, petPhoneJornalFotos[i], true); url = cv.toDataURL('image/png'); }catch(e){return false;}
  if(typeof url !== 'string' || url.length > 10*1024*1024 || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(url)) return false;
  petPhoneJornalIndice = i;petPhoneJornalUrl = url;petPhoneRender();return true;
}
//←petPhoneJornalVoltar
function petPhoneJornalVoltar(){
  if(petPhoneJornalIndice < 0) return false;
  petPhoneJornalLimpar();petPhoneRender();return true;
}
//←petPhoneJornalAtualizar
function petPhoneJornalAtualizar(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'jornal') return false;
  if(typeof jornalFotosMontarDoDia!=='function' && typeof jornalCarregar==='function'){
    var dono=petPhoneFotoChave();
    jornalCarregar().then(function(){
      if(dono===petPhoneFotoChave())petPhoneJornalAtualizar();
    }).catch(function(){});
    return true;
  }
  petPhoneRender();
  // Reaproveita a vitrine de leitura do Hub: nunca cria uma RPC nem faz polling.
  if(!petPhoneJornalFotos.length && typeof hubIdolsCarregar === 'function' &&
    (typeof hubIdolsEm !== 'number' || Date.now() - hubIdolsEm > 15000)) hubIdolsCarregar();
  return true;
}
//←petPhoneFotosHtml
function petPhoneFotosHtml(){
  var txt = PET_PHONE_FOTOS_TEXTO[LANG] || PET_PHONE_FOTOS_TEXTO.pt;
  var tabs = [['camera','📸'],['momentos','💗'],['jornal','📰']];
  var nav = '<nav class="petphone-fotos-tabs" aria-label="' + escHtml(tr('Fotos')) + '">' + tabs.map(function(t, i){
    return '<button type="button" data-phone="fotos-aba" data-aba="' + t[0] + '" aria-pressed="' + (petPhoneFotosAba === t[0]) + '"><span aria-hidden="true">' + t[1] + '</span><b>' + escHtml(txt[i]) + '</b></button>';
  }).join('') + '</nav>';
  if(petPhoneFotosAba === 'camera'){
    // Na revisão, a Polaroid recebe o espaço que seria ocupado pelas três abas.
    return (petPhoneFotoUrl && petPhoneFotoDono === petPhoneFotoChave() ? '' : nav) + petPhoneFotoHtml();
  }
  if(petPhoneFotosAba === 'momentos') return (petPhoneMomentoSelecionado ? '' : nav) + petPhoneMomentosHtml();
  return (petPhoneJornalIndice >= 0 ? '' : nav) + petPhoneJornalHtml();
}
//←petPhoneFotosAbaAbrir
function petPhoneFotosAbaAbrir(k){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || ['camera','momentos','jornal'].indexOf(k) < 0) return false;
  if(k !== 'momentos') petPhoneMomentoSelecionado = '';
  if(k !== 'jornal') {petPhoneJornalLimpar();petPhoneJornalFotos = [];}
  petPhoneFotosAba = k;
  if(k === 'jornal') petPhoneJornalAtualizar();
  else petPhoneRender();
  var botao = document.querySelector('#petPhoneCorpo [data-phone="fotos-aba"][data-aba="' + k + '"]');
  if(botao) botao.focus();
  return true;
}
//←petPhoneFotoRender
function petPhoneFotoRender(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'camera') return;
  if(petPhoneFotoDono && petPhoneFotoDono !== petPhoneFotoChave()) petPhoneFotoLimpar();
  var img = $('petPhoneFotoImg'), baixar = $('petPhoneFotoBaixar');
  if(petPhoneFotoUrl && petPhoneFotoDono === petPhoneFotoChave()){
    if(img) img.src = petPhoneFotoUrl;
    if(baixar){
      baixar.href = petPhoneFotoUrl;
      var p = petAtivo(), nome = p && p.nome || 'pet';
      baixar.download = 'tsulipa-camarim-' + (String(nome).replace(/[^a-z0-9]/gi,'').toLowerCase() || 'pet') + '.png';
    }
  }else petPhonePapel(); // miniatura do mesmo Canvas do Camarim, sem nova renderização.
}
//←petPhoneFotoTirar
function petPhoneFotoTirar(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'camera' || petView !== 'room' || petGame || !contaJ || !petAtivo()) return false;
  // A câmera existente respeita pose, expressão, molduras e bloqueios da lojinha.
  // A captura é feita somente no toque; nunca em animação nem em segundo plano.
  var chave = petPhoneFotoChave(), url = null;
  try{ url = petMakePhoto(); }catch(e){}
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || chave !== petPhoneFotoChave()) return false;
  if(typeof url !== 'string' || url.length > 10*1024*1024 || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(url)){
    petPhoneFotoErro = tr('Não foi possível tirar a selfie. Tente novamente.');
    petPhoneRender();return false;
  }
  petPhoneFotoUrl = url;petPhoneFotoDono = chave;petPhoneFotoErro = '';
  petPhoneRender();return true;
}
//←petPhoneFotoRepetir
function petPhoneFotoRepetir(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'camera' || !petPhoneFotoUrl) return false;
  petPhoneFotoLimpar();
  petPhoneRender();return true;
}
//←petPhoneFotoGuardar
function petPhoneFotoGuardar(){
  if(!petPhoneOpen || petPhoneTela !== 'fotos' || petPhoneFotosAba !== 'camera' || !petPhoneFotoUrl || petPhoneFotoDono !== petPhoneFotoChave()) return false;
  if(!petPhoneMomentoGuardar('pet',petPhoneFotoUrl)) return false;
  petPhoneFotosAba = 'momentos'; petPhoneRender();return true;
}
//←petPhoneChatContatos
function petPhoneChatContatos(){
  var contatos = [
    {id:'idol:tsu',nome:'Tsu',tipo:'idol',avatar:'🎤',papel:tr('Idol · Tsu'),cor:'#9b30d9'},
    {id:'idol:lirika',nome:'Lirika',tipo:'idol',avatar:'🐨',papel:tr('Idol · Lirika'),cor:'#22a76d'},
    {id:'idol:pati',nome:'Pati',tipo:'idol',avatar:'👑',papel:tr('Idol · Pati'),cor:'#4169e1'}
  ];
  // Fonte única: fãs NPCs já reconhecidos e filtrados pelo Happy⭐Cafe!.
  // Não usar os jogadores reais exibidos como figurantes no Handshake.
  var memorias = typeof cfVisitasMemorias === 'function' ? cfVisitasMemorias() : [];
  if(!Array.isArray(memorias)) return contatos;
  var vistos = Object.create(null);
  memorias.slice(0,8).forEach(function(m){
    if(!m || typeof HS_NOMES === 'undefined' || (HS_NOMES.indexOf(m.nome) < 0 && !(typeof HS_NOMES_ANTIGOS !== 'undefined' && HS_NOMES_ANTIGOS.indexOf(m.nome) >= 0)) || vistos[m.nome] ||
      typeof HS_PRESENTES === 'undefined' || !Number.isInteger(m.pres) || !HS_PRESENTES[m.pres]) return;
    vistos[m.nome] = true;
    var cor = m.c && typeof m.c.hair === 'string' && /^#[0-9a-fA-F]{6}$/.test(m.c.hair) ? m.c.hair : '#b778d1';
    contatos.push({id:'fan:'+m.nome,nome:m.nome,tipo:'fan',avatar:'💗',papel:tr('Fã conhecido · Handshake'),
      cor:cor,jeito:['animado','timido','fofo'].indexOf(m.jeito)>=0 ? m.jeito : 'fofo',
      visual:m.c && typeof m.c === 'object' && !Array.isArray(m.c) ? m.c : {},
      encontro:typeof m.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.dia) ? m.dia : '',
      presente:HS_PRESENTES[m.pres],cafe:typeof hsCafePendente !== 'undefined' && hsCafePendente &&
        typeof hsMemChave === 'function' && hsCafePendente.conta === hsMemChave() &&
        hsCafePendente.nome === m.nome && hsCafePendente.pres === m.pres});
  });
  return contatos;
}
//←petPhoneChatAvatarHtml
// Retratos reais dos fãs a partir do avatar já lembrado no Handshake.
// O renderer do Perfil é reutilizado em modo rosto, uma vez por tela e sem rAF.
function petPhoneChatAvatarHtml(c){
  return '<span class="petphone-chat-avatar" style="--chat-cor:'+c.cor+'"><canvas width="96" height="96" data-phone-portrait="'+
    escHtml(c.id)+'" aria-hidden="true">'+c.avatar+'</canvas></span>';
}
//←petPhoneChatRetratos
function petPhoneChatRetratos(corpo){
  if(!corpo || !corpo.querySelectorAll) return;
  var contatos = petPhoneChatContatos();
  corpo.querySelectorAll('canvas[data-phone-portrait]').forEach(function(cv){
    var contato = contatos.find(function(c){return c.id === cv.dataset.phonePortrait;});
    var x = cv.getContext && cv.getContext('2d');
    if(!contato || !x) return;
    x.clearRect(0,0,cv.width,cv.height);
    x.save();
    try{
      if(contato.tipo === 'fan' && typeof perfDesenharIdol === 'function'){
        perfDesenharIdol(x,cv.width,cv.height,{c:contato.visual,expr:contato.jeito==='timido'?0:3,fundo:''},false,true,0);
      }else{
        x.font='52px sans-serif';x.textAlign='center';x.textBaseline='middle';
        x.fillText(contato.avatar,cv.width/2,cv.height/2+3);
      }
    }catch(e){
      x.clearRect(0,0,cv.width,cv.height);
      x.font='46px sans-serif';x.textAlign='center';x.textBaseline='middle';
      x.fillText(contato.avatar,cv.width/2,cv.height/2);
    }finally{x.restore();}
  });
}
//←petPhoneChatVariante
// Variação previsível ao longo dos dias: não sorteia a cada render nem salva estado.
function petPhoneChatVariante(c){
  var s = new Date().getDate(), chave = c.id;
  for(var i=0;i<chave.length;i++) s = (s*31 + chave.charCodeAt(i)) % 997;
  return s%3;
}
//←petPhoneChatMensagens
function petPhoneChatMensagens(c){
  if(c.tipo === 'fan'){
    var presente = c.presente, favorito = String(presente[0])+' '+tr(String(presente[1]));
    var v=petPhoneChatVariante(c);
    var abertura={
      timido:['Oi… lembra de mim? Fiquei feliz de te encontrar no Handshake. 💗','É-é você! O nosso encontro foi muito especial… 💗','Oi… fiquei pensando no nosso aperto de mão. 🌷'],
      animado:['OII!! Que bom te ver de novo! ⭐','AAAA! Olha quem apareceu no meu Chat!! 🎉','Você voltou! Que dia perfeito para um reencontro!! 💖'],
      fofo:['Oii! Adorei nosso encontro! 💕','Yay! Nosso reencontro merece estrelinhas! ✨','Oiee! Que alegria ver seu nome aqui! 🎀']
    };
    var oi=tr(abertura[c.jeito][v]);   // V3.1: chat do TsuPhone traduzido (PET_DICT11)
    var jeito = typeof HS_JEITOS !== 'undefined' && HS_JEITOS[c.jeito];
    var recordacao = (jeito && typeof jeito.fav === 'string' ? tr(jeito.fav) : tr('Meu favorito é {p}!')).replace('{p}',favorito);
    var falas=[oi,recordacao];
    if(c.encontro){
      var dia=c.encontro.slice(8,10)+'/'+c.encontro.slice(5,7);
      var locDia={en:'en-US',es:'es',th:'th-TH',ja:'ja-JP',id:'id-ID'}[typeof LANG==='string'?LANG:''];   // V3.1: data no formato do idioma (3 Nov, 11月3日…)
      if(locDia){try{dia=new Date(c.encontro+'T12:00:00').toLocaleDateString(locDia,{day:'numeric',month:'short'});}catch(e){}}
      falas.push(tr(['Lembra de {d}? Guardei aquele encontro com carinho. 💌',
        'Ainda lembro do nosso encontro de {d}! ⭐',
        'O dia {d} ficou no meu coração. 💖'][v]).replace('{d}',dia));
    }
    if(c.cafe) falas.push(tr(['Adorei o carinho no Happy⭐Cafe! Quero te ver de novo no Handshake. ☕',
      'Foi tão bom ser atendido por você no Happy⭐Cafe! 🍰',
      'Valeu por lembrar de mim no Happy⭐Cafe! Até o próximo Handshake! 💗'][v]));
    return falas;
  }
  var p=petAtivo(), nomePet = p && p.nome || tr('seu Pet');
  var hora=new Date().getHours(), saudacao=tr(hora<12?'Bom dia':hora<18?'Boa tarde':'Boa noite');
  var v=petPhoneChatVariante(c), preocupado=p && Number.isFinite(p.humor) && p.humor<40;
  var bairro = typeof window !== 'undefined' && window.TW_BAIRRO ? window.TW_BAIRRO.falas(c.id) : [];   // bagunça, bico e guia (tw-bairro.js)
  if(c.id === 'idol:tsu') return [tr('{s}, {n}! ⭐').replace('{s}',saudacao).replace('{n}',contaJ && contaJ.nick || tr('Idol')),
    tr(preocupado ? '{p} parece precisar de carinho. Que tal uma pausa no camarim? 🐾' :
      ['O camarim está uma graça! Já deu carinho para {p} hoje?',
       '{p} está por perto? Hora de descansar um pouquinho antes do show! 🐾',
       'Um show fica melhor depois de brincar com {p}! ✨'][v]).replace('{p}',nomePet)].concat(bairro);
  if(c.id === 'idol:lirika') return [tr('{s}, Idol. 🌷').replace('{s}',saudacao),
    tr(['As lembranças dos fãs no Happy⭐Cafe! e no Handshake deixam os encontros especiais.',
     'Guardar as lembranças dos fãs também é cuidar da nossa história. 🌷',
     'Os reencontros no Café e no Handshake merecem carinho, mesmo nos dias calmos. 💌'][v])].concat(bairro);
  return [tr('{s}! 🎀').replace('{s}',saudacao), tr(['Já passou no espelho do camarim? Quero ver seu próximo look de show! ✨',
    'Se você mudou o visual hoje, me conta depois! O espelho te espera. 💄',
    'Um laço, uma cor nova… que tal escolher um look para o próximo show? 👑'][v])].concat(bairro);
}
//←petPhoneChatReacao
function petPhoneChatReacao(c,opcao){
  var v=petPhoneChatVariante(c);
  if(c.tipo === 'fan'){
    var reacoes={
      timido:[['O-obrigada… vou guardar essa lembrança. 💗','Você lembrou de mim… 🥹','É-é tão bom saber disso… 🌷'],['Sério? Fico tão feliz… até logo! 🌷','A-até a próxima… vou esperar! 💗','Vou torcer baixinho por você… ✨']],
      animado:[['ISSOOO! Melhor encontro!! ⭐','AEEE! Vou contar pra todo mundo!! 🎉','Que demais! Meu coração tá pulando!! 💖'],['AEEE! Vou torcer muito por você!! 💖','Até a próxima! Não esquece de mim!! ⭐','SHOW! Já estou contando os dias!! 🎤']],
      fofo:[['Que fofura! Meu coração brilhou! 💕','Ownn! Você é um amor! 🎀','Nossas lembranças têm glitter! ✨'],['Combinado! Vou estar torcendo por você! 🎀','Até logo, estrelinha! 💌','Nos vemos no próximo encontro! 💖']]
    };
    return tr(reacoes[c.jeito][opcao][v]);
  }
  if(c.id === 'idol:tsu') return tr((opcao === 0 ? ['Isso! Um carinho no Pet e bora brilhar! ⭐','O Pet também faz parte do nosso time! 🐾','Cuidar do Pet é coisa de Idol estrela! ✨'] :
    ['Te espero no próximo show! ✨','Até logo! Vamos brilhar no palco! 🎤','O próximo show vai ser incrível! ⭐'])[v]);
  if(c.id === 'idol:lirika') return tr((opcao === 0 ? ['Que bom. As pequenas coisas importam. 🌷','Que lindo. Guarde esse sentimento. 💌','Fico feliz de ouvir isso. 🌷'] :
    ['Até mais. Cuide das suas lembranças. 💖','Boa sorte no próximo encontro. 🌟','Até o próximo dia tranquilo. 🌸'])[v]);
  return tr((opcao === 0 ? ['Aaa, quero ver esse visual! 🎀','Agora sim! Arrasa no espelho! 💄','É isso! Mostra seu brilho! 👑'] :
    ['Boa! Vai ficar lindo no palco! ⭐','Até o próximo show! 🎀','Te espero na próxima apresentação! 💕'])[v]);
}
//←petPhoneChatSincronizar
function petPhoneChatSincronizar(){
  var chave = petPhoneContaChave();
  if(chave !== petPhoneChatSessao){
    petPhoneChatSessao = chave;
    petPhoneChatConversa = '';
    petPhoneChatRespostas = Object.create(null);
  }
}
//←petPhoneChatHtml
function petPhoneChatHtml(){
  petPhoneChatSincronizar();
  var contatos = petPhoneChatContatos();
  var contato = contatos.find(function(c){return c.id === petPhoneChatConversa;});
  var aviso = '<p class="petphone-chat-aviso">✦ '+escHtml(tr('Conversas fictícias do jogo · ninguém recebe mensagens'))+'</p>';
  if(!contato){
    petPhoneChatConversa = '';
    var lista = contatos.map(function(c){
      return '<button type="button" class="petphone-chat-contato" data-phone="chat-abrir" data-conversa="'+escHtml(c.id)+'">'+
        petPhoneChatAvatarHtml(c)+(typeof window !== 'undefined' && window.TW_BAIRRO && window.TW_BAIRRO.novaDe(c.id) ? '<i class="petphone-badge" aria-label="'+escHtml(tr('Nova'))+'">1</i>' : '')+'<span class="petphone-chat-contato-texto"><b>'+escHtml(c.nome)+
        '</b><small>'+escHtml(c.papel)+'</small></span><span aria-hidden="true">›</span></button>';
    }).join('');
    var temFas = contatos.some(function(c){return c.tipo === 'fan';});
    return aviso+'<div class="petphone-chat-lista">'+lista+'</div>'+
      (!temFas ? '<p class="petphone-chat-dica">💌 '+escHtml(tr('Conheça fãs no Handshake⭐Event! para guardar novas lembranças aqui.'))+'</p>' : '');
  }
  var mensagens = petPhoneChatMensagens(contato);
  var resposta = petPhoneChatRespostas[contato.id];
  var opcoes = contato.tipo === 'fan' ? ['Vou guardar nossa lembrança! 💖','Até o próximo encontro! ⭐'] :
    ['Vou cuidar de tudo! 💕','Até o próximo show! ✨'];
  opcoes = opcoes.map(function(t){return tr(t);});
  return '<div class="petphone-chat-pessoa">'+petPhoneChatAvatarHtml(contato)+
    '<div><b>'+escHtml(contato.nome)+'</b><small>'+escHtml(contato.papel)+'</small></div></div>'+aviso+
    '<div class="petphone-chat-falas">'+mensagens.map(function(msg){
      return '<p class="petphone-chat-msg petphone-chat-npc">'+escHtml(msg)+'</p>';
    }).join('')+(resposta ? '<p class="petphone-chat-msg petphone-chat-eu">'+escHtml(opcoes[resposta.opcao])+'</p>'+
      '<p class="petphone-chat-msg petphone-chat-npc">'+escHtml(resposta.reacao)+'</p>' : '')+'</div>'+
    (!resposta ? '<div class="petphone-chat-opcoes"><span>'+escHtml(tr('Escolha uma resposta:'))+'</span>'+opcoes.map(function(op,i){
      return '<button type="button" data-phone="chat-responder" data-resposta="'+i+'">'+escHtml(op)+'</button>';
    }).join('')+'</div>' : '<p class="petphone-chat-fim">✦ '+escHtml(tr('Conversa por hoje concluída.'))+'</p>');
}
//←petPhoneChatAbrir
function petPhoneChatAbrir(id){
  if(!petPhoneOpen || petPhoneTela !== 'chat') return false;
  petPhoneChatSincronizar();
  if(!petPhoneChatContatos().some(function(c){return c.id === id;})) return false;
  petPhoneChatConversa = id;if(typeof window !== 'undefined' && window.TW_BAIRRO)window.TW_BAIRRO.lida(id);petPhoneRender();petPhoneSom('toque');
  var corpo = $('petPhoneCorpo');if(corpo)corpo.scrollTop = 0;
  return true;
}
//←petPhoneChatResponder
function petPhoneChatResponder(opcao){
  if(!petPhoneOpen || petPhoneTela !== 'chat' || (opcao !== 0 && opcao !== 1)) return false;
  petPhoneChatSincronizar();
  var contato = petPhoneChatContatos().find(function(c){return c.id === petPhoneChatConversa;});
  if(!contato || petPhoneChatRespostas[contato.id]) return false;
  petPhoneChatRespostas[contato.id] = {opcao:opcao,reacao:petPhoneChatReacao(contato,opcao)};
  petPhoneRender();petPhoneSom('toque');
  var corpo = $('petPhoneCorpo');if(corpo)corpo.scrollTop = corpo.scrollHeight || 0;
  return true;
}
//←petPhoneRender
function petPhoneRender(){
  if(!petPhoneOpen) return;
  var corpo = $('petPhoneCorpo'); if(!corpo) return;
  var ativo=typeof document!=='undefined'&&document.activeElement;
  var voltaFoco=ativo&&corpo.contains&&corpo.contains(ativo)&&ativo.getAttribute('data-phone')==='voltar';
  var nomes = PET_PHONE_APPS[LANG] || PET_PHONE_APPS.pt;
  if(petPhoneTela === 'home'){
    corpo.innerHTML = '<div class="petphone-capa"><canvas id="petPhoneCapa" width="520" height="280" aria-hidden="true"></canvas>' +
      '<strong>✦ ' + escHtml(tr('Meu Idol')) + ' · ' + escHtml(contaJ && contaJ.nick || '') + '</strong><span>🐾 ' + escHtml(petAtivo() && petAtivo().nome || '') + '</span></div>' +
      '<div class="petphone-apps">' + [['agenda',nomes[0]],['chat',nomes[1]],['fotos',nomes[2]],['cartas',nomes[3]]].concat(typeof window !== 'undefined' && window.TW_HUMOR ? [['humor', window.TW_HUMOR.t('app')]] : []).map(function(a){
        var novas = a[0] === 'cartas' ? petCartasNovas() : a[0] === 'humor' ? window.TW_HUMOR.mensagensNovas() : a[0] === 'chat' && window.TW_BAIRRO ? window.TW_BAIRRO.novas() : 0;
        return '<button type="button" data-phone="' + a[0] + '"><canvas data-phone-icon="' + a[0] + '" width="128" height="128" aria-hidden="true"></canvas><b>' + escHtml(a[1]) + '</b>' +
          (novas ? '<i class="petphone-badge" aria-label="' + escHtml(tr('{n} cartas novas').split('{n}').join(novas)) + '">' + novas + '</i>' : '') + '</button>';
      }).join('') + '</div>';
    petPhoneCapaDesenhar();
    petPhoneIcones(corpo);
    return;
  }
  if(petPhoneTela === 'humor' && typeof window !== 'undefined' && window.TW_HUMOR){   // app Humor (tw-humor.js): barrinhas, desejo, série, recados do trio e a foto VIP
    corpo.innerHTML = '<header class="petphone-pagetopo"><button type="button" data-phone="voltar" aria-label="Voltar">‹</button><h2>' + escHtml(window.TW_HUMOR.t('app')) + '</h2></header>' + window.TW_HUMOR.appHtml();
    window.TW_HUMOR.mensagensLidas();
    return;
  }
  var idx = {agenda:0,chat:1,fotos:2,cartas:3}[petPhoneTela];
  var titulo = ['📅 ','💬 ','📸 ','💌 '][idx] + nomes[idx];
  var conteudo = '';
  if(petPhoneTela === 'agenda') conteudo = petPhoneAgendaHtml();
  else if(petPhoneTela === 'chat') conteudo = petPhoneChatHtml();
  else if(petPhoneTela === 'fotos') conteudo = petPhoneFotosHtml();
  else if(petPhoneTela === 'cartas') conteudo = petCartasHtml();
  corpo.innerHTML = '<header class="petphone-pagetopo"><button type="button" data-phone="voltar" aria-label="Voltar">‹</button><h2>' + titulo + '</h2></header>' + conteudo;
  if(voltaFoco&&corpo.querySelector){var voltar=corpo.querySelector('.petphone-pagetopo [data-phone="voltar"]');if(voltar)voltar.focus({preventScroll:true});}
  if(petPhoneTela === 'chat') petPhoneChatRetratos(corpo);
  if(petPhoneTela === 'cartas') petCartaFotoRender(corpo);
  if(petPhoneTela === 'fotos'){
    petPhoneFotoRender(); petPhoneMomentosRender(); petPhoneJornalRender();
  }
}
//←petPhoneSom
function petPhoneSom(k){
  if(typeof beep !== 'function' || !PET_PHONE_SONS[k]) return;
  try{ PET_PHONE_SONS[k].forEach(function(n){ beep(n[0], n[1], n[2], n[3], n[4]); }); }catch(e){}
}
//←petPhoneAbrir
function petPhoneAbrir(tela){
  if(!petOpen || petView !== 'room' || petGame || !petAtivo() || !contaJ) return false;
  if(petPhoneFotoDono && petPhoneFotoDono !== petPhoneFotoChave()) petPhoneFotoLimpar();
  petPhoneMomentosConferir();
  petPhoneJornalLimpar();petPhoneJornalFotos = [];
  petPhoneFotosAba = 'camera';
  petPhoneAgendaDados = null; petPhoneAgendaDono = '';
  // O TsuPhone captura um único quadro com o olhar do Pet e pausa o Canvas.
  // Não altera petT nem cria outra animação enquanto o celular está aberto.
  petLifePhoneOlhar = true;
  try{ petDrawRoom(); } finally { petLifePhoneOlhar = false; }
  if(tela === 'perfil') tela = 'cartas';   // a antiga tela Perfil virou Cartas (o Perfil abre por lá)
  petPhoneTela = ['agenda','chat','fotos','cartas'].concat(typeof window !== 'undefined' && window.TW_HUMOR ? ['humor'] : []).indexOf(tela) >= 0 ? tela : 'home';
  $('petPhone').hidden = false; petPhoneOpen = true;
  $('petPhoneHora').textContent = new Date().toLocaleTimeString(LANG === 'pt' ? 'pt-BR' : undefined,{hour:'2-digit',minute:'2-digit'});
  petPhoneMarca();
  $('petPhone').style.setProperty('--petphone-oshi',({tsu:'#9b30d9',lirika:'#22c55e',pati:'#4169e1'})[OSHI]||'#ff6fb5');
  petAnimParar(); petPhoneRender();
  if(petPhoneTela === 'agenda') petPhoneAgendaCarregar();
  petPhoneSom('abrir');
  $('petPhoneX').focus();
  return true;
}
//←petPhoneFechar
function petPhoneFechar(retomar){
  if(!petPhoneOpen) return false;
  petPhoneOpen = false; petPhoneTela = 'home'; petPhoneFotosAba = 'camera'; petPhoneMomentoSelecionado = ''; petPhoneAgendaReq++;
  petPhoneAgendaDados = null; petPhoneAgendaDono = '';
  petPhoneFotoLimpar();
  petPhoneJornalLimpar();petPhoneJornalFotos = [];
  $('petPhone').hidden = true;
  petPhoneSom('fechar');
  if(retomar !== false){ petAnimLigar(); var botao = document.querySelector('#petLifeNav [data-life="celular"]'); if(botao) botao.focus(); }
  return true;
}
//←petPhoneVoltar
function petPhoneVoltar(){
  if(!petPhoneOpen) return false;
  if(petPhoneTela !== 'home') petPhoneSom('voltar');
  if(petPhoneTela === 'fotos' && petPhoneFotosAba === 'momentos' && petPhoneMomentoSelecionado) return petPhoneMomentoVoltar();
  if(petPhoneTela === 'fotos' && petPhoneJornalIndice >= 0) return petPhoneJornalVoltar();
  if(petPhoneTela === 'cartas' && petPhoneCartaAberta){
    petPhoneCartaAberta = '';petPhoneRender();return true;
  }
  if(petPhoneTela === 'chat' && petPhoneChatConversa){
    petPhoneChatConversa = '';petPhoneRender();return true;
  }
  if(petPhoneTela === 'home') return petPhoneFechar();
  petPhoneJornalLimpar();petPhoneJornalFotos = [];
  petPhoneTela = 'home'; petPhoneAgendaReq++; petPhoneRender(); return true;
}
//←petPhoneTelaAbrir
function petPhoneTelaAbrir(k){
  if(k === 'perfil') k = 'cartas';
  if(!petPhoneOpen || ['agenda','chat','fotos','cartas'].concat(typeof window !== 'undefined' && window.TW_HUMOR ? ['humor'] : []).indexOf(k) < 0) return false;
  if(k === 'chat') petPhoneChatConversa = '';
  if(k === 'cartas') petPhoneCartaAberta = '';
  if(k === 'fotos'){petPhoneFotosAba = 'camera';petPhoneMomentoSelecionado = '';}
  petPhoneTela = k; petPhoneRender(); petPhoneSom('app');
  if(k === 'agenda') petPhoneAgendaCarregar();
  return true;
}
//←petPhoneAgendaCarregar
function petPhoneAgendaCarregar(){
  if(!petPhoneOpen || petPhoneTela !== 'agenda') return;
  var req = ++petPhoneAgendaReq, dono = petPhoneContaChave(), cache = petPhoneAgendaCache;
  // V3.1: abrir e fechar a Agenda várias vezes não repete a consulta ao Supabase (30 s por conta).
  if(cache && cache.dono === dono && Date.now() - cache.em < 30000){ petPhoneAgendaDados = cache.d; petPhoneAgendaDono = dono; petPhoneRender(); return; }
  petPhoneAgendaDados = null; petPhoneAgendaDono = dono; petPhoneRender();
  contaRpc('missoes').then(function(d){
    if(req !== petPhoneAgendaReq || !petPhoneOpen || petPhoneTela !== 'agenda' || dono !== petPhoneContaChave()) return;
    if(Array.isArray(d)) petPhoneAgendaCache = {dono:dono, em:Date.now(), d:d};
    petPhoneAgendaDados = Array.isArray(d) ? d : false; petPhoneAgendaDono = dono; petPhoneRender();
  }).catch(function(){
    if(req === petPhoneAgendaReq && petPhoneOpen && petPhoneTela === 'agenda' && dono === petPhoneContaChave()){
      petPhoneAgendaDados = false; petPhoneRender();
    }
  });
}
//←petPhoneExterno
function petPhoneExterno(k){
  if(!petPhoneOpen || (k !== 'album' && k !== 'perfil')) return false;
  petPhoneVoltarTela = petPhoneTela;
  petPhoneFechar(false);
  if(!petLifeAbrir(k === 'album' ? 'album' : 'trofeus')){
    petPhoneVoltarTela = ''; petPhoneAbrir(); return false;
  }
  return true;
}
//←petLifeUI
function petLifeUI(){
  var nomes = PET_LIFE_TEXTOS[LANG] || PET_LIFE_TEXTOS.pt;
  ['espelho','celular','estante','trofeus','album'].forEach(function(k,i){
    var b = document.querySelector('#petRoom [data-life="' + k + '"]');
    if(!b) return;
    b.querySelector('span').textContent = nomes[i];
    var novas = k === 'celular' ? petCartasNovas() : 0;
    b.setAttribute('aria-label', nomes[i] + (novas ? ' · ' + tr('{n} cartas novas').split('{n}').join(novas) : ''));
    if(novas) b.setAttribute('data-novo', String(novas)); else b.removeAttribute('data-novo');
  });
  var estante = $('petLifeEstante');
  if(estante) estante.setAttribute('aria-label', tr('Estante de troféus'));
  if(petView !== 'room'){
    var painel = $('petLifeEstante'), botao = document.querySelector('#petLifeNav [data-life="estante"]');
    if(painel) painel.hidden = true;
    if(botao) botao.setAttribute('aria-expanded','false');
  }
}
//←petLifeAbrir
// Só navega para telas existentes. Nada é comprado, creditado ou salvo aqui.
function petLifeAbrir(k){
  if(!petOpen || !petAtivo() || petView !== 'room' || petGame) return false;
  var painel = $('petLifeEstante'), botao = document.querySelector('#petLifeNav [data-life="estante"]');
  if(k === 'estante'){
    painel.hidden = !painel.hidden;
    if(botao) botao.setAttribute('aria-expanded', String(!painel.hidden));
    return true;
  }
  if(['espelho','celular','trofeus','album'].indexOf(k) < 0) return false;
  if(!contaJ){ contaEntrar(); return true; } // mesmas proteções do Provador, Perfil e Álbum
  if(painel) painel.hidden = true;
  if(botao) botao.setAttribute('aria-expanded','false');
  if(k === 'celular') return petPhoneAbrir(); // não sai do quarto nem passa pelo Hub
  petLifeVeioHub = petVeioHub;
  petLifeHubAntes = !hubOv.hidden;
  petClose(); // conserva o encerramento normal do Backstage e o retorno ao Hub
  if(hubOv.hidden) hubMostrar();
  petLifeOrigem = k;
  petLifeVoltaUI();
  if(k === 'espelho') shopAbrir();
  else if(k === 'trofeus') perfAbrir();
  else if(k === 'album'){
    $('albumTit').textContent = '📖 ' + tr('Álbum de cards');
    albumAbrir();
  }
  return true;
}
//←petLifeTap
function petLifeTap(lx, ly){
  if(!petOpen || petView !== 'room' || petGame) return false;
  var lembranca = petVidaLembrancaToque(lx, ly);
  if(lembranca && petVidaLembrancaAbrir(lembranca)) return true;
  var k = petLifeHit(lx, ly);
  return k ? petLifeAbrir(k) : false;
}
//←petIdleJeito
// Personalidade visual: só usa o tempo de desenho, sem timers ou dados novos no save.
function petIdleJeito(k, cfg, t, parado){
  if(!parado) return { x:0, y:0, brilho:false };
  if(k === 'meu'){
    // O visual já escolhido define o jeito: olhos sonolentos, felizes ou curiosos.
    k = cfg && cfg.olhos === 'sono' ? 'lirika' :
        cfg && cfg.olhos === 'feliz' ? 'tsu' : 'pati';
  }
  if(k === 'tsu') return { x:Math.sin(t * .042) * 2.2,
    y:-Math.pow(Math.max(0, Math.sin(t * .095)), 6) * 5.5, brilho:false };
  if(k === 'lirika') return { x:Math.sin(t * .012) * .7,
    y:Math.sin(t * .027) * 1.2, brilho:false };
  // Pucchi observa o quarto e dá passinhos pequenos, com curiosidade discreta.
  return { x:Math.sin(t * .017) * 5,
    y:-Math.pow(Math.max(0, Math.sin(t * .053)), 8) * 2.5,
    brilho:Math.sin(t * .033) > .985 };
}
//←petEstrelaBrinquedo
// A estrelinha do minijogo Brincar também aparece às vezes no camarim.
// Tudo é visual e determinístico: nenhum contador, timer, recompensa ou save.
function petEstrelaBrinquedo(x, px, py, ang, esc){
  x.save(); x.translate(px, py); x.rotate(ang); x.scale(esc, esc);
  x.fillStyle = '#ffe14d'; x.strokeStyle = '#f59e0b'; x.lineWidth = 1;
  x.beginPath();
  for(var q = 0; q < 10; q++){
    var rr = q % 2 ? 4 : 9, an = q * Math.PI / 5 - Math.PI / 2;
    x[q ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr);
  }
  x.closePath(); x.fill(); x.stroke(); x.restore();
}
//←petPasseioBrinquedo
// Passinho curto até a estrelinha e volta ao mesmo lugar, no tempo do loop existente.
// Nunca altera PET_X, o save, o hitbox ou o estado das ações do jogador.
function petPasseioBrinquedo(k, cfg, t, livre){
  var fase = t % 620;
  if(!livre || fase < 230 || fase > 410) return {x:0,y:0};
  k = petRecepcaoJeito(k, cfg);
  var u = (fase - 230) / 180;
  var aproxima = Math.pow(Math.sin(Math.PI * u), 2);
  var distancia = k === 'tsu' ? 20 : k === 'lirika' ? 8 : 24;
  var passo = k === 'lirika' ? .038 : k === 'tsu' ? .115 : .077;
  return {x:-distancia * aproxima,
    y:-Math.abs(Math.sin(fase * passo)) * (k === 'tsu' ? 2.5 : k === 'pati' ? 1.8 : .7) * aproxima};
}
//←petBrinquedoEspontaneo
function petBrinquedoEspontaneo(x, k, cfg, t, ativo){
  var fase = t % 620;
  if(!ativo || fase < 240 || fase > 390) return false;
  var u = (fase - 240) / 150, fade = Math.min(1, u * 8, (1 - u) * 8);
  var jeito = k === 'meu' ? (cfg && cfg.olhos === 'sono' ? 'lirika' :
    cfg && cfg.olhos === 'feliz' ? 'tsu' : 'pati') : k;
  var px = 184 + (jeito === 'pati' ? 28 * u : jeito === 'tsu' ? 37 * u : 8 * u);
  var py = PET_FLOOR - 13 - (jeito === 'tsu' ? Math.abs(Math.sin(fase * .12)) * 12 :
    jeito === 'pati' ? Math.abs(Math.sin(fase * .07)) * 5 : 0);
  x.save(); x.globalAlpha = fade;
  petEstrelaBrinquedo(x, px, py, fase * (jeito === 'lirika' ? .012 : .055), .85);
  if(jeito === 'pati' && u > .55){ x.font = '13px sans-serif'; x.fillStyle = '#fff2a2';
    x.fillText('✧', px + 14, py - 12); }
  x.restore();
  return true;
}
//←petDecorFavorito
// O Pet admira o pôster gratuito quando ele está realmente exposto no mural.
// Reação somente visual: respeita a decoração guardada e a pausa das animações.
// Cada espécie presta atenção primeiro à decoração que combina com seu jeito.
// Usa apenas objetos já expostos e imagens prontas; o pôster gratuito é o fallback.
function petDecorFavorito(k, cfg, decor, imgs){
  if(k === 'meu') k = cfg && cfg.olhos === 'sono' ? 'lirika' :
    cfg && cfg.olhos === 'feliz' ? 'tsu' : 'pati';
  var preferencias = k === 'tsu' ? ['brs48','zipper'] :
    k === 'lirika' ? ['campo','banner','zipper'] :
    ['nebyura','doces','zipper'];
  for(var i = 0; i < preferencias.length; i++){
    var chave = preferencias[i], img = imgs[chave];
    if(decor && decor[chave] && img && img.complete && img.naturalWidth){
      for(var j = 0; j < PET_DECOR.length; j++) if(PET_DECOR[j][0] === chave)
        return { item:PET_DECOR[j], jeito:k };
    }
  }
  return null;
}
//←petDecorReacao
function petDecorReacao(x, k, cfg, t, ativo){
  var fase = t % 860;
  if(!ativo || fase < 350 || fase > 490) return false;
  var alvo = petDecorFavorito(k, cfg, petData && petData.decor, petDecorImgs);
  if(!alvo) return false;
  var u = (fase - 350) / 140, alfa = Math.min(1, u * 8, (1 - u) * 8);
  var it = alvo.item, jeito = alvo.jeito;
  var pos = petArrumoQuadro(it);
  var origemX = pos[0] + it[5] - 2, origemY = pos[1] + 2;
  var passo = jeito === 'tsu' ? Math.abs(Math.sin(u * 13)) * 5 :
    jeito === 'pati' ? Math.sin(u * 11) * 3 : 0;
  x.save(); x.globalAlpha = alfa; x.textAlign = 'center';
  x.fillStyle = jeito === 'lirika' ? '#b8f2ba' : jeito === 'pati' ? '#b7ddff' : '#ffe47c';
  x.font = jeito === 'tsu' ? '17px sans-serif' : '13px sans-serif';
  // Reflexo na moldura acompanha o quadro enquanto a faísca viaja até o Pet.
  x.save(); x.translate(origemX, origemY); x.scale(1 - .5*u, 1 - .5*u);
  x.beginPath(); x.moveTo(0,-5); x.lineTo(1.3,-1.3); x.lineTo(4.5,0);
  x.lineTo(1.3,1.3); x.lineTo(0,5); x.lineTo(-1.3,1.3); x.lineTo(-4.5,0); x.lineTo(-1.3,-1.3);
  x.closePath(); x.fill(); x.restore();
  x.fillText('✦', origemX + (PET_X - 18 - origemX) * u,
    origemY + (PET_FLOOR - 60 - origemY) * u - passo);
  if(jeito === 'pati' && petPreferenciaAtividade(k,cfg,'explorar')){ x.font = '11px sans-serif';
    x.fillText('✧', origemX + (PET_X - 30 - origemX) * u,
      origemY - 10 + (PET_FLOOR - 80 - origemY) * u);
    x.fillText('✦', PET_X + 25, PET_FLOOR - 70 - Math.sin(u * 9) * 4); }
  x.restore();
  return true;
}
//←petRotinaVisual
// Pequena rotina cíclica de descanso, observação e brincadeira.
// Não muda p.dorme, barras ou saves; somente a pose desenhada quando ocioso.
function petRotinaVisual(k, cfg, t, ativo){
  if(!ativo) return { modo:'', pulo:0 };
  if(k === 'meu') k = cfg && cfg.olhos === 'sono' ? 'lirika' :
    cfg && cfg.olhos === 'feliz' ? 'tsu' : 'pati';
  var fase = t % 900;
  var descanso = k === 'lirika' ? fase >= 130 && fase < 320 :
    k === 'pati' ? fase >= 590 && fase < 655 : fase >= 90 && fase < 155;
  var observa = k === 'pati' ? fase >= 160 && fase < 325 :
    k === 'lirika' ? fase >= 430 && fase < 515 : fase >= 275 && fase < 345;
  var brinca = k === 'tsu' ? fase >= 410 && fase < 535 :
    k === 'pati' ? fase >= 350 && fase < 435 : fase >= 665 && fase < 705;
  return { modo:descanso?'descanso':observa?'observa':brinca?'brinca':'',
    pulo:brinca ? Math.pow(Math.max(0,Math.sin(fase * (k === 'tsu' ? .1 : .055))),6) * (k === 'tsu' ? 4 : 2) : 0 };
}
//←petRecepcaoJeito
function petRecepcaoJeito(k, cfg){
  if(k !== 'meu') return k;
  return cfg && cfg.olhos === 'sono' ? 'lirika' :
    cfg && cfg.olhos === 'feliz' ? 'tsu' : 'pati';
}
//←petRecepcaoPulo
function petRecepcaoPulo(k, cfg, restante){
  if(restante <= 0) return 0;
  var t = (90 - restante) / 90, jeito = petRecepcaoJeito(k, cfg);
  return jeito === 'tsu' ? Math.pow(Math.max(0,Math.sin(t * Math.PI * 4)),2) * 6 :
    jeito === 'pati' ? Math.pow(Math.max(0,Math.sin(t * Math.PI * 2)),2) * 2 : 0;
}
//←petRecepcaoDesenhar
function petRecepcaoDesenhar(x, k, cfg, restante){
  if(restante <= 0) return;
  var jeito = petRecepcaoJeito(k, cfg), t = (90 - restante) / 90;
  x.save(); x.globalAlpha = Math.min(1, (1 - t) * 4);
  x.textAlign = 'center'; x.fillStyle = jeito === 'lirika' ? '#b8f2ba' :
    jeito === 'pati' ? '#b7ddff' : '#ff8ac9';
  x.font = jeito === 'tsu' ? '18px sans-serif' : '15px sans-serif';
  x.fillText(jeito === 'tsu' ? '♥' : '✦', PET_X + 21, PET_FLOOR - 69 - t * 18);
  if(jeito === 'pati'){ x.font = '11px sans-serif';
    x.fillText('✧', PET_X - 23, PET_FLOOR - 57 - t * 10); }
  x.restore();
}
//←petSurpresaAntes
// Pequena pausa de surpresa antes do brinquedo ou de admirar o mural.
// Apenas função do quadro atual: sem timers e sem alterar o estado do Pet.
function petSurpresaAntes(k, cfg, t, livre){
  if(!livre) return null;
  var faseToy = t % 620, faseDecor = t % 860;
  var toy = faseToy >= 206 && faseToy < 230;
  var decor = !toy && (faseToy < 230 || faseToy > 410) &&
    faseDecor >= 325 && faseDecor < 350 &&
    !!petDecorFavorito(k, cfg, petData && petData.decor, petDecorImgs);
  if(!toy && !decor) return null;
  var jeito = petRecepcaoJeito(k, cfg), u = toy ? (faseToy - 206) / 24 : (faseDecor - 325) / 25;
  return { ex:jeito === 'tsu' ? 'feliz' : jeito === 'lirika' ? 'sono' : null,
    sinal:jeito === 'tsu' ? '✦' : jeito === 'lirika' ? '✧' : '!',
    cor:jeito === 'tsu' ? '#f8b21c' : jeito === 'lirika' ? '#69b881' : '#5b8be5',
    alfa:Math.sin(u * Math.PI) };
}
//←petAmizadeVisual
// Cumprimento espontâneo entre Pet e Idol, só com estado visual do quadro.
// Nunca desloca a posição habitual, o hitbox, as necessidades ou o save.
function petAmizadeVisual(k, cfg, t, livre){
  if(!livre) return null;
  var fase = t % 960, faseToy = t % 620, faseDecor = t % 860;
  if(fase < 680 || fase >= 790 ||
    (faseToy >= 206 && faseToy <= 410) ||
    (faseDecor >= 325 && faseDecor <= 490)) return null;
  var u = (fase - 680) / 110, alfa = Math.sin(u * Math.PI);
  var jeito = petRecepcaoJeito(k, cfg);
  return {x:-(jeito === 'tsu' ? 9 : jeito === 'lirika' ? 3 : 7) * alfa,
    ex:jeito === 'tsu' ? 'amor' : 'feliz',
    sinal:jeito === 'tsu' ? '♥' : jeito === 'lirika' ? '♡' : '✧',
    cor:jeito === 'tsu' ? '#ff8ac9' : jeito === 'lirika' ? '#b8f2ba' : '#b7ddff',
    u:u, alfa:alfa};
}
//←petToqueIdolVisual
// Resposta ao toque no Idol, sincronizada ao emote já existente (sem timer novo).
function petToqueIdolVisual(k, cfg, t, ativo){
  if(!ativo || t < 0 || t >= 46) return null;
  var jeito = petRecepcaoJeito(k, cfg), u = t / 46;
  var alfa = Math.sin(u * Math.PI);
  return { ex:jeito === 'lirika' ? 'amor' : 'feliz',
    x:-(jeito === 'lirika' ? 2 : jeito === 'pati' ? 4 : 0) * alfa,
    sinal:jeito === 'tsu' ? '♥' : jeito === 'lirika' ? '♡' : '✧',
    cor:jeito === 'tsu' ? '#ff8ac9' : jeito === 'lirika' ? '#b8f2ba' : '#b7ddff',
    u:u, alfa:alfa };
}
//←petIdolAcompanhaBrinquedo
// O Idol acompanha por instantes a estrelinha já desenhada no quarto.
// Somente cálculo do quadro; a pose retorna ao eixo habitual sem estado salvo.
function petIdolAcompanhaBrinquedo(k, cfg, t, livre){
  var fase = t % 620, faseDecor = t % 860;
  if(!livre || fase < 265 || fase >= 360 ||
    (faseDecor >= 350 && faseDecor <= 490)) return null;
  var u = (fase - 265) / 95, alfa = Math.sin(u * Math.PI);
  var jeito = petRecepcaoJeito(k, cfg);
  return { inclina:(jeito === 'tsu' ? .03 : jeito === 'lirika' ? .012 : .022) * alfa,
    sinal:jeito === 'tsu' ? '✦' : jeito === 'lirika' ? '♡' : '✧',
    cor:jeito === 'tsu' ? '#ffdb81' : jeito === 'lirika' ? '#b8f2ba' : '#b7ddff',
    u:u, alfa:alfa };
}
//←petVidaLembrancaToque
function petVidaLembrancaToque(lx, ly){
  var y = PET_VIDA_PRATELEIRA.y;
  if(ly < y-26 || ly >= y || typeof TWVidaCidade === 'undefined' ||
    typeof TWVidaCidade.objetosCamarim !== 'function') return '';
  var local = lx - petArrumoDx('estante');
  var quadro = petVidaQuadroLer();
  if(quadro && quadro.url && Math.abs(local-PET_VIDA_PRATELEIRA.foto.x) < PET_VIDA_PRATELEIRA.foto.r) return 'foto';
  var item = TWVidaCidade.objetosCamarim().find(function(a){
    var p = PET_VIDA_PRATELEIRA[a.tipo];
    return Math.abs(local-p.x) < p.r;
  });
  return item ? (item.tipo === 'flor' ? 'jardim' : 'foto') : '';
}
//←petVidaFotoAtual
function petVidaFotoAtual(){
  petPhoneMomentosConferir();
  var quadro = petVidaQuadroLer();
  var momento = quadro === null && petPhoneContaChave() ? petCartaFotoMomento() : null;
  var url = quadro ? quadro.url : momento && (momento.miniUrl || momento.url) || '';
  if(!/^(blob:|data:image\/(png|jpeg);base64,)/.test(url)) url = '';
  if(url !== petVidaFotoUrl){
    petVidaFotoUrl = url;petVidaFotoCache = null;
    if(url){petVidaFotoCache = new Image();petVidaFotoCache.src = url;}
  }
  return petVidaFotoCache && petVidaFotoCache.complete && petVidaFotoCache.naturalWidth
    ? petVidaFotoCache : null;
}
//←petVidaOlharLembranca
function petVidaOlharLembranca(t, inicio, livre, idolX){
  if(!livre || petLifeMovimentoReduzido() || typeof TWVidaCidade === 'undefined' ||
    (!TWVidaCidade.objetosCamarim().length && !(petVidaQuadroLer() || {}).url)) return 0;
  var fase = (t-inicio) % 720;
  if(fase < 180 || fase >= 290) return 0;
  var u = (fase-180)/110;
  var alvo = petVidaLembrancaReacao(.022);
  if(!alvo) return Math.sin(u*Math.PI)*.022;
  var distancia = alvo.x - (Number.isFinite(idolX) ? idolX : 100);
  return Math.sin(u*Math.PI)*Math.max(-.055,Math.min(.055,distancia*.00032));
}
//←petVidaPetAtencao
// O Pet acompanha o olhar do Idol para as lembranças: Pucchi se inclina mais e quase para,
// curioso; Koali acompanha de leve, sem interromper o balanço calmo. Vale em Conviver e no
// retorno ao Camarim; respeita sono, cuidados e movimento reduzido (olhar chega 0 nesses casos).
function petVidaPetAtencao(k, cfg, olhar, podeReagir){
  if(!olhar || !podeReagir) return null;
  var u = Math.min(1, Math.abs(olhar)/.022);
  k = petRecepcaoJeito(k, cfg);
  return k === 'pati' ? {freio:.85*u, inclina:1.6} :
    k === 'lirika' ? {freio:.45*u, inclina:.55} : {freio:.65*u, inclina:.8};
}
//←petVidaLembrancaReacao
// Reage somente à lembrança real da sessão e ao olhar já permitido do Idol.
 // A fotografia não ganha brilho sem uma imagem voluntária da própria conta.
function petVidaLembrancaReacao(olhar){
  if(!olhar || typeof TWVidaCidade === 'undefined' ||
    typeof TWVidaCidade.objetosCamarim !== 'function')return null;
  var itens=TWVidaCidade.objetosCamarim();
  var foto=((petVidaQuadroLer() || {}).url || itens.some(function(a){return a.tipo==='foto';})) && !!petVidaFotoAtual();
  var flor=itens.some(function(a){return a.tipo==='flor';});
  var tipo=foto?'foto':flor?'flor':'';
  if(!tipo)return null;
  return {tipo:tipo,
    x:PET_VIDA_PRATELEIRA[tipo].x+petArrumoDx('estante'),
    y:PET_VIDA_PRATELEIRA.y-(tipo==='foto'?27:25),
    alfa:Math.min(.58,Math.abs(olhar)*25)};
}
//←petVidaLembrancaBrilho
function petVidaLembrancaBrilho(x,olhar){
  var a=petVidaLembrancaReacao(olhar);
  if(!a)return;
  x.save();x.globalAlpha=a.alfa;x.strokeStyle=a.tipo==='foto'?'#ffe6a3':'#ffacd9';x.lineWidth=1.8;
  x.beginPath();x.moveTo(a.x,a.y-4);x.lineTo(a.x,a.y+4);
  x.moveTo(a.x-4,a.y);x.lineTo(a.x+4,a.y);x.stroke();x.restore();
}
//←petVidaLembrancaCenario
function petVidaLembrancaCenario(x){
  if(typeof TWVidaCidade==='undefined'||typeof TWVidaCidade.objetosCamarim!=='function')return false;
  var objetos=TWVidaCidade.objetosCamarim();
  if((petVidaQuadroLer() || {}).url && !objetos.some(function(a){return a.tipo==='foto';})) objetos = objetos.concat({tipo:'foto'});
  if(!objetos.length)return false;
  var fotoReal=petVidaFotoAtual();
  var dx=typeof petArrumoDx==='function'?petArrumoDx('estante'):0;
  objetos.forEach(function(a){
    x.save();x.translate(PET_VIDA_PRATELEIRA[a.tipo].x+dx,PET_VIDA_PRATELEIRA.y);
    if(a.tipo==='flor'){
      x.fillStyle='#e5b2dd';x.beginPath();x.moveTo(-7,-9);x.lineTo(7,-9);
      x.lineTo(5,0);x.lineTo(-5,0);x.closePath();x.fill();
      x.strokeStyle='#6da679';x.lineWidth=1.7;x.beginPath();x.moveTo(0,-9);x.lineTo(0,-17);x.stroke();
      if(typeof window.bloomDesenharFlor === 'function') window.bloomDesenharFlor(x,a.flor,0,-19,6);
      else{x.fillStyle='#ffb5d6';x.beginPath();x.arc(0,-19,5,0,Math.PI*2);x.fill();}
    }else if(a.tipo==='foto'){
      x.rotate(-.04);
      x.fillStyle='rgba(67,40,84,.22)';x.fillRect(-11,-2,23,3);
      // Moldura com cavalete e passe-partout; a foto original permanece intacta.
      x.fillStyle='#815e93';x.beginPath();x.moveTo(3,-3);x.lineTo(10,0);x.lineTo(6,-14);x.closePath();x.fill();
      x.fillStyle='#633c72';x.fillRect(-10.5,-25,21,24);
      x.fillStyle='#b98fc7';x.fillRect(-10.5,-25,21,2);x.fillRect(-10.5,-23,1.5,20);
      x.fillStyle='#ffe9bf';x.fillRect(-9,-24,18,21);
      x.fillStyle='#eee1fa';x.fillRect(-7.5,-22,15,16);
      if(fotoReal){
        var escala=Math.min(15/fotoReal.naturalWidth,16/fotoReal.naturalHeight);
        var fw=fotoReal.naturalWidth*escala,fh=fotoReal.naturalHeight*escala;
        x.drawImage(fotoReal,-fw/2,-22+(16-fh)/2,fw,fh);
      }else{x.fillStyle='#784a8b';x.font='10px sans-serif';x.textAlign='center';x.fillText('★',0,-10);}
    }
    x.restore();
  });
  return true;
}
//←petDrawRoom
function petDrawRoom(){
  var p = petAtivo(); if(!p) return;
  petFitCanvas();   // a janela pode ter mudado de tamanho (visual novo, girar o tablet): só refaz se o degrau mudar
  if(!petBg || petBgOshi !== OSHI || petBgFase !== petLuzFase()) petMakeBg();
  var x = petCtx;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, petCv.width, petCv.height);
  x.drawImage(petBg, 0, 0);
  x.setTransform(petDpr, 0, 0, petDpr, 0, 0);
  if(petGame){ petGameDraw(x, p); return; }   // minijogos do ⭐ Brincar (V2.1)

  // Lâmpadas do espelho piscando
  for(var i = 0; i < 12; i++){
    var bx = i < 4 ? 40 + i * 29.3 : i < 8 ? 34 : 134, by = i < 4 ? 45 : 58 + ((i - 4) % 4) * 22;
    x.globalAlpha = .6 + .4 * Math.sin(petT * .06 + i * 1.7);
    x.fillStyle = '#fff7c2'; x.beginPath(); x.arc(bx, by, 3.2, 0, 7); x.fill();
  }
  x.globalAlpha = 1;

  petLuzAmbiente(x);   // manhã clara, fim de tarde alaranjado, noite com abajur
  petArrumoDesenhar(x);
  petRoomBack(x, p);   // tema da temporada + brilho de estágio (V2.1)
  petVidaLembrancaCenario(x);
  var poseDesenho = petLifePoseDesenho(petT), pose = poseDesenho.sit > .001 ? poseDesenho : null;
  petLifeSofa(x, false, pose);
  if(!petLifePose && !pose) petLifeSofa(x, true); // em pé, o sofá inteiro fica atrás do Idol
  var mood = petMood(p), sleepy = p.dorme || p.energia < 25, happy = mood[1] === 'Feliz!';

  // Quando estão livres, Pet e Idol trocam um gesto breve de amizade.
  var amizade = petAmizadeVisual(petData.ativo, p.cfg, petT,
    !petLifePose && !petLifePhoneOlhar && !sleepy && !petAnim && petHop <= 0 && p.fome >= 25 && p.humor >= 25 &&
    petRecepcaoFrames <= 0 && petCharT <= 0 && petLove <= 0 && petSmile <= 0);

  var toqueIdol = petEmote && petEmote.toqueIdol ?
    petToqueIdolVisual(petData.ativo, p.cfg, petEmote.t,
      !sleepy && !petAnim && p.fome >= 25 && p.humor >= 25 &&
      petRecepcaoFrames <= 0 && petLove <= 0) : null;

  // O Idol observa a brincadeira espontânea, sem deslocar o lugar habitual.
  var idolBrincando = petIdolAcompanhaBrinquedo(petData.ativo, p.cfg, petT,
    !petLifePose && !sleepy && !petAnim && petHop <= 0 && p.fome >= 25 && p.humor >= 25 &&
    petRecepcaoFrames <= 0 && petCharT <= 0 && petLove <= 0 && petSmile <= 0);

  var retornoLembranca = !petLifePose && petT-petVidaRetornoInicio < 290;
  var olharLembranca = petVidaOlharLembranca(petT,
    retornoLembranca ? petVidaRetornoInicio : petLifePoseInicio,
    (petLifePose === 'conviver' || retornoLembranca) && !sleepy && !petAnim && !petLifePhoneOlhar &&
    !petArrumando && !petEmote && !amizade && !idolBrincando && petHop <= 0 && petCharT <= 0 &&
    petRecepcaoFrames <= 0 && petLove <= 0 && p.fome >= 25 && p.humor >= 25,
    poseDesenho.x + 36);

  // Personagem ativo (Tsu, Lirika, Pati ou "Você" com o visual salvo); pula quando é tocado
  // expr 2 reutiliza os olhos fechados/sorriso do avatar, sem trocar olhos ou rosto salvos.
  // Rosto do charmaker à vista: feliz ou em "Conviver", o Idol mostra olhos/sobrancelha/boca escolhidos e sorri "^^"
  // de vez em quando (≈20% do tempo); carinho, brincadeira, amizade e descanso continuam com o "^^".
  var sorrisoDaVez = !petLifeMovimentoReduzido() && (petT % 300) < 60;
  var expr = petLifePose === 'descansar' ? 2 : (petSmile > 0 || petCharT > 0 || amizade || idolBrincando ||
    ((happy || petLifePose === 'conviver') && sorrisoDaVez)) ? 2 : 0;
  var chop = petCharT > 0 ? Math.sin((24 - petCharT) / 24 * Math.PI) * 12 : 0;
  var og = g;
  try{
    g = x; g.save();
    var quadril = pose ? petLifeQuadril(pose) : null;
    if(petLifePose === 'descansar'){   // almofadinha onde a cabeça encosta
      var almofada=g.createLinearGradient(42,128,68,148);almofada.addColorStop(0,'#fff0f8');almofada.addColorStop(1,'#e1a4d0');
      g.fillStyle = almofada; g.beginPath(); g.roundRect(42, 128, 26, 20, 8); g.fill();
      g.fillStyle = '#ffffff'; g.globalAlpha = .55; g.beginPath(); g.roundRect(46, 131, 10, 5, 3); g.fill(); g.globalAlpha = 1;
    }
    if(pose){ // o recorte acompanha o sentar; saias mantêm a barra em vez de virar bermuda
      var barra = petLifeRoupaSaia() ? 12 : 3;
      var limite = (PET_FLOOR + 2) * (1-pose.sit) + Math.min(PET_LIFE_ASSENTO,quadril.y+barra)*pose.sit;
      g.beginPath();g.rect(0,0,360,limite);g.clip();
    }
    else { g.fillStyle = 'rgba(60,25,90,.18)'; g.beginPath(); g.ellipse(114, PET_FLOOR + 1, 21, 3.5, 0, 0, 7); g.fill(); }
    var bobIdol=petLifeMovimentoReduzido()||pose?0:Math.sin(petT*.05)*1.5;
    g.translate(poseDesenho.x,poseDesenho.y+bobIdol-(pose||petLifeMovimentoReduzido()?0:chop));
    if(pose && pose.rot) g.rotate(pose.rot);
    // Olhar sugerido pelo corpo, sem editar olhos/pupilas ou a função drawChar compartilhada.
    if(petLifePose === 'conviver' && !sleepy && !petAnim && !petLifePhoneOlhar &&
      !petLifeMovimentoReduzido() && p.fome >= 25 && p.humor >= 25){
      var idadeOlhar = petT - petLifePoseInicio;
      if(idadeOlhar >= 30 && idadeOlhar < 100) g.rotate(Math.sin((idadeOlhar-30)/70*Math.PI)*.018);
    }
    if(idolBrincando) g.rotate(idolBrincando.inclina);
    if(olharLembranca) g.rotate(olharLembranca);
    if(pose){
      // Inclinação a partir do quadril para manter o contato com a almofada.
      // Três assinaturas corporais, sem inferir personalidade do Idol personalizado.
      var atitude = sel === 0 ? .11 : sel === 1 ? -.07 : sel === 2 ? .045 : 0;
      if(petLifePose==='descansar')atitude-=.045;
      if(petLifePose==='conviver')atitude+=sel===1?.025:.055;
      var respira=petLifeMovimentoReduzido()?0:Math.sin(petT*(sel===1?.022:sel===2?.028:.034))*.012;
      g.translate(36,81.6); g.rotate((atitude+respira)*pose.sit); g.translate(-36,-81.6);
    }
    g.scale(2.4, 2.4);
    var poseAnterior = charPose;
    try{
      if(pose) charPose = pose;
      drawChar(CH[sel], 0, 0, 0, expr);
    }finally{ charPose = poseAnterior; }
    g.restore();
    if(pose) petLifeLerCorColo(x, quadril);
  } finally { g = og; }
  if(pose) petLifeSofa(x, true, pose);   // sentado: almofada na frente do colo e pés no chão
  petVidaLembrancaBrilho(x,olharLembranca);
  if(idolBrincando){ x.save(); x.globalAlpha = idolBrincando.alfa * .8;
    x.fillStyle = idolBrincando.cor; x.font = '13px sans-serif'; x.textAlign = 'center';
    x.fillText(idolBrincando.sinal, 125 + 49 * idolBrincando.u,
      PET_FLOOR - 105 + 61 * idolBrincando.u -
      Math.sin(idolBrincando.u * Math.PI) * 4);
    x.restore(); }

  // O mesmo brinquedo do Brincar visita o quarto sem afetar o minijogo.
  petBrinquedoEspontaneo(x, petData.ativo, p.cfg, petT,
    !petLifePose && !petLifePhoneOlhar && !sleepy && !petAnim && !petGame && petHop <= 0);
  // Sombra + pet: o jeito aparece apenas quando está acordado e sem ação em andamento.
  var hop = petHop > 0 && !petLifeMovimentoReduzido() ? Math.sin((20 - petHop) / 20 * Math.PI) * 14 : 0;
  var recebendo = petRecepcaoFrames > 0 && !sleepy && !petAnim && petHop <= 0;
  if(recebendo) hop += petRecepcaoPulo(petData.ativo, p.cfg, petRecepcaoFrames);
  var podeReagir = !sleepy && !petAnim && petHop <= 0 && p.fome >= 25 && p.humor >= 25 &&
    !recebendo && petCharT <= 0 && petLove <= 0 && !petEmote;
  var companhia = petLifePetPerto > .1 && petLifePose !== 'conviver' ? null :
    petLifeCompanhiaVisual(petData.ativo,p.cfg,petT,petLifePose,
      petLifePoseInicio,podeReagir,petLifePhoneOlhar);
  var livre = podeReagir && !petLifePhoneOlhar && !companhia && petLifePose !== 'conviver' && petLifePetPerto < .1;
  var rotina = petRotinaVisual(petData.ativo, p.cfg, petT, livre);
  hop += rotina.pulo + (companhia ? companhia.pulo : 0);
  if(petLifeMovimentoReduzido())hop=0;
  var jeito = petIdleJeito(petData.ativo, p.cfg, petT, livre);
  if(rotina.modo === 'descanso'){ jeito.x *= .25; jeito.y *= .25; }
  var passeio = petPasseioBrinquedo(petData.ativo, p.cfg, petT, livre);
  var surpresa = petSurpresaAntes(petData.ativo, p.cfg, petT, livre);
  // Enquanto o Idol olha as lembranças (Conviver ou retorno ao Camarim), o Pet desacelera
  // o passeio para observar junto. Só visual: sem timer, save, som ou recompensa.
  var atencaoLembranca = petVidaPetAtencao(petData.ativo, p.cfg, olharLembranca, podeReagir);
  if(atencaoLembranca){
    jeito.x *= 1-atencaoLembranca.freio; jeito.y *= 1-atencaoLembranca.freio;
    passeio.x *= 1-atencaoLembranca.freio; passeio.y *= 1-atencaoLembranca.freio;
  }
  jeito.x += passeio.x + (amizade ? amizade.x : 0) + (toqueIdol ? toqueIdol.x : 0) +
    (companhia ? companhia.x : 0); jeito.y += passeio.y;
  if(petLifePose === 'conviver' && podeReagir && !petLifePhoneOlhar){
    jeito.x -= petLifePetAproximar(true,petDrawDelta);
  }else jeito.x -= petLifePetAproximar(false,petDrawDelta); // retorno sem salto de 52 px
  var cena = !sleepy && !petAnim && !petArrumando && !petLifePhoneOlhar && petDecorCena &&
    petDecorCena.pet===p && petDecorCena.dono===petArrumoChave() ? petDecorCena : null;
  if(cena){
    var repouso=cena.tipo==='cochilo', movimento=petLifeMovimentoReduzido()?0:petT;
    var alvo = repouso ? petLifeSofaApoio(pose) : null;
    var cx = repouso ? (alvo && alvo.x>100 ? 64 : 124) : petArrumoX('mesa')+22;
    jeito.x=cx-PET_X;
    jeito.y=repouso ? -24 : 0;
    hop=repouso ? 0 : Math.abs(Math.sin(movimento/14))*7;
    if(!repouso)petEstrelaBrinquedo(x,cx+23+Math.sin(movimento/20)*3,PET_FLOOR-25,movimento*.035,.7);
  }else petDecorReacao(x, petData.ativo, p.cfg, petT, livre);
  x.fillStyle = 'rgba(80,30,120,.18)'; x.beginPath(); x.ellipse(PET_X + jeito.x, PET_FLOOR + 2 + (cena ? jeito.y : 0), 26 - hop * .5, 5, 0, 0, 7); x.fill();
  x.save(); x.translate(jeito.x, jeito.y);
  if((companhia && companhia.inclina) || atencaoLembranca || (petLifePose === 'conviver' && podeReagir && !petLifePhoneOlhar)){
    x.translate(PET_X,PET_FLOOR - 12 * PET_SC);
    var inclinacao = companhia ? companhia.inclina : 0;
    if(petLifePose === 'conviver' && podeReagir && !petLifePhoneOlhar){
      var aOlhar=petT-petLifePoseInicio, tipoOlhar=petRecepcaoJeito(petData.ativo,p.cfg);
      if(!petLifeMovimentoReduzido() && aOlhar >= 30 && aOlhar < 100) inclinacao += Math.pow(Math.sin((aOlhar-30)/70*Math.PI),2)*(tipoOlhar === 'pati' ? -.04 : tipoOlhar === 'lirika' ? .012 : -.025);
    }
    if(atencaoLembranca) inclinacao -= olharLembranca * atencaoLembranca.inclina;
    x.rotate(inclinacao);
    x.translate(-PET_X,-(PET_FLOOR - 12 * PET_SC));
  }
  // de vez em quando (a cada ~25 s, metade das vezes) ele mostra um truque sozinho
  if(!petAnim && !petGame && !sleepy && podeReagir && !petLifePose && Math.floor(petT / 1500) > Math.floor((petT - petDrawDelta) / 1500) && Math.random() < .5) petTruque(true);
  var truq = petTruqueMov(petAnim);
  if(truq){ x.translate(PET_X, PET_FLOOR - 12 * PET_SC - truq.y); x.rotate(truq.rot); x.scale(Math.abs(truq.sx) < .12 ? (truq.sx < 0 ? -.12 : .12) : truq.sx, 1); x.translate(-PET_X, -(PET_FLOOR - 12 * PET_SC)); }
  drawPet(x, petType(petData.ativo), PET_X, PET_FLOOR - 12 * PET_SC - hop, PET_SC,
    sleepy ? petT * .35 : petT,
    cena ? (cena.tipo==='cochilo'?'sono':'feliz') : toqueIdol ? toqueIdol.ex : (petEx(p) || (companhia ? companhia.ex :
      (amizade ? amizade.ex : (surpresa ? surpresa.ex : (rotina.modo === 'descanso' ? 'sono' : rotina.modo === 'brinca' ? 'feliz' : null))))));
  petDrawDirt(x, p, PET_X, PET_FLOOR - 12 * PET_SC - hop);
  petRoomFront(x, p, hop);   // chapéu do tema, estrelinhas de estágio e promoção (V2.1)
  x.restore();
  if(companhia && companhia.alfa > 0 && companhia.sinal){
    x.save();x.globalAlpha=companhia.alfa;x.fillStyle=petRecepcaoJeito(petData.ativo,p.cfg) === 'lirika' ? '#b8f2ba' :
      petRecepcaoJeito(petData.ativo,p.cfg) === 'pati' ? '#b7ddff' : '#ffe9ad';
    x.font='14px sans-serif';x.textAlign='center';
    x.fillText(companhia.sinal,PET_X + jeito.x + 24,PET_FLOOR - 79);x.restore();
  }
  if(toqueIdol){ x.save(); x.globalAlpha = toqueIdol.alfa * .9; x.fillStyle = toqueIdol.cor;
    x.textAlign = 'center'; x.font = '15px sans-serif';
    x.fillText(toqueIdol.sinal, PET_X + jeito.x - 27,
      PET_FLOOR - 79 - Math.sin(toqueIdol.u * Math.PI) * 9);
    x.restore(); }
  if(amizade){ x.save(); x.globalAlpha = amizade.alfa * .85; x.fillStyle = amizade.cor;
    x.textAlign = 'center'; x.font = '16px sans-serif';
    x.fillText(amizade.sinal, 206 - 52 * amizade.u,
      PET_FLOOR - 83 - Math.sin(amizade.u * Math.PI) * 9);
    x.restore(); }
  if(surpresa){ x.save(); x.globalAlpha = surpresa.alfa; x.fillStyle = surpresa.cor;
    x.textAlign = 'center'; x.font = '900 15px sans-serif';
    x.fillText(surpresa.sinal, PET_X + jeito.x + 22, PET_FLOOR - 68 + jeito.y);
    x.restore(); }
  if(recebendo) petRecepcaoDesenhar(x, petData.ativo, p.cfg, petRecepcaoFrames);
  if(rotina.modo === 'descanso' && petPreferenciaAtividade(petData.ativo,p.cfg,'descanso')){
    x.save(); x.globalAlpha = .5; x.font = '12px sans-serif'; x.fillStyle = '#b8f2ba';
    x.fillText('✧', PET_X + 24, PET_FLOOR - 64); x.restore();
  }
  if(petRecepcaoFrames > 0) petRecepcaoFrames = Math.max(0, petRecepcaoFrames - petDrawDelta);
  if(jeito.brilho){ x.save(); x.fillStyle = '#ffe47c'; x.font = '12px sans-serif';
    x.fillText('✧', PET_X + jeito.x + 22, PET_FLOOR - 67 + jeito.y); x.restore(); }

  petDrawExtras(x, p);
  petDesenharLembranca(x);
  // Balão de humor acima do pet
  if(!petVontadeDesenhar(x, p)){   // o balão de vontade ocupa o lugar do humor
    x.font = '18px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#000';
    x.fillText(mood[0], PET_X + 4, PET_FLOOR - 66 - petMoodLift(p) + Math.sin(petT * .07) * 3);
  }

  // Efeitos (corações do carinho etc.)
  for(var k = petFx.length - 1; k >= 0; k--){
    var e = petFx[k]; e.t+=petDrawDelta;
    x.globalAlpha = Math.max(0, 1 - e.t / 50);
    x.font = '16px sans-serif'; x.fillText(e.s, e.x + Math.sin(e.t * .2 + k) * 6, e.y - e.t * .8);
    if(e.t > 50) petFx.splice(k, 1);
  }
  x.globalAlpha = 1;
  petDrawEmote(x);   // balão do personagem quando é tocado
  petDrawTalk(x);    // balão de fala do pet (💬 Conversar)
  if(petHop > 0) petHop=Math.max(0,petHop-petDrawDelta);
  if(petSmile > 0) petSmile=Math.max(0,petSmile-petDrawDelta);
  if(petCharT > 0) petCharT=Math.max(0,petCharT-petDrawDelta);
  if(petLove > 0) petLove=Math.max(0,petLove-petDrawDelta);
}
//←petLoop
function petLoop(ms){
  petRaf=0;
  if(!petOpen||petPhoneOpen||!twAnimacaoVisivel($('petov'))){petDrawDeltaPending=0;return;}
  var cv=$('petCv'),mobile30=!!(window.TWMotionLifecycle&&TWMotionLifecycle.isMobileRender30());
  var antes=petT,delta=window.TWMotionLifecycle?TWMotionLifecycle.frameDelta(cv,ms):1;
  petT+=delta;petDrawDeltaPending+=delta;
  sync();   // a sincronização de áudio/estado continua em todos os quadros lógicos
  if(!window.TWMotionLifecycle||TWMotionLifecycle.render30Due(cv,ms)){
    petDrawDelta=Math.max(.1,petDrawDeltaPending||delta);petDrawDeltaPending=0;
    try{
      if(petView==='room'&&petData)petDrawRoom();else if(petView==='make')petDrawMake();else petDrawPick();
    }catch(err){console.error('pet:',err);}
    finally{petDrawDelta=1;}
  }
  if(petData&&Math.floor(petT/300)>Math.floor(antes/300)){petTick();petSave();petUI();} // relógio lógico preservado (~5 s)
  petRaf=requestAnimationFrame(petLoop);
}
//←petAnimLigar
function petAnimLigar(){if(!petRaf&&petOpen&&!petPhoneOpen&&twAnimacaoVisivel($('petov')))petRaf=requestAnimationFrame(petLoop);}
//←petOpenUI
function petOpenUI(){
  if(state !== 'menu') return;

  // Exige o preenchimento do nome de Idol igual ao botão JOGAR
  var inputNick = $('nick');
  var nomeLimpo = (inputNick ? inputNick.value : '').trim();
  if(!nomeLimpo){
    if(inputNick){
      inputNick.classList.remove('aviso-erro');
      void inputNick.offsetWidth; // Reinicia a animação de tremor
      inputNick.classList.add('aviso-erro');
      inputNick.focus();
    }
    if(sfx && sfx.hit) sfx.hit();
    var nm = $('nickMsg');
    if(nm){
      nm.hidden = false;
      clearTimeout(nm._t);
      nm._t = setTimeout(function(){ nm.hidden = true; }, 3500);
    }
    return; // Bloqueia a entrada no camarim até digitar o nome!
  }

  petLoad();
  if(petData){ petTick(); petSave(); }
  petDaily();
  $('petov').hidden = false;
  petView = petData ? 'room' : 'col';
  petShow();
  petRecepcaoFrames = petData ? 90 : 0;
  petVidaRetornoInicio = petT;
  if(!petOpen){ petOpen = true; petAnimLigar(); }
}
//←petClose
function petClose(){
  petDecorCena=null;
  petLifePose = ''; petLifePoseOrigem = null; petLifePetPerto = 0; petLifePoseUI();
  petRecepcaoFrames = 0; petLembrancaRecente = null;
  if(petPhoneOpen) petPhoneFechar(false);
  var estante = $('petLifeEstante'), bEstante = document.querySelector('#petLifeNav [data-life="estante"]');
  if(estante) estante.hidden = true;
  if(bEstante) bEstante.setAttribute('aria-expanded','false');
  if(petData){ petTick(); petSave(); }
  if(contaJ && typeof perfEnviar==='function' && perfSync.hasPending(contaJ.nick)) perfEnviar();
  petOpen = false;petAnimParar();
  if(petArrumando) petArrumoModo(false);   // sair do quarto encerra a arrumação
  $('petov').hidden = true;
  petGameAbort(); petPhShow(false);   // V2.1
  sync();   // volta a música do menu
}
//←petRecLeft
function petRecLeft(k, min){ var r = (petData && petData.rec && petData.rec[k]) || 0; return Math.max(0, r + min * 6e4 - Date.now()); }
//←petPay
function petPay(price){
  if(price<=0) return Promise.resolve(true);
  if(petComprando || starT<price) return Promise.resolve(false);
  if(!contaJ){
    starT-=price;
    try{localStorage.setItem('brs48cr_st',starT);}catch(e){}
    setBest();return Promise.resolve(true);
  }
  petComprando=true;
  return contaRpc('gastar_estrelas',{p_qtd:price,p_motivo:'camarim'}).then(function(r){
    if(r&&typeof r.stars==='number'){starT=r.stars;try{localStorage.setItem('brs48cr_st',starT);}catch(e){}setBest();}
    return !!(r&&r.ok===true);
  }).catch(function(){
    petSay(tr('Não deu para falar com o servidor. Tente de novo.'));return false;
  }).then(function(ok){petComprando=false;if(petOpen)petUI();return ok;});
}
//←petDaily
function petDaily(){
  if(!petData) return;
  var d = dk();
  if(petData.dia === d) return;
  petData.dia = d;
  var k = PET_GIFTS[Math.floor(Math.random() * PET_GIFTS.length)];
  petData.inv = petData.inv || {};
  petData.inv[k] = (petData.inv[k] || 0) + 1;
  petSave(true);
  petSay('🎁 ' + tr('Presente do dia') + ': ' + tr(petFind(PET_FOOD, k)[1]));
}
//←petUseItem
function petUseItem(list, k){
  var p = petAtivo(), it = petFind(list, k), food = list === PET_FOOD;
  if(!p || !it || p.dorme || petAnim) return;
  if(PET_SPECIAL[k] && !((petData.inv || {})[k] > 0)) return;   // sorvete de morango: só o ganho nos minijogos
  petTick();
  if(food ? p.fome >= 95 : p.higiene >= 95){ petSay(tr(food ? 'Já está satisfeito!' : 'Já está limpinho!')); return; }
  petData.inv = petData.inv || {}; petData.rec = petData.rec || {};
  if(it[3] && petRecLeft(k, it[3]) > 0) return;
  var guardado=(petData.inv[k]||0)>0;
  return petPay(guardado ? 0 : it[2]).then(function(ok){
    if(!ok){petSay(tr('Estrelas insuficientes'));beep(220,.15,'square',.04);return;}
    if(guardado)petData.inv[k]--;
    if(it[3])petData.rec[k]=Date.now();
  if(food){
    p.fome = petClamp(p.fome + it[4]); p.humor = petClamp(p.humor + it[5]); p.energia = petClamp(p.energia + it[6]);
    petAnim = { k:'comer', item:k, t:0 };
    [660, 880, 660, 990].forEach(function(f, i){ beep(f, .06, 'triangle', .04, i * .18); });
  } else {
    p.higiene = petClamp(p.higiene + it[4]); p.humor = petClamp(p.humor + it[5]);
    petAnim = { k:'banho', espuma:k === 'espuma', t:0 };
    [1318, 1568, 1760, 2093].forEach(function(f, i){ beep(f, .05, 'sine', .035, i * .09); });
  }
  petMenuK = '';
  petXP(p, k === 'sorvete' ? 8 : 3, list === PET_BATH ? 'banho' : 'comida');   // pontos de cuidado (V2.1)
  petSave(true); petUI();
  });
}
//←petToggleSleep
function petToggleSleep(){
  var p = petAtivo(); if(!p || petAnim) return;
  petTick();
  if(!p.dorme && p.energia >= 90){ petSay(tr('Ainda não está com sono!')); return; }
  p.dorme = !p.dorme; petMenuK = '';
  if(p.dorme){ petSay(tr('Boa noite!') + ' 🌙'); beep(523, .2, 'sine', .04); beep(392, .3, 'sine', .04, .18); petVontadeAtender('dormir'); }
  else { petSay(tr('Bom dia!') + ' ☀️'); beep(784, .1, 'triangle', .05); beep(1046, .15, 'triangle', .05, .1); }
  petSave(true); petUI();
}
//←PET_TRUQUES
// 30/11/2026: truques. A cada fase de cuidado (os mesmos estágios de PET_STAGES) o pet aprende um truque novo, que
// ele mostra quando você pede (🎩 Truque) e de vez em quando sozinho. É só apresentação: não mexe em fome, humor,
// energia nem estrelas. Com "reduzir movimento", o truque vira um brilho parado no lugar do giro/pulo.
var PET_TRUQUES = [   // [chave, estágio mínimo, emoji]
  ['aceno', 1, '👋'], ['pulinho', 2, '🦘'], ['giro', 3, '🌀'], ['reverencia', 4, '🎀'], ['estrelinha', 5, '🌟']
];
//←PET_TRUQUE_TR
var PET_TRUQUE_TR = {
  aceno:{pt:'Aceno',en:'Wave',es:'Saludo',id:'Lambaian',th:'โบกมือ',ja:'バイバイ'},
  pulinho:{pt:'Pulinho duplo',en:'Double hop',es:'Doble saltito',id:'Lompat ganda',th:'กระโดดสองที',ja:'ダブルジャンプ'},
  giro:{pt:'Giro',en:'Spin',es:'Giro',id:'Putar',th:'หมุนตัว',ja:'くるりん'},
  reverencia:{pt:'Reverência',en:'Bow',es:'Reverencia',id:'Membungkuk',th:'โค้งคำนับ',ja:'おじぎ'},
  estrelinha:{pt:'Chuva de estrelas',en:'Star shower',es:'Lluvia de estrellas',id:'Hujan bintang',th:'ฝนดาว',ja:'星のシャワー'},
  bt:{pt:'Truque',en:'Trick',es:'Truco',id:'Trik',th:'ทริก',ja:'芸'},
  novo:{pt:'{n} aprendeu um truque: {t}!',en:'{n} learned a trick: {t}!',es:'¡{n} aprendió un truco: {t}!',id:'{n} belajar trik: {t}!',th:'{n} ได้ทริกใหม่: {t}!',ja:'{n}が新しい芸を覚えた：{t}！'},
  falta:{pt:'Cuide mais para ele aprender o 1º truque.',en:'Keep caring to unlock the 1st trick.',es:'Cuida más para que aprenda el 1.er truco.',id:'Rawat lagi agar ia belajar trik pertama.',th:'ดูแลต่ออีกนิดเพื่อปลดล็อกทริกแรก',ja:'もっとお世話すると最初の芸を覚えるよ。'},
  sabe:{pt:'{n} truques',en:'{n} tricks',es:'{n} trucos',id:'{n} trik',th:'{n} ทริก',ja:'芸{n}つ'}
};
//←petTruqueTxt
function petTruqueTxt(k, v){ var l = typeof LANG === 'string' && PET_TRUQUE_TR.bt[LANG] ? LANG : 'pt', s = PET_TRUQUE_TR[k][l] || PET_TRUQUE_TR[k].pt; return s.replace(/\{(\w+)\}/g, function(_, c){ return v && v[c] != null ? v[c] : ''; }); }
//←petTruquesSabe
function petTruquesSabe(p){ var s = p ? petStage(p) : 0; return PET_TRUQUES.filter(function(t){ return s >= t[1]; }); }
//←petTruque
function petTruque(auto){
  var p = petAtivo(); if(!p || p.dorme || petAnim || petGame) return false;
  var sabe = petTruquesSabe(p);
  if(!sabe.length){ if(!auto) petSay(petTruqueTxt('falta')); return false; }
  // pedido: o mais novo primeiro, depois revezando; sozinho: um qualquer
  petData.truqueI = ((+petData.truqueI || 0) + 1) % sabe.length;
  var t = auto ? sabe[Math.floor(Math.random() * sabe.length)] : sabe[(sabe.length - 1 + petData.truqueI) % sabe.length];
  petAnim = { k:'truque', t:0, tipo:t[0], emo:t[2] }; petMenuK = '';
  if(!auto){ petSay(t[2] + ' ' + petTruqueTxt(t[0])); [660, 880, 1046].forEach(function(f, i){ beep(f, .06, 'triangle', .035, i * .09); }); }
  return true;
}
//←petTruqueMov
// Movimento do truque aplicado no desenho do pet: {rot, y, sx}
function petTruqueMov(a){
  if(!a || a.k !== 'truque' || petLifeMovimentoReduzido()) return null;
  var u = Math.min(1, a.t / 110), s = Math.sin(u * Math.PI);
  if(a.tipo === 'aceno') return { rot:Math.sin(a.t * .25) * .12 * s, y:0, sx:1 };
  if(a.tipo === 'pulinho') return { rot:0, y:Math.abs(Math.sin(u * Math.PI * 2)) * 22, sx:1 };
  if(a.tipo === 'giro') return { rot:0, y:s * 6, sx:Math.cos(u * Math.PI * 2) };
  if(a.tipo === 'reverencia') return { rot:s * .32, y:0, sx:1 };
  return { rot:0, y:s * 10, sx:Math.cos(u * Math.PI * 4) };
}
//←petTruqueConferir
// Aprendeu truque novo ao subir de fase? (chamado depois de petXP)
function petTruqueConferir(p){
  if(!p || !petData) return;
  var n = petTruquesSabe(p).length, antes = +p.truques || 0;
  if(n > antes){ p.truques = n; var t = petTruquesSabe(p)[n - 1]; setTimeout(function(){ if(typeof petSay === 'function') petSay(t[2] + ' ' + petTruqueTxt('novo', {n:p.nome || 'Pet', t:petTruqueTxt(t[0])})); }, 6200); }
}
//←petPlay
function petPlay(){
  var p = petAtivo(); if(!p || p.dorme || petAnim) return;
  petTick();
  if(petRecLeft('brincar', PET_PLAY_CD) > 0) return;
  if(p.energia < 15){ petSay(tr('Está cansado demais...')); return; }
  petData.rec = petData.rec || {};
  p.humor = petClamp(p.humor + 15); p.energia = petClamp(p.energia - 8); p.fome = petClamp(p.fome - 3);
  petData.rec.brincar = Date.now();
  petAnim = { k:'brincar', t:0 }; petMenuK = '';
  petXP(p, 4, 'brincar');   // pontos de cuidado (V2.1)
  [784, 988, 1175, 1568].forEach(function(f, i){ beep(f, .07, 'square', .03, i * .1); });
  petSave(true); petUI();
}
//←petActUI
function petActUI(){
  var p = petAtivo(); if(!p) return;
  var playLeft = petRecLeft('brincar', PET_PLAY_CD), singLeft = petRecLeft('cantar', PET_SING_CD);
  var acts = [['comer','🍙','Comer'], ['banho','🫧','Banho'], p.dorme ? ['dormir','☀️','Acordar'] : ['dormir','🌙','Dormir'], ['brincar','⭐','Brincar'], ['truque','🎩',petTruqueTxt('bt')], ['cantar','🎤','Cantar'], ['falar','💬','Conversar'], ['visual','🎀','Acessório'], ['decorar','🖼️','Decorar']];
  $('petActs').innerHTML = acts.map(function(a){
    var cdL = a[0] === 'cantar' ? singLeft : 0;
    var off = !!petGame || (p.dorme && a[0] !== 'dormir' && a[0] !== 'decorar' && a[0] !== 'visual' && a[0] !== 'falar') || cdL > 0 || (a[0] === 'truque' && !petTruquesSabe(p).length);
    var cd = (cdL > 0 && !p.dorme) ? '<small>⏳ ' + Math.ceil(cdL / 6e4) + ' min</small>' : '';
    if(a[0] === 'truque' && petTruquesSabe(p).length) cd = '<small>' + escHtml(petTruqueTxt('sabe', {n:petTruquesSabe(p).length})) + '</small>';
    return '<button type="button" data-a="' + a[0] + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (petMenuK === a[0]) + '">' + a[1] + ' ' + escHtml(tr(a[2])) + cd + '</button>';
  }).join('');
  petMenuUI();
  if(petGame&&petGame.fim&&petGame.fim.credito==='repetir'){
    var jogo=petGame, menu=$('petMenu'), retry=document.createElement('button');
    retry.type='button';retry.textContent=petMiniCreditoTexto(2);
    retry.onclick=function(){petMiniConfirmar(jogo);};
    menu.hidden=false;menu.appendChild(retry);
  }
}
//←petMenuUI
function petMenuUI(){
  var m = $('petMenu'), p = petAtivo();
  if(petArrumando && petMenuK !== 'decorar') petArrumoModo(false);   // sair do Decorar encerra a arrumação
  if(petMenuK === 'decorar' && p){ petDecorMenuUI(m); return; }   // mural (V2)
  if(petMenuK === 'visual' && p){ petDressMenuUI(m, p); return; } // vestir itens no pet
  if(petMenuK === 'brincar' && p && !p.dorme){ petPlayMenuUI(m, p); return; } // minijogos (V2.1)
  if(!petMenuK || !p || p.dorme){ m.hidden = true; m.innerHTML = ''; return; }
  var list = petMenuK === 'comer' ? PET_FOOD : PET_BATH, inv = petData.inv || {}, food = list === PET_FOOD;
  m.hidden = false;
  m.innerHTML = list.filter(petMenuFiltro).map(function(it){
    var left = it[3] ? petRecLeft(it[0], it[3]) : 0, n = inv[it[0]] || 0;
    var tag = n > 0 ? '🎁 x' + n : left > 0 ? '⏳ ' + Math.ceil(left / 6e4) + ' min' : it[2] ? '★ ' + it[2] : tr('Grátis');
    var off = n <= 0 && (left > 0 || starT < it[2]);
    var fx = food ? '+' + it[4] + '🍙' + (it[5] ? ' +' + it[5] + '💖' : '') + (it[6] ? ' +' + it[6] + '⚡' : '')
                  : (it[4] >= 100 ? '100' : '+' + it[4]) + '🫧' + (it[5] ? ' +' + it[5] + '💖' : '');
    return '<button type="button" data-k="' + it[0] + '"' + (off ? ' disabled' : '') + '><canvas width="72" height="60" data-f="' + it[0] + '"></canvas>' +
           '<b>' + escHtml(tr(it[1])) + '</b><small>' + fx + '</small><em>' + tag + '</em></button>';
  }).join('');
  [].forEach.call(m.querySelectorAll('canvas'), function(c){
    var x = c.getContext('2d'); x.scale(2, 2); petDrawItem(x, c.dataset.f, 18, 16, 1);
  });
}
//←petLembrarCuidado
function petLembrarCuidado(acao){
  if(petData && petData.ativo) petLembrancaRecente = {pet:petData.ativo, acao:acao, t:petT};
}
//←petDesenharLembranca
function petDesenharLembranca(x){
  var m = petLembrancaRecente;
  if(!m || !petData || m.pet !== petData.ativo) return false;
  var idade = petT - m.t;
  if(idade < 45 || idade > 270){ if(idade > 270 || idade < 0) petLembrancaRecente = null; return false; }
  var simbolos = {comer:'♡', banho:'✧', carinho:'♥', brincar:'♪'};
  var p = petAtivo(), k = petRecepcaoJeito(petData.ativo, p && p.cfg);
  var cor = k === 'lirika' ? '#54ae70' : k === 'pati' ? '#5b8be5' : '#e858a5';
  x.save(); x.globalAlpha = Math.min(.65, (270 - idade) / 90);
  x.font = '15px sans-serif'; x.textAlign = 'center'; x.fillStyle = cor;
  x.fillText(simbolos[m.acao] || '✦', PET_X - 28, PET_FLOOR - 54 - Math.sin(idade * .04) * 3);
  x.restore();
  return true;
}
//←petVontadeComidas
function petVontadeComidas(){   // só o que dá para oferecer agora sem gastar estrelas
  var inv = petData && petData.inv || {}, ok = [];
  PET_FOOD.forEach(function(it){
    var k = it[0];
    if(PET_SPECIAL[k]) return;
    if((inv[k] || 0) > 0 || (it[2] === 0 && !(it[3] && petRecLeft(k, it[3]) > 0))) ok.push(k);
  });
  return ok;
}
//←petVontadeEscolher
function petVontadeEscolher(p){
  var comidas = p.fome < 85 ? petVontadeComidas() : [], op = [];
  var sorteia = function(l){ return l[Math.floor(Math.random() * l.length)]; };
  if(p.fome < 50 && comidas.length) return {k:'comer', item:sorteia(comidas)};
  if(p.higiene < 50) return {k:'banho'};
  if(p.energia < 30) return {k:'dormir'};
  if(p.humor < 50) op.push('carinho', 'carinho');
  if(comidas.length) op.push('comer');
  if(p.higiene < 80) op.push('banho');
  if(p.energia >= 15 && petRecLeft('brincar', PET_PLAY_CD) <= 0) op.push('brincar');
  if(p.energia >= 10 && petRecLeft('cantar', PET_SING_CD) <= 0) op.push('cantar');
  op.push('carinho', 'falar');
  var k = sorteia(op);
  return k === 'comer' ? {k:'comer', item:sorteia(comidas)} : {k:k};
}
//←petVontadeTick
function petVontadeTick(p){
  var agora = Date.now();
  if(!p || p.dorme){ petVontade = null; return; }
  if(petVontade && (agora > petVontade.fim || petVontade.pet !== petData.ativo)){
    petVontade = null; petVontadeProx = agora + 2e4;
  }
  if(petVontade || petAnim || petGame || petView !== 'room') return;
  if(!petVontadeProx){ petVontadeProx = agora + 6e3; return; }   // primeiro pedido logo após entrar
  if(agora < petVontadeProx) return;
  var v = petVontadeEscolher(p);
  v.ini = agora; v.fim = agora + 7e4; v.pet = petData.ativo;
  petVontade = v;
}
//←petVontadeAtender
function petVontadeAtender(acao, item){
  var v = petVontade, p = petAtivo();
  if(!v || !p || v.k !== acao || (acao === 'comer' && v.item !== item)) return false;
  petVontade = null; petVontadeFeitas++;
  petVontadeProx = Date.now() + 25e3 + Math.random() * 25e3;
  p.humor = petClamp(p.humor + 8);
  ['💖', '💕', '✨'].forEach(function(s, i){ petFx.push({x:PET_X - 16 + i * 16, y:PET_FLOOR - 76 - i * 6, t:0, s:s}); });
  petSmile = Math.max(petSmile, 70); petHop = 20;
  petSay('💭 ' + tr('Vontade realizada!') + ' 💖');
  [988, 1319, 1568].forEach(function(f, i){ beep(f, .08, 'triangle', .035, i * .08); });
  petSave(true); if(petOpen) petUI();
  return true;
}
//←petVontadeTexto
function petVontadeTexto(v){
  var nome = v.k === 'comer' ? tr((petFind(PET_FOOD, v.item) || [0, ''])[1]) : '';
  return tr(PET_VONTADE_TXT[v.k]).split('{i}').join(nome);
}
//←petVontadeDesenhar
function petVontadeDesenhar(x, p){
  petVontadeTick(p);
  var v = petVontade; if(!v) return false;
  var agora = Date.now(), al = Math.min(1, (agora - v.ini) / 400, (v.fim - agora) / 600);
  if(al <= 0) return false;
  var emo = v.k === 'comer' ? (PET_COMIDA_EMO[v.item] || '🍙') : PET_VONTADE_EMO[v.k];
  var txt = petVontadeTexto(v);
  x.save(); x.globalAlpha = al;
  x.font = '800 10px "M PLUS Rounded 1c",sans-serif';
  while(txt.length > 4 && x.measureText(txt).width > 96) txt = txt.slice(0, -2) + '…';
  var tw = x.measureText(txt).width, w = tw + 36, h = 24;
  var bob = Math.sin(petT * .06) * 2;
  var cx = Math.max(w / 2 + 4, Math.min(356 - w / 2, PET_X + 26)), cy = PET_FLOOR - 104 + bob;
  var l = cx - w / 2, t = cy - h / 2;
  // Nuvem de pensamento em formas chapadas (mesmo jeito dos desenhos do camarim).
  var nuvem = function(dx, dy, cor){
    x.fillStyle = cor;
    x.beginPath(); x.roundRect(l + dx, t + dy, w, h, 12); x.fill();
    [[.28, 5], [.55, 7], [.8, 5]].forEach(function(b){ x.beginPath(); x.arc(l + dx + w * b[0], t + dy + 2, b[1], 0, 7); x.fill(); });
    x.beginPath(); x.arc(PET_X + 12 + dx, t + h + 8 + dy, 4, 0, 7); x.fill();
    x.beginPath(); x.arc(PET_X + 6 + dx, t + h + 17 + dy, 2.5, 0, 7); x.fill();
  };
  nuvem(0, 2, 'rgba(123,63,240,.18)');
  nuvem(0, 0, '#fff');
  x.textAlign = 'left'; x.textBaseline = 'middle';
  x.font = '13px sans-serif'; x.fillStyle = '#000'; x.fillText(emo, l + 8, cy + 1);
  x.font = '800 10px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = '#7b3ff0'; x.fillText(txt, l + 27, cy + 1);
  x.restore();
  return true;
}
//←petPreferenciaAtividade
// Afinidade visual por atividade, sem bônus de jogo ou novo estado persistido.
function petPreferenciaAtividade(k, cfg, atividade){
  k = petRecepcaoJeito(k, cfg);
  return k === 'tsu' ? atividade === 'brincar' :
    k === 'lirika' ? (atividade === 'carinho' || atividade === 'descanso') :
    (atividade === 'comer' || atividade === 'explorar');
}
//←petPreferenciaCelebrar
function petPreferenciaCelebrar(atividade){
  var k = petData && petData.ativo, p = petAtivo();
  if(!k || !petPreferenciaAtividade(k, p && p.cfg, atividade)) return false;
  var jeito = petRecepcaoJeito(k, p && p.cfg);
  petFx.push({x:PET_X + 27,y:PET_FLOOR - 89,t:0,
    s:jeito === 'tsu' ? '🌟' : jeito === 'lirika' ? '💚' : '✧'});
  petSmile = Math.max(petSmile, 35);
  return true;
}
//←petCuidadoReagir
function petCuidadoReagir(acao){
  petLembrarCuidado(acao);
  var k = petData && petData.ativo, cfg = k === 'meu' && petAtivo() ? petAtivo().cfg : null;
  if(k === 'meu') k = petRecepcaoJeito(k, cfg);
  var emotes = {
    tsu: {comer:['😋','💜'], banho:['🫧','✨'], carinho:['💕','✦']},
    lirika: {comer:['🍡'], banho:['🫧','💚'], carinho:['💚']},
    pati: {comer:['⭐','😋'], banho:['💦','✧'], carinho:['💙','✧']}
  };
  var lista = emotes[k] && emotes[k][acao] || ['✨'];
  for(var i = 0; i < lista.length; i++)
    petFx.push({x:PET_X + (i ? 19 : -12), y:PET_FLOOR - 72 - (i ? 8 : 0), t:0, s:lista[i]});
  petPreferenciaCelebrar(acao);
}
//←petDrawExtras
function petDrawExtras(x, p){
  // Noite: quarto escurece enquanto o pet dorme
  if(p.dorme){
    x.fillStyle = 'rgba(28,14,72,.55)'; x.fillRect(0, 0, 360, 220);
    x.font = '22px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText('🌙', 322, 40);
    x.fillStyle = '#fff7c2';
    for(var s = 0; s < 6; s++){ x.globalAlpha = .4 + .6 * Math.abs(Math.sin(petT * .03 + s * 2)); x.fillRect(180 + s * 22, 20 + (s * 37 % 30), 2, 2); }
    x.globalAlpha = 1;
    x.font = '800 13px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'center'; x.fillStyle = '#e9dcff';
    for(var z = 0; z < 3; z++){ var zt = (petT * .5 + z * 40) % 120; x.globalAlpha = Math.max(0, 1 - zt / 120); x.fillText('Z', PET_X + 22 + zt * .25, PET_FLOOR - 50 - zt * .4); }
    x.globalAlpha = 1;
  }

  if(petAnim){
    var a = petAnim; a.t+=petDrawDelta;
    if(a.k === 'comer'){
      var bite = Math.min(1, a.t / 90);
      if(Math.floor(a.t/22)>Math.floor((a.t-petDrawDelta)/22)) petHop = 20;
      petSmile = 40;
      if(bite < 1) petDrawItem(x, a.item, PET_X - 42, PET_FLOOR - 30, 1.9 * (1 - bite * .6));
      x.fillStyle = '#f5d9a8';
      for(var c = 0; c < 4; c++) if((a.t + c * 7) % 28 < 14) x.fillRect(PET_X - 30 + c * 5, PET_FLOOR - 12 + ((a.t + c * 7) % 14), 2, 2);
      if(a.t >= 95){ petAnim = null; petCuidadoReagir('comer'); petSay(tr('Que delícia!')); petVontadeAtender('comer', a.item); }
    } else if(a.k === 'banho'){
      for(var i = 0; i < 16; i++){
        var bx = PET_X + Math.sin(i * 2.1 + a.t * .05) * 32, by = PET_FLOOR - 8 - ((a.t * 1.2 + i * 17) % 75), r = 2.5 + (i % 3) * 1.8;
        x.fillStyle = a.espuma ? ['rgba(255,214,236,.75)', 'rgba(214,236,255,.75)', 'rgba(255,255,255,.85)'][i % 3] : 'rgba(255,255,255,.7)';
        x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
        x.strokeStyle = 'rgba(123,63,240,.25)'; x.lineWidth = .8; x.stroke();
      }
      if(a.espuma){
        x.fillStyle = 'rgba(255,255,255,.92)';
        [[-12, 0, 8], [0, -4, 10], [12, 0, 8], [-5, -10, 6], [7, -9, 6]].forEach(function(f){ x.beginPath(); x.arc(PET_X + f[0], PET_FLOOR - 52 + f[1], f[2], 0, 7); x.fill(); });
      }
      if(Math.floor(a.t/40)>Math.floor((a.t-petDrawDelta)/40)) petHop = 20;
      if(a.t >= 150){ petAnim = null; petCuidadoReagir('banho'); petVontadeAtender('banho'); }
    } else if(a.k === 'brincar'){
      var u = .5 - .5 * Math.cos(a.t * .045);
      var sx = 120 + (PET_X - 150) * u, sy = PET_FLOOR - 28 - Math.abs(Math.sin(a.t * .09)) * 55;
      petEstrelaBrinquedo(x, sx, sy, a.t * .15, 1);
      if(u > .9 && petHop === 0) petHop = 20;
      petSmile = 40;
      if(a.t >= 210){ petAnim = null; petLembrarCuidado('brincar'); petFx.push({ x:PET_X, y:PET_FLOOR - 70, t:0, s:'🎵' }); petPreferenciaCelebrar('brincar'); petVontadeAtender('brincar'); }
    } else if(a.k === 'truque'){
      petSmile = 40;
      if(a.tipo === 'estrelinha' || petLifeMovimentoReduzido()){
        for(var e2 = 0; e2 < 7; e2++){ var ang = e2 / 7 * Math.PI * 2 + a.t * .04, rr2 = 34 + Math.sin(a.t * .08 + e2) * 6;
          x.fillStyle = ['#ffe14d', '#ff6fb5', '#b6ff3b', '#9b6bff'][e2 % 4]; x.globalAlpha = Math.max(0, Math.min(1, (110 - a.t) / 30));
          x.font = '14px sans-serif'; x.textAlign = 'center'; x.fillText('✦', PET_X + Math.cos(ang) * rr2, PET_FLOOR - 40 + Math.sin(ang) * rr2 * .55); }
        x.globalAlpha = 1;
      }
      if(a.t >= 110){ petAnim = null; petFx.push({ x:PET_X, y:PET_FLOOR - 74, t:0, s:a.emo }); }
    } else if(a.k === 'cantar'){
      petSingFrame(x, a);   // show do 🎤 Cantar (sons do camarim)
    }
  }

  // Mensagem curta no topo do camarim
  if(petMsg){
    petMsg.t+=petDrawDelta;
    var al = petMsg.t < 150 ? 1 : Math.max(0, 1 - (petMsg.t - 150) / 30);
    x.globalAlpha = al;
    x.font = '800 12px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'center';
    var w = x.measureText(petMsg.s).width + 22;
    x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.moveTo(180 - w / 2 + 11, 36); x.arcTo(180 + w / 2, 36, 180 + w / 2, 60, 11); x.arcTo(180 + w / 2, 60, 180 - w / 2, 60, 11); x.arcTo(180 - w / 2, 60, 180 - w / 2, 36, 11); x.arcTo(180 - w / 2, 36, 180 + w / 2, 36, 11); x.closePath(); x.fill();
    x.fillStyle = '#7b3ff0'; x.fillText(petMsg.s, 180, 52);
    x.globalAlpha = 1;
    if(petMsg.t > 180) petMsg = null;
  }
}
//←petMakePhoto
function petMakePhoto(){
  var p = petAtivo(); if(!p) return null;
  petTick();
  var S = 2, W2 = 400, H2 = 430, c2 = document.createElement('canvas');
  c2.width = W2 * S; c2.height = H2 * S;
  var x = c2.getContext('2d'); x.scale(S, S);
  var mood = petMood(p), stick = PET_STICK[mood[1]] || PET_STICK['Tranquilo'], ac = petColor(petData.ativo);
  function fit(text, maxW, size, weight){ do { x.font = weight + ' ' + size + 'px "M PLUS Rounded 1c",sans-serif'; size--; } while(x.measureText(text).width > maxW && size > 11); }

  // 1. Papel da polaroid com bolinhas bem suaves
  x.fillStyle = '#fffafd'; x.fillRect(0, 0, W2, H2);
  x.fillStyle = 'rgba(255,111,181,.07)';
  for(var dy = 12; dy < H2; dy += 18) for(var dx = (dy / 18 % 2) * 9 + 6; dx < W2; dx += 18){ x.beginPath(); x.arc(dx, dy, 1.6, 0, 7); x.fill(); }
  petPhFrameDraw(x, W2, H2, 'papel');   // molduras Oshi e Estágio (Foto 2.0)

  // 2. Foto: o camarim em alta resolução (redesenha o fundo em 2x e devolve o normal)
  var od = petDpr; petDpr = 2; petMakeBg(); var bg = petBg; petDpr = od; petBg = null;
  x.save();
  x.beginPath(); x.rect(20, 20, 360, 220); x.clip();
  x.drawImage(bg, 20, 20, 360, 220);
  x.translate(20, 20);

  // Personagem ativo (sorrindo, ou tranquilo se o pet estiver dormindo)
  petCharFoto(x, 78, PET_FLOOR - 44 * 2.4, 2.4, function(){   // contorno suave + pose e expressão (Foto 2.0)
    charPose = petPhPose;
    drawChar(CH[sel], 0, 0, 0, petPhExprVal(p.dorme ? 0 : 2));
  });

  // Pet com sombra
  x.fillStyle = 'rgba(80,30,120,.18)'; x.beginPath(); x.ellipse(PET_X, PET_FLOOR + 2, 26, 5, 0, 0, 7); x.fill();
  drawPet(x, petType(petData.ativo), PET_X, PET_FLOOR - 12 * PET_SC, PET_SC, 0, petEx(p, true));
  petDrawDirt(x, p, PET_X, PET_FLOOR - 12 * PET_SC);
  petTemaFoto(x);   // tema ligado aparece na foto (V2.1)

  // Noite, se estiver dormindo
  if(p.dorme){
    x.fillStyle = 'rgba(28,14,72,.5)'; x.fillRect(0, 0, 360, 220);
    x.font = '22px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText('🌙', 322, 40);
    x.font = '800 13px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = '#e9dcff';
    x.fillText('Z', PET_X + 24, PET_FLOOR - 52); x.fillText('Z', PET_X + 33, PET_FLOOR - 66);
  }

  // Balão de humor e adesivos espalhados
  x.textAlign = 'center'; x.fillStyle = '#000';
  x.font = '22px sans-serif'; x.fillText(mood[0], PET_X + 4, PET_FLOOR - 68);
  [[28, 42, -.25, 0], [196, 38, .18, 1], [338, 196, .22, 2], [168, 204, -.12, 3]].forEach(function(s){
    x.save(); x.translate(s[0], s[1]); x.rotate(s[2]); x.font = '20px sans-serif'; x.fillText(stick[s[3]], 0, 0); x.restore();
  });

  // Vinheta rosada de "flash"
  var vg = x.createRadialGradient(180, 110, 70, 180, 110, 240);
  vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(255,190,225,.32)');
  x.fillStyle = vg; x.fillRect(0, 0, 360, 220);
  x.restore();
  x.strokeStyle = 'rgba(18,54,94,.08)'; x.lineWidth = 1; x.strokeRect(20.5, 20.5, 359, 219);

  // 3. Fita adesiva (washi tape) na cor do pet
  x.save(); x.translate(200, 16); x.rotate(-.05);
  x.globalAlpha = .6; x.fillStyle = ac; x.fillRect(-58, -11, 116, 22);
  x.globalAlpha = .35; x.fillStyle = '#fff'; for(var tp = -50; tp < 58; tp += 14) x.fillRect(tp, -11, 6, 22);
  x.restore(); x.globalAlpha = 1;
  petPhFrameDraw(x, W2, H2, 'topo');   // selo de estágio / etiqueta do Oshi (Foto 2.0)

  // 4. Textos (Nome do Pet + Nome de Idol digitado pelo jogador)
  var nomeJogador = ($('nick') && $('nick').value.trim()) || nick || CH[sel].n;
  var title = petEmo(petData.ativo) + ' ' + p.nome + ' & ' + nomeJogador;
  x.textAlign = 'center'; x.fillStyle = '#12365e';
  fit(title, 340, 26, 800); x.fillText(title, 200, 280);
  x.fillStyle = '#ff6fb5'; x.font = '700 17px "M PLUS Rounded 1c",sans-serif';
  x.fillText(mood[0] + ' ' + tr(mood[1]), 200, 307);

  // Mini barras das necessidades
  PET_NEEDS.forEach(function(n, i){
    var bx = 40 + i * 82, v = Math.round(p[n[0]]);
    x.font = '13px sans-serif'; x.textAlign = 'left'; x.fillText(n[1], bx, 337);
    x.fillStyle = '#eef0f6'; x.beginPath(); x.roundRect ? x.roundRect(bx + 19, 328, 52, 8, 4) : x.rect(bx + 19, 328, 52, 8); x.fill();
    x.fillStyle = n[3]; x.beginPath(); x.roundRect ? x.roundRect(bx + 19, 328, Math.max(4, 52 * v / 100), 8, 4) : x.rect(bx + 19, 328, 52 * v / 100, 8); x.fill();
  });

  // Data e adesivos na margem
  var loc = { pt:'pt-BR', en:'en-US', es:'es-ES', th:'th-TH', ja:'ja-JP' }[LANG] || 'pt-BR';
  x.textAlign = 'center'; x.fillStyle = '#94a3b8'; x.font = '600 12px "M PLUS Rounded 1c",sans-serif';
  x.fillText(new Date().toLocaleDateString(loc, { day:'2-digit', month:'2-digit', year:'numeric' }), 200, 368);
  x.font = '22px sans-serif';
  x.textAlign = 'left'; x.fillText(stick[4], 26, 392); x.fillText('🐾', 26, 300);
  x.textAlign = 'right'; x.fillText('🫰', 374, 392); x.fillText('🐾', 374, 300);
  var nTruq = petTruquesSabe(p).length;   // 30/11: quantos truques ele sabe, no canto da polaroid
  if(nTruq){ x.font = '800 11px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = '#7b3ff0'; x.textAlign = 'right'; x.fillText('🎩 ' + petTruqueTxt('sabe', {n:nTruq}), 374, 368); }

  // Marca d'água
  x.textAlign = 'center'; x.fillStyle = '#94a3b8'; x.font = '500 11px "M PLUS Rounded 1c",sans-serif';
  x.fillText('🌷 TsuLiPa⭐World · Backstage⭐Pet!', 200, 414);

  return (window.twMarcaPng?window.twMarcaPng(c2):c2.toDataURL('image/png'));
}
//←petDevUI
function petDevUI(){
  var box = $('petDev'); if(!box) return;
  var on = !$('tstw').hidden && !!petData;
  box.hidden = !on;
  if(!on || box.children.length) return;
  [['st', '+100 ★'], ['h6', '⏩ +6h'], ['gift', '🎁 Presente'], ['meu', '🔓 Center'], ['reset', '🔄 Recomeçar']].forEach(function(b){
    var e = document.createElement('button'); e.type = 'button'; e.dataset.d = b[0]; e.textContent = b[1]; box.appendChild(e);
  });
}
//←petColor
function petColor(k){ return k === 'meu' ? petType('meu').cor : PET_SP[k].cor; }
//←petMeuLiberado
function petMeuLiberado(){ return best >= PET_MEU_RANK || petDevUnlock; }
//←petShow
function petShow(){
  if(!petData && petView === 'room') petView = 'col';
  $('petAdopt').hidden = petView !== 'col';
  $('petMake').hidden = petView !== 'make';
  $('petRoom').hidden = petView !== 'room';
  petLifeUI();
  if(petView !== 'room') petLifePose = '';
  petLifePoseUI();
  if(petView === 'col') petBuildPick();
  else if(petView === 'make') petMakeUI();
  else { petFitCanvas(); petUI(); }
}
//←petBuildPick
function petBuildPick(){
  var box = $('petPick'), first = !petData;
  box.innerHTML = '';
  $('petPickTxt').textContent = tr(first ? 'Escolha seu primeiro pet. O primeiro é presente!' : 'Seus pets: toque para trocar ou adotar outro.');
  $('petBack').hidden = first;
  $('petMkEdit').hidden = !(petData && petData.pets.meu);
  $('petPickMsg').hidden = true;
  PET_OFF.concat('meu').forEach(function(k){
    var own = !!(petData && petData.pets[k]);
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k;
    var c = document.createElement('canvas'); c.width = 144; c.height = 120; b.appendChild(c);
    var nm = document.createElement('b'), st = document.createElement('small');
    nm.textContent = own ? petData.pets[k].nome : (k === 'meu' ? tr('Meu Pet') : PET_SP[k].n);
    if(k === 'meu' && !own && !petMeuLiberado()){ st.textContent = '🔒 Center'; b.classList.add('lock'); }
    else if(own) st.textContent = petData.ativo === k ? '✓ ' + tr('Ativo') : tr('Usar');
    else if(k === 'meu') st.textContent = '✨ ' + tr('Criar');
    else st.textContent = first ? tr('Grátis') : '★ ' + PET_PRICE;
    if(own && petData.ativo === k) b.classList.add('on');
    b.appendChild(nm); b.appendChild(st); box.appendChild(b);
  });
  if(first){ if(PET_OFF.indexOf(petEsc) < 0) petEsc = 'tsu'; }
  else petEsc = '';   // na coleção, nada vem pré-selecionado para compra
  petMarkPick();
}
//←petMarkPick
function petMarkPick(){
  var first = !petData;
  [].forEach.call($('petPick').children, function(b){ b.setAttribute('aria-pressed', b.dataset.k === petEsc); });
  $('petPickForm').hidden = !petEsc;
  $('petGo').textContent = tr('ADOTAR') + (first ? '' : ' ★' + PET_PRICE);
  $('petGo').disabled = !first && starT < PET_PRICE;
}
//←petPickMsg
function petPickMsg(s){ var m = $('petPickMsg'); m.textContent = s; m.hidden = false; }
//←petAdopt
function petAdopt(){
  var k = petEsc, first = !petData;
  if(PET_OFF.indexOf(k) < 0 || (!first && petData.pets[k])) return;
  return petPay(first ? 0 : PET_PRICE).then(function(ok){
    if(!ok){petPickMsg(tr('Estrelas insuficientes'));beep(220,.15,'square',.04);return;}
  var nm = ($('petName').value || '').trim().slice(0, 12) || PET_SP[k].n, now = Date.now();
  if(first){ petData = { v:1, ativo:k, donos:[], pets:{} }; petNormalize(); }
  else petTick();   // fecha a conta do pet que estava ativo antes de trocar
  petData.pets[k] = { nome:nm, fome:80, energia:80, humor:90, higiene:85, t:now, nasc:now };
  petData.donos.push(k); petData.ativo = k;
  $('petName').value = ''; petEsc = '';
  petSave(true);
  if(sfx.card) sfx.card();
  petView = 'room'; petShow();
  petFx.push({ x:PET_X, y:PET_FLOOR - 70, t:0, s:'🎉' });
  });
}
//←petSwitch
function petSwitch(k){   // os pets que não estão ativos "descansam" e não perdem pontos
  if(!petData || !petData.pets[k]) return;
  if(petData.ativo !== k){
    petLifePose = '';petLifePoseOrigem = null;petLifePetPerto = 0;
    petTick();
    petData.ativo = k; petData.pets[k].t = Date.now();
    petAnim = null; petMenuK = ''; petEmote = null; petLembrancaRecente = null;
    petSave(true);
    petSay(petEmo(k) + ' ' + petData.pets[k].nome + '!');
  }
  petView = 'room'; petShow();
}
//←petDrawPick
function petDrawPick(){
  [].forEach.call($('petPick').children, function(b){
    var c = b.firstChild, x = c.getContext('2d'), k = b.dataset.k;
    x.clearRect(0, 0, 144, 120);
    if(k === 'meu' && !(petData && petData.pets.meu)){
      if(!petMeuLiberado()){   // silhueta misteriosa
        x.save(); x.translate(72, 62 + Math.sin(petT * .08) * 3.5); x.scale(2.6, 2.6);
        x.fillStyle = 'rgba(123,63,240,.28)';
        x.beginPath(); x.moveTo(-11, -4); x.lineTo(-10, -16); x.lineTo(-2, -9); x.fill();
        x.beginPath(); x.moveTo(11, -4); x.lineTo(10, -16); x.lineTo(2, -9); x.fill();
        x.beginPath(); x.ellipse(0, 0, 12, 11, 0, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '800 12px sans-serif'; x.textAlign = 'center'; x.fillText('?', 0, 4.5);
        x.restore(); return;
      }
      drawPet(x, PET_MK_DEF, 72, 62, 2.6, petT + 60); return;
    }
    drawPet(x, petType(k), 72, 62, 2.6, petT + (k === 'lirika' ? 20 : k === 'pati' ? 40 : 0));
  });
}
//←petMkOpen
function petMkOpen(){
  var cur = petData && petData.pets.meu;
  petMk = JSON.parse(JSON.stringify((cur && cur.cfg) || PET_MK_DEF));
  $('petMkName').value = cur ? cur.nome : '';
  $('petMkSave').textContent = tr(cur ? 'SALVAR' : 'CRIAR');
  petView = 'make'; petShow();
}
//←petDressMenuUI
function petDressMenuUI(m, p){
  petData.roupas = petData.roupas || { '': 1 };
  var isMeu = (petData.ativo === 'meu' && p.cfg);
  var curAcc = isMeu ? (p.cfg.acc || '') : (p.acc || '');
  var curBoch = isMeu ? !!p.cfg.bochecha : !!p.bochecha;
  m.hidden = false;
  m.innerHTML = PET_WARDROBE.map(function(it){
    var k = it[0], own = (k === '' || !!petData.roupas[k]);
    var eq = (k === 'bochecha') ? curBoch : (curAcc === k);
    var lock = !own && it[4];   // item de estágio ainda não conquistado (V2.1)
    var tag = own ? (eq ? '✓ ' + tr('Ativo') : tr('Usar')) : lock ? '🔒 ' + tr(PET_STAGES[it[4]][1]) : ('★ ' + it[3]);
    var off = lock || (!own && starT < it[3]);
    return '<button type="button" data-k="' + k + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + eq + '">' +
           '<span style="font-size:20px;line-height:1.2">' + it[1] + '</span>' +
           '<b>' + escHtml(tr(it[2])) + '</b><em>' + tag + '</em></button>';
  }).join('');
}
//←petDressClick
function petDressClick(k){
  var p=petAtivo();if(!p||!petData)return;
  var it=petFind(PET_WARDROBE,k);if(!it)return;
  petData.roupas=petData.roupas||{'':1};
  var comprar=k!==''&&!petData.roupas[k];if(comprar&&it[4])return;
  return petPay(comprar ? it[3] : 0).then(function(ok){
    if(!ok){petSay(tr('Estrelas insuficientes'));beep(220,.15,'square',.04);return;}
    if(comprar){petData.roupas[k]=1;if(sfx.card)sfx.card();}
    else beep(988,.05,'triangle',.04);
    var isMeu=(petData.ativo==='meu'&&p.cfg);
    if(k==='bochecha'){
      if(isMeu)p.cfg.bochecha=!p.cfg.bochecha;
      else p.bochecha=!p.bochecha;
    }else{
      if(isMeu)p.cfg.acc=(p.cfg.acc===k?'':k);
      else p.acc=(p.acc===k?'':k);
    }
    petHop=16;petSmile=45;petSave(true);petUI();
  });
}
//←petMakeUI
function petMakeUI(){
  var box = $('petMkOpts'); box.innerHTML = '';
  var jaAdotado = !!(petData && petData.pets && petData.pets.meu);
  function grp(label, html){ var d = document.createElement('div'); d.className = 'grp'; d.innerHTML = '<span>' + escHtml(tr(label)) + '</span>' + html; box.appendChild(d); }
  function chips(campo, lista){ return lista.map(function(o){ return '<button type="button" data-f="' + campo + '" data-v="' + o[0] + '" aria-pressed="' + (petMk[campo] === o[0]) + '">' + o[1] + ' ' + escHtml(tr(o[2])) + '</button>'; }).join(''); }
  // Só deixa escolher Orelhas e Cor ANTES de adotar; depois de adotado, a cor e espécie são fixas!
  if(!jaAdotado){
    grp('Orelhas', chips('orelha', PET_MK.orelha));
    grp('Cor', PET_MK.cor.map(function(c){ return '<button type="button" class="sw2" data-f="cor" data-v="' + c + '" aria-pressed="' + (petMk.cor === c) + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join(''));
  }
  grp('Olhos', chips('olhos', PET_MK.olhos));
  grp('Bochechas', '<button type="button" data-f="bochecha" data-v="1" aria-pressed="' + !!petMk.bochecha + '">🌸 ' + escHtml(tr('Sim')) + '</button><button type="button" data-f="bochecha" data-v="0" aria-pressed="' + !petMk.bochecha + '">' + escHtml(tr('Não')) + '</button>');
  grp('Acessório', chips('acc', PET_MK.acc));
  if(!jaAdotado || !(petData.pets.meu.cfg && petData.pets.meu.cfg.pers)) grp('Personalidade', chips('pers', PET_MK.pers));
}
//←petDrawMake
function petDrawMake(){
  var c = $('petMkCv'), x = c.getContext('2d');
  x.clearRect(0, 0, 300, 200);
  var gr = x.createRadialGradient(150, 100, 10, 150, 100, 110);
  gr.addColorStop(0, 'rgba(255,200,235,.7)'); gr.addColorStop(1, 'rgba(255,200,235,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 300, 200);
  x.fillStyle = 'rgba(123,63,240,.15)'; x.beginPath(); x.ellipse(150, 168, 56, 10, 0, 0, 7); x.fill();
  if(petMk) drawPet(x, petMk, 150, 100, 4.2, petT);
}
//←petEx
// ex: 'amor' (carinho), 'feliz' (brincar/banho), 'nhac' (comendo), 'sono', 'choro' (fome ou saudade)
function petEx(p, foto){
  if(!foto){
    if(petAnim) return petAnim.k === 'comer' ? 'nhac' : 'feliz';
    if(petLove > 0) return 'amor';
  }
  if(p.dorme || p.energia < 25) return 'sono';
  if(p.fome < 25 || p.humor < 25) return 'choro';
  if(!foto && petCharT > 0) return 'feliz';
  return null;
}
//←petDrawDirt
function petDrawDirt(x, p, cx, cy){   // sujeirinha e "cheirinho" quando a higiene está baixa
  if(!p || p.higiene >= 25) return;
  x.save(); x.translate(cx, cy); x.scale(PET_SC, PET_SC);
  x.fillStyle = 'rgba(120,80,40,.55)';
  [[-6, 4, 1.6], [5, 6, 1.3], [-1, 8, 1.1], [8, -3, 1.2], [-8, -2, .9]].forEach(function(d){ x.beginPath(); x.arc(d[0], d[1], d[2], 0, 7); x.fill(); });
  x.strokeStyle = 'rgba(132,204,22,.6)'; x.lineWidth = .8; x.lineCap = 'round';
  [-14, 14].forEach(function(sx, i){ var o = Math.sin(petT * .08 + i) * 1.5;
    x.beginPath(); x.moveTo(sx, -2); x.quadraticCurveTo(sx + 2, -6 + o, sx, -9); x.quadraticCurveTo(sx - 2, -12 + o, sx, -15); x.stroke(); });
  x.restore();
}
//←petCharTap
function petCharTap(){
  if(petCharT > 0) return;
  petCharT = 24; petSmile = 50;
  var p = petAtivo(), acordado = !!(p && !p.dorme);
  petEmote = { s:PET_EMOTES[Math.floor(Math.random() * PET_EMOTES.length)], t:0,
    toqueIdol:acordado && !petAnim };
  // Chu pula; Koali e Pucchi respondem com gestos suaves no mesmo Canvas.
  if(acordado && petRecepcaoJeito(petData.ativo, p.cfg) === 'tsu') petHop = 20;
  petCharVoice();
}
//←petDrawEmote
function petDrawEmote(x){
  if(!petEmote) return;
  var e = petEmote; e.t+=petDrawDelta;
  x.globalAlpha = e.t < 70 ? 1 : Math.max(0, 1 - (e.t - 70) / 20);
  x.font = '800 12px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'center';
  var w = x.measureText(e.s).width + 18, bx = 114, by = PET_FLOOR - 124 - Math.min(6, e.t * .4);
  x.fillStyle = 'rgba(255,255,255,.95)';
  x.beginPath(); x.moveTo(bx - w / 2 + 9, by - 11); x.arcTo(bx + w / 2, by - 11, bx + w / 2, by + 9, 9); x.arcTo(bx + w / 2, by + 9, bx - w / 2, by + 9, 9);
  x.lineTo(bx + 4, by + 9); x.lineTo(bx, by + 15); x.lineTo(bx - 4, by + 9);
  x.arcTo(bx - w / 2, by + 9, bx - w / 2, by - 11, 9); x.arcTo(bx - w / 2, by - 11, bx + w / 2, by - 11, 9); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(255,111,181,.6)'; x.lineWidth = 1.2; x.stroke();
  x.fillStyle = '#7b3ff0'; x.fillText(e.s, bx, by + 3.5);
  x.globalAlpha = 1;
  if(e.t > 90) petEmote = null;
}
//←petDrawDecor
function petDrawDecor(x){
  if(!petData || !petData.decor) return;
  PET_DECOR.forEach(function(it){
    var k = it[0], im = petDecorImgs[k];
    if(!petData.decor[k] || !im || !im.complete || !im.naturalWidth) return;
    var pos = petArrumoQuadro(it), px = pos[0], py = pos[1], w = it[5], h = it[6], st = it[7];
    x.save(); x.translate(px + w / 2, py + h / 2); x.rotate(it[8]);
    x.shadowColor = 'rgba(80,30,120,.28)'; x.shadowBlur = 4; x.shadowOffsetY = 2;
    if(st === 'polaroid'){ x.fillStyle = '#fff'; x.fillRect(-w / 2 - 2.5, -h / 2 - 2.5, w + 5, h + 9); }
    else if(st === 'quadro'){ x.fillStyle = '#f4c96b'; x.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6); }
    else { x.fillStyle = '#fff'; x.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2); }
    x.shadowColor = 'transparent';
    if(st === 'quadro'){
      x.fillStyle='#ffe2a8';x.fillRect(-w/2-2.5,-h/2-2.5,w+5,1);
      x.fillStyle='#b57d54';x.fillRect(-w/2-2.5,h/2+1.5,w+5,1);
      x.fillStyle = '#c8963e'; x.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2); }
    x.drawImage(im, -w / 2, -h / 2, w, h);
    if(st === 'poster'){   // fitas nos cantos
      x.fillStyle = 'rgba(255,111,181,.55)';
      x.save(); x.translate(-w / 2 + 2, -h / 2 + 1); x.rotate(-.6); x.fillRect(-5, -2, 10, 4); x.restore();
      x.save(); x.translate(w / 2 - 2, -h / 2 + 1); x.rotate(.6); x.fillRect(-5, -2, 10, 4); x.restore();
    } else if(st === 'polaroid'){   // alfinete
      x.fillStyle = '#ff6fb5'; x.beginPath(); x.arc(0, -h / 2 - 1, 1.8, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(-.5, -h / 2 - 1.6, .6, 0, 7); x.fill();
    }
    x.restore();
  });
}
//←petDecorCenaTexto
function petDecorCenaTexto(){
  var textos={
    pt:['Cochilar na almofada do sofá','Brincar perto da mesa','Encerrar a cena'],
    en:['Nap on the sofa cushion','Play by the table','End the scene'],
    es:['Dormir en el cojín del sofá','Jugar junto a la mesa','Terminar la escena'],
    id:['Tidur di bantal sofa','Bermain dekat meja','Akhiri adegan'],
    th:['งีบบนเบาะโซฟา','เล่นข้างโต๊ะ','จบฉาก'],
    ja:['ソファのクッションでお昼寝','テーブルの横で遊ぶ','シーンを終える']
  };
  return textos[LANG]||textos.pt;
}
//←petDecorMenuUI
function petDecorMenuUI(m){
  var d = petData.decor || {};
  m.hidden = false;
  if(petArrumando){
    var undo = {pt:'Desfazer último movimento',en:'Undo last move',es:'Deshacer último movimiento',id:'Urungkan gerakan terakhir',th:'เลิกทำการย้ายล่าสุด',ja:'最後の移動を元に戻す'};
    m.innerHTML = '<p class="petarrumo-dica">✋ ' + escHtml(tr('Arraste os móveis pelo chão e os quadros pela parede.')) + '</p>' +
      '<button type="button" data-k="arrumar-pronto">✅ <b>' + escHtml(tr('Pronto, arrumado!')) + '</b></button>' +
      '<button type="button" data-k="arrumar-desfazer"' + (petArrumoAnterior ? '' : ' disabled') + '>↶ <b>' + escHtml(undo[LANG] || undo.pt) + '</b></button>' +
      '<button type="button" data-k="arrumar-padrao">↺ <b>' + escHtml(tr('Arrumação original')) + '</b></button>';
    return;
  }
  var t=petDecorCenaTexto(), cena=petDecorCena && petDecorCena.pet===petAtivo() &&
    petDecorCena.dono===petArrumoChave() ? petDecorCena : null;
  var off=petGame || petAnim || petAtivo().dorme;
  var acoes = ['cochilo','estrela'].map(function(k,i){
    var on=cena && cena.tipo===k;
    return '<button type="button" data-k="cena-'+k+'" aria-pressed="'+Boolean(on)+'"'+
      (off?' disabled':'')+'><b>'+escHtml(on?t[2]:t[i])+'</b></button>';
  }).join('');
  if(cena && !off && window.TW_ALBUM_FOTOS)acoes+=TW_ALBUM_FOTOS.botao('data-k="cena-foto"');
  m.innerHTML = acoes + '<button type="button" class="petarrumo-abrir" data-k="arrumar">✋ <b>' + escHtml(tr('Arrumar o quarto')) + '</b><em>' + escHtml(tr('Mover móveis e quadros')) + '</em></button>' + PET_DECOR.map(function(it){
    var k = it[0], own = k in d;
    var tag = own ? (d[k] ? '🖼️ ' + tr('Na parede') : tr('Guardado')) : (it[2] ? '★ ' + it[2] : tr('Grátis'));
    var off = !own && starT < it[2];
    return '<button type="button" data-k="' + k + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + !!(own && d[k]) + '"><img src="' + PET_DECOR_IMG[k] + '" alt="">' +
           '<b>' + escHtml(tr(it[1])) + '</b><em>' + tag + '</em></button>';
  }).join('');
}
//←petDecorClick
function petDecorClick(k){
  if(k==='cena-cochilo' || k==='cena-estrela' || k==='cena-foto'){
    var p=petAtivo(), dono=petArrumoChave();
    if(!p || p.dorme || petGame || petAnim || petArrumando)return;
    if(k==='cena-foto'){
      var botao=$('petMenu').querySelector('[data-k="cena-foto"]');
      if(!botao || !petDecorCena || petDecorCena.pet!==p || petDecorCena.dono!==dono)return;
      petDrawRoom();
      if(window.TW_ALBUM_FOTOS)TW_ALBUM_FOTOS.salvar('pet',petCv,botao);
      return;
    }
    var tipo=k.slice(5);
    petDecorCena=petDecorCena && petDecorCena.tipo===tipo && petDecorCena.pet===p && petDecorCena.dono===dono ? null : {tipo:tipo,pet:p,dono:dono};
    petUI();
    var foco=$('petMenu').querySelector('[data-k="'+k+'"]');
    if(foco)foco.focus({preventScroll:true});
    return;
  }
  if(k === 'arrumar' || k === 'arrumar-pronto'){ petArrumoModo(k === 'arrumar'); beep(petArrumando ? 880 : 660, .06, 'triangle', .04); petUI(); return; }
  if(k === 'arrumar-desfazer'){
    var A = petArrumoLer(), a = petArrumoAnterior;
    if(!petArrumando || petArrastando || !a || a.dono !== petArrumoDono) return;
    if(a.antes === undefined) delete A[a.tipo][a.k]; else A[a.tipo][a.k] = a.antes;
    petArrumoAnterior = null; petBg = null; petArrumoSalvar(); petUI(); return;
  }
  if(k === 'arrumar-padrao'){
    if(typeof window.confirm === 'function' && !window.confirm(tr('Restaurar posições padrão dos móveis e quadros?'))) return;
    petArrumoPadrao(); petUI(); return;
  }
  var it=petFind(PET_DECOR,k);if(!it||!petData)return;
  var d=petData.decor,comprar=!(k in d);
  return petPay(comprar ? it[2] : 0).then(function(ok){
    if(!ok){petSay(tr('Estrelas insuficientes'));beep(220,.15,'square',.04);return;}
    if(comprar){d[k]=1;petSay('🖼️ '+tr(it[1])+'!');if(sfx.card)sfx.card();}
    else {d[k]=d[k]?0:1;beep(d[k]?988:660,.06,'triangle',.04);}
    petBg=null;petSave(true);petUI();
  });
}
//←petCharVoice
function petCharVoice(){
  if(sel === 0){ petGlide(660, 1320, .09, 'square', .03); beep(1568, .07, 'square', .03, .09); }                          // Tsu: "pyon!" espacial
  else if(sel === 1){ beep(659, .14, 'triangle', .06); beep(784, .2, 'triangle', .06, .1); beep(988, .16, 'sine', .02, .1); } // Lirika: "la~" doce
  else if(sel === 2){ petGlide(440, 660, .1, 'sawtooth', .025); beep(880, .12, 'square', .03, .1); }                     // Pati: "hm~♪" confiante
  else { beep(880, .07, 'sine', .06); beep(1175, .1, 'sine', .05, .07); }                                                // Você: "pon-pon"
}
//←petSing
function petSing(){
  var p = petAtivo(); if(!p || p.dorme || petAnim) return;
  petTick();
  if(petRecLeft('cantar', PET_SING_CD) > 0) return;
  if(p.energia < 10){ petSay(tr('Está cansado demais...')); return; }
  petData.rec = petData.rec || {};
  p.humor = petClamp(p.humor + 12); p.energia = petClamp(p.energia - 4);
  petData.rec.cantar = Date.now();
  petAnim = { k:'cantar', t:0 }; petMenuK = '';
  petXP(p, 6, 'cantar');   // pontos de cuidado (V2.1)
  petSinging = true;
  PET_JINGLE.forEach(function(f, i){
    var w = i * .15;
    if(f){ beep(f, .16, 'square', .022, w); beep(f / 2, .2, 'triangle', .03, w); }
    if(i % 4 === 0) beep(PET_JBASS[i / 4], .5, 'triangle', .045, w);
    if(i % 2) beep(4200, .02, 'triangle', .006, w);
  });
  petEmote = { s:'♪ ラララ ♪', t:0 };
  petSave(true); petUI();
}
//←petSingFrame
// Animação do show (chamada dentro do petDrawExtras)
function petSingFrame(x, a){
  // Holofotes de palco balançando
  x.save();
  var hg = x.createLinearGradient(0, 0, 0, PET_FLOOR + 4);
  hg.addColorStop(0, 'rgba(255,236,150,.5)'); hg.addColorStop(1, 'rgba(255,170,215,.22)');
  x.fillStyle = hg;
  [[110, -.18], [PET_X, .18]].forEach(function(b){
    var sx = b[0] + Math.sin(a.t * .05 + b[1] * 9) * 10;
    x.beginPath(); x.moveTo(sx - 8 + b[1] * 60, 0); x.lineTo(sx + 8 + b[1] * 60, 0); x.lineTo(sx + 46, PET_FLOOR + 4); x.lineTo(sx - 46, PET_FLOOR + 4); x.closePath(); x.fill();
  });
  x.restore();
  // Microfone na mão do personagem (acompanha o pulinho)
  var mj = petCharT > 0 ? Math.sin((24 - petCharT) / 24 * Math.PI) * 12 : 0;
  x.save(); x.translate(0, -mj + Math.sin(petT * .05) * 1.5);
  x.lineCap = 'round'; x.strokeStyle = '#ff6fb5'; x.lineWidth = 3.2;
  x.beginPath(); x.moveTo(147, PET_FLOOR - 46); x.lineTo(141, PET_FLOOR - 61); x.stroke();
  x.fillStyle = '#d7dbe6'; x.beginPath(); x.arc(139.5, PET_FLOOR - 65, 4.6, 0, 7); x.fill();
  x.strokeStyle = 'rgba(80,60,110,.35)'; x.lineWidth = .7; x.stroke();
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(138.1, PET_FLOOR - 66.6, 1.4, 0, 7); x.fill();
  x.restore();
  // Notinhas no ritmo, pet pulando e personagem dançando
  if(a.t % 18 === 1){ petHop = 16; petFx.push({ x:PET_X + (Math.random() * 36 - 18), y:PET_FLOOR - 60, t:0, s:['🎵', '🎶', '💖', '✨'][(a.t / 18 | 0) % 4] }); }
  if(a.t % 36 === 1){ petCharT = 24; petFx.push({ x:104 + Math.random() * 24, y:PET_FLOOR - 112, t:0, s:a.t % 72 === 1 ? '🎤' : '🎶' }); }
  petSmile = 40;
  if(a.t === 150) petEmote = { s:'♪ ～ ♪', t:0 };
  if(a.t >= 295){
    petAnim = null; petSinging = false;
    petVoice(petAtivo());
    petFx.push({ x:PET_X, y:PET_FLOOR - 70, t:0, s:'👏' });
    petSay(tr('Que show!') + ' 🎤');
    petVontadeAtender('cantar');
    petUI();
  }
}
//←petPers
function petPers(){
  var k = petData && petData.ativo, p = petAtivo();
  if(k === 'meu') return (p && p.cfg && p.cfg.pers) || 'eletrico';
  return PET_PERS[k] || 'eletrico';
}
//←petHoraBR
function petHoraBR(){
  try{ return parseInt(new Date().toLocaleString('en-US', { timeZone:'America/Sao_Paulo', hour:'numeric', hour12:false }), 10) % 24; }
  catch(e){ return new Date().getHours(); }
}
//←petBabble
// "Blablablá" chiptune no timbre da personalidade
function petBabble(pers, n, dorme){
  var a = ac(); if(!a || muted) return;
  var cfg = dorme ? [180, 'sine', .022, .2, .16] :
            pers === 'sono' ? [520, 'sine', .05, .16, .13] :
            pers === 'marrento' ? [300, 'square', .022, .09, .1] :
                                  [760, 'triangle', .05, .07, .085];
  if(petData && petData.ativo === 'meu') cfg[0] *= 1.15;   // Meu Pet fala um tiquinho mais agudo
  for(var i = 0; i < n; i++){
    var f = cfg[0] * (0.85 + Math.random() * .4);
    petGlide(f, f * (Math.random() < .5 ? 1.18 : .86), cfg[3], cfg[1], cfg[2], i * cfg[4]);
  }
}
//←petTalk
function petTalk(){
  var p = petAtivo(); if(!p) return;
  if(petTalkB && petTalkB.t < 40) return;   // evita spam de cliques
  petTick();
  var F = PET_FALAS[petPers()], mood = petMood(p)[1], h = petHoraBR(), pool = F[mood] || F['Tranquilo'];
  if(!p.dorme && (mood === 'Feliz!' || mood === 'Tranquilo')){
    var r = Math.random();
    if(r < .25 && nick) pool = F.nome;
    else if(r < .45 && h >= 5 && h < 12) pool = F.dia;
    else if(r < .45 && (h >= 19 || h < 5)) pool = F.noite;
  }
  if(typeof temaFalas === 'function' && temaFalas() && Math.random() < .4) pool = temaFalas();   // V2.1.3: frases da temporada
  var opts = pool.filter(function(s){ return s !== petTalkLast; });
  var s = (opts.length ? opts : pool)[Math.floor(Math.random() * (opts.length || pool.length))];
  petTalkLast = s;
  if(petData.ativo === 'meu' && PET_NEUTRO[s]) s = PET_NEUTRO[s];   // Meu Pet fala sem gênero
  s = tr(s).split('{n}').join(nick || CH[sel].n).split('{p}').join(p.nome);
  petTalkB = { s:s, t:0, dur:Math.min(320, 110 + s.length * 3) };
  petBabble(petPers(), Math.min(9, 3 + Math.round(s.length / 12)), p.dorme);
  if(!p.dorme){
    petHop = 14; petSmile = 60;
    petVontadeAtender('falar');
    petData.rec = petData.rec || {};
    if(petRecLeft('falar', PET_TALK_CD) <= 0){
      petData.rec.falar = Date.now();
      p.humor = petClamp(p.humor + 5);
      petXP(p, 3, 'conversa');   // pontos de cuidado (V2.1)
      petFx.push({ x:PET_X + 20, y:PET_FLOOR - 60, t:0, s:'💬' });
      petSave(true); petUI();
    }
  }
}
//←petDrawTalk
// Balão de fala acima do pet (quebra em até 3 linhas)
function petDrawTalk(x){
  if(!petTalkB) return;
  var b = petTalkB; b.t+=petDrawDelta;
  x.save();
  x.globalAlpha = b.t < 8 ? b.t / 8 : b.t > b.dur - 20 ? Math.max(0, (b.dur - b.t) / 20) : 1;
  x.font = '800 11px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'center';
  var maxW = 176, lines = [], cur = '';
  b.s.split(' ').forEach(function(w){
    var t = cur ? cur + ' ' + w : w;
    if(x.measureText(t).width <= maxW){ cur = t; return; }
    if(cur && x.measureText(w).width <= maxW){ lines.push(cur); cur = w; return; }
    // palavra longa ou idioma sem espaços (japonês, tailandês): quebra por letra,
    // sem separar kaomoji (…) nem acentos do tailandês, e sem começar linha com 。、！？…
    var units = w.match(/\([^()]*\)|.[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0300-\u036F\uFE0F]*/g) || [w];
    units.forEach(function(ch, i){
      var t2 = cur + (i === 0 && cur ? ' ' : '') + ch;
      if(x.measureText(t2).width > maxW && cur && '。、！？…」）～〜ー!?,.'.indexOf(ch.charAt(0)) < 0){ lines.push(cur); cur = ch; } else cur = t2;
    });
  });
  if(cur) lines.push(cur);
  if(lines.length > 3){ lines = lines.slice(0, 3); lines[2] += '…'; }
  var w = 0; lines.forEach(function(l){ w = Math.max(w, x.measureText(l).width); });
  w += 20;
  var hgt = lines.length * 14 + 10, bot = PET_FLOOR - 74 - Math.min(4, b.t * .5), top = bot - hgt;
  var cx = Math.max(w / 2 + 6, Math.min(354 - w / 2, PET_X - 10)), L = cx - w / 2, R = cx + w / 2;
  x.fillStyle = 'rgba(255,255,255,.96)';
  x.beginPath(); x.moveTo(L + 10, top); x.arcTo(R, top, R, bot, 10); x.arcTo(R, bot, L, bot, 10);
  x.lineTo(PET_X + 5, bot); x.lineTo(PET_X + 1, bot + 7); x.lineTo(PET_X - 5, bot);
  x.arcTo(L, bot, L, top, 10); x.arcTo(L, top, R, top, 10); x.closePath(); x.fill();
  x.strokeStyle = petColor(petData.ativo); x.lineWidth = 1.4; x.stroke();
  x.fillStyle = '#12365e';
  lines.forEach(function(l, i){ x.fillText(l, cx, top + 17 + i * 14); });
  x.restore();
  if(b.t > b.dur) petTalkB = null;
}
//←petNowS
function petNowS(){ return performance.now() / 1000; }
//←petG
function petG(fn){ var og = g; try{ fn(); } finally { g = og; } }
//←petXP
function petXP(p, n, tipo){
  if(!p || !petData) return;
  var s0 = petStage(p);
  p.xp = Math.round((p.xp + n) * 10) / 10;
  // dias de carinho (Brasília, últimos 14) e o tipo de cuidado, que decide o jeitinho na próxima fase
  var hoje = typeof petDiaBR === 'function' ? petDiaBR() : '';
  if(hoje){ p.diasCuidado = (Array.isArray(p.diasCuidado) ? p.diasCuidado : []).filter(function(d){ return d !== hoje; }).concat([hoje]).slice(-14); }
  if(tipo){ p.cuidado = p.cuidado && typeof p.cuidado === 'object' ? p.cuidado : {}; p.cuidado[tipo] = (+p.cuidado[tipo] || 0) + 1; }
  var s1 = petStage(p);
  if(s1 > s0){
    var st = PET_STAGES[s1];
    var top = Object.keys(p.cuidado || {}).sort(function(a, b){ return p.cuidado[b] - p.cuidado[a]; })[0];
    if(top && typeof petTxt === 'function'){ p.jeito = top; p.cuidado = {}; setTimeout(function(){ if(typeof petSay === 'function') petSay(petTxt('jeitoNovo', {nome:p.nome || '', j:petTxt('j_' + top)})); }, 3200); }
    petData.roupas = petData.roupas || { '': 1 };
    if(st[3]) petData.roupas[st[3]] = 1;
    petPromo = { t:0, s:s1 };
    if(sfx.rank) sfx.rank();
    petTruqueConferir(p);
  }
  petSave(true);
}
//←petRankUI
function petRankUI(p){
  var el = $('petRank'); if(!el || !p) return;
  var s = petStage(p), st = PET_STAGES[s], nx = PET_STAGES[s + 1];
  petData.roupas = petData.roupas || { '': 1 };
  for(var i = 1; i <= s; i++) if(PET_STAGES[i][3]) petData.roupas[PET_STAGES[i][3]] = 1;   // garante os itens já conquistados
  var pct = nx ? Math.max(3, Math.round((p.xp - st[0]) / (nx[0] - st[0]) * 100)) : 100;
  el.innerHTML = '<b>' + st[2] + ' ' + escHtml(tr(st[1])) + '</b><i><u style="width:' + pct + '%"></u></i>' +
                 '<small>' + (nx ? Math.floor(p.xp) + '/' + nx[0] + ' → ' + escHtml(tr(nx[1])) : '⭐ MAX') + '</small>' + petSemanaHtml(p);
}
//←petDrawPromo
// Banner de promoção
function petDrawPromo(x){
  if(!petPromo) return;
  var pr = petPromo, st = PET_STAGES[pr.s]; pr.t+=petDrawDelta;
  var a = pr.t < 15 ? pr.t / 15 : pr.t > 225 ? Math.max(0, (240 - pr.t) / 15) : 1;
  x.save(); x.globalAlpha = a;
  for(var i = 0; i < 26; i++){   // confete nas cores do TsuLiPa
    var cx = (i * 53 + pr.t * (1 + i % 3)) % 360, cy = (i * 31 + pr.t * (1.2 + (i % 4) * .3)) % 220;
    x.fillStyle = ['#9b30d9', '#b6ff3b', '#4169e1', '#ff6fb5', '#ffe14d'][i % 5];
    x.save(); x.translate(cx, cy); x.rotate(pr.t * .1 + i); x.fillRect(-2.5, -1.2, 5, 2.4); x.restore();
  }
  var w = 230, bx = 180 - w / 2, by = 64;
  x.fillStyle = 'rgba(255,255,255,.96)'; x.beginPath(); x.roundRect ? x.roundRect(bx, by, w, 62, 14) : x.rect(bx, by, w, 62); x.fill();
  x.strokeStyle = '#f5b400'; x.lineWidth = 2; x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#ff6fb5'; x.font = '900 15px "M PLUS Rounded 1c",sans-serif';
  x.fillText('🎉 ' + tr('Promoção!') + ' 🎉', 180, by + 21);
  x.fillStyle = '#7b3ff0'; x.font = '900 17px "M PLUS Rounded 1c",sans-serif';
  x.fillText(st[2] + ' ' + tr(st[1]), 180, by + 41);
  var it = st[3] && petFind(PET_WARDROBE, st[3]);
  if(it){ x.fillStyle = '#64748b'; x.font = '700 10px "M PLUS Rounded 1c",sans-serif'; x.fillText(tr('Novo acessório') + ': ' + it[1] + ' ' + tr(it[2]), 180, by + 55); }
  x.restore();
  if(pr.t > 240) petPromo = null;
}
//←petMenuFiltro
function petMenuFiltro(it){ return !PET_SPECIAL[it[0]] || ((petData.inv || {})[it[0]] > 0); }
//←petMini
function petMini(){   // estrelas ganhas hoje e recordes (dentro do brs48cr_pet)
  petData.mini = petData.mini || { dia:'', ganho:0, rec:{} };
  var m = petData.mini; m.rec = m.rec || {};
  if(m.dia !== dk()){ m.dia = dk(); m.ganho = 0; }
  return m;
}
//←petPlayMenuUI
function petPlayMenuUI(m, p){
  var mi = petMini(), left = petRecLeft('brincar', PET_PLAY_CD), cap = '★ ' + mi.ganho + '/' + PET_MINI_CAP + ' ' + tr('hoje');
  var opts = [
    ['estrela', '⭐', 'Pegar estrela', '+15💖', left > 0 ? '⏳ ' + Math.ceil(left / 6e4) + ' min' : tr('Grátis'), left > 0],
    ['ritmo',   '🎵', 'Ritmo',         '🏆 ' + (mi.rec.ritmo || 0), cap, false],
    ['corda',   '🪢', 'Pular corda',   '🏆 ' + (mi.rec.corda || 0), cap, false]
  ];
  m.hidden = false;
  m.innerHTML = opts.map(function(o){
    return '<button type="button" data-k="' + o[0] + '"' + (o[5] ? ' disabled' : '') + '><span style="font-size:22px;line-height:1.3">' + o[1] + '</span>' +
           '<b>' + escHtml(tr(o[2])) + '</b><small>' + o[3] + '</small><em>' + o[4] + '</em></button>';
  }).join('');
}
//←petPlayClick
function petPlayClick(k){
  if(k === 'estrela'){ petPlay(); return; }
  petGameStart(k);
}
//←petGameStart
function petGameStart(k){
  var p = petAtivo(); if(!p || p.dorme || petAnim || petGame) return;
  petTick();
  if(p.energia < 15){ petSay(tr('Está cansado demais...')); return; }
  ac();
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();   // o Espaço não "clica" de novo no botão
  petMenuK = ''; petSinging = true; petTalkB = null;
  petGameBtns(false);   // 📷 e 🐾 somem durante o minijogo
  var now = petNowS(), t0 = now + 2;
  petGame = { k:k, t0:t0, last:now, fim:null, fx:[], run:(typeof contaMiniInicio === 'function' ? contaMiniInicio(k) : null) };
  [0, .5, 1].forEach(function(w){ beep(660, .1, 'square', .03, .5 + w); });
  beep(1320, .18, 'square', .035, 2);
  if(k === 'ritmo'){
    var notes = [];
    for(var i = 0; i < 128; i++){ var n = PET_MEL[i % 64]; if(n) notes.push({ t:t0 + i * PET_BEAT, lane:n < 500 ? 0 : n < 620 ? 1 : 2, f:n, st:0 }); }
    petGame.notes = notes; petGame.step = 0; petGame.end = t0 + 128 * PET_BEAT + .6;
    petGame.score = 0; petGame.combo = 0; petGame.maxc = 0; petGame.perf = 0; petGame.bom = 0; petGame.err = 0; petGame.flash = [0, 0, 0];
  } else {
    petGame.ph = Math.PI; petGame.per = 1.3; petGame.jt = -9; petGame.pulos = 0;
  }
  petUI();
}
//←petJumpH
function petJumpH(now, jt){ var u = (now - jt) / PET_JUMP; return u < 0 || u > 1 ? 0 : 112 * u * (1 - u); }
//←petGameTap
// Toques no canvas durante o minijogo (true = o toque foi usado pelo jogo)
function petGameTap(lx, ly){
  var G = petGame; if(!G) return false;
  if(G.fim){ if(G.fim.t > 30) petGameClose(); return true; }
  if(G.k === 'ritmo') petHitLane(lx < 120 ? 0 : lx < 240 ? 1 : 2);
  else petJump();
  return true;
}
//←petHitLane
function petHitLane(l){
  var G = petGame, now = petNowS(); if(!G || G.fim || now < G.t0 - .3) return;
  G.flash[l] = 10;
  var best = null, bd = 9;
  G.notes.forEach(function(n){ if(n.st || n.lane !== l) return; var d = Math.abs(n.t - now); if(d < bd){ bd = d; best = n; } });
  if(!best || bd > .16) return;   // toque fora de hora não pune (clima kawaii)
  best.st = bd <= .07 ? 1 : 2;
  if(best.st === 1){ G.perf++; G.score += 100 + G.combo * 2; } else { G.bom++; G.score += 50; }
  G.combo++; if(G.combo > G.maxc) G.maxc = G.combo;
  beep(best.f, .3, 'triangle', .035); beep(best.f * 1.004, .22, 'square', .012);   // você "toca" a melodia
  if(best.st === 1) beep(best.f * 2, .08, 'sine', .02, .02);
  G.fx.push({ l:l, s:tr(best.st === 1 ? 'Perfeito!' : 'Bom!'), c:best.st === 1 ? '#f5b400' : '#ffffff', t:0 });
  if(G.combo % 8 === 0) petHop = 16;
}
//←petJump
function petJump(){
  var G = petGame, now = petNowS(); if(!G || G.fim || G.k !== 'corda' || now < G.t0) return;
  if(petJumpH(now, G.jt) > 0) return;   // já está no ar
  G.jt = now;
  beep(392, .06, 'triangle', .035); beep(587, .07, 'triangle', .025, .04);
}
//←petGameUpdate
function petGameUpdate(){
  var G = petGame, now = petNowS(), dt = Math.min(.05, now - G.last); G.last = now;
  if(G.fim){ G.fim.t+=petDrawDelta; if(G.fim.t>420&&!['aguardando','repetir'].includes(G.fim.credito))petGameClose(); return; }
  if(G.k === 'ritmo'){
    while(G.step < 128 && G.t0 + G.step * PET_BEAT < now + .12){   // acompanhamento lofi agendado no tempo certo
      var i = G.step, w = Math.max(0, G.t0 + i * PET_BEAT - now), st = i % 8, ch = PET_CHORDS[(i >> 3) % 4];
      if(st === 0) ch.forEach(function(f, j){ beep(f, 1.7, 'triangle', .011, w + j * .014); });
      if(st === 0 || st === 5) beep(ch[0] / 2, .45, 'triangle', .045, w);
      if(st % 2) beep(4200, .015, 'triangle', .004, w);
      if(st % 4 === 0) beep(90, .09, 'sine', .05, w);
      G.step++;
    }
    G.notes.forEach(function(n){
      if(!n.st && now > n.t + .16){ n.st = 3; G.err++; G.combo = 0; G.fx.push({ l:n.lane, s:tr('Errou'), c:'#cbd5e1', t:0 }); }
    });
    for(var l = 0; l < 3; l++) if(G.flash[l] > 0) G.flash[l]--;
    if(now > G.end) petGameEnd();
  } else if(now >= G.t0){
    var prev = G.ph;
    G.ph += 2 * Math.PI * dt / G.per;
    if(Math.floor(prev / (2 * Math.PI)) !== Math.floor(G.ph / (2 * Math.PI))){   // a corda passou pelo chão
      if(petJumpH(now, G.jt) > 7){
        G.pulos++; G.per = Math.max(.55, G.per * .965);
        beep(523 * Math.pow(2, Math.min(G.pulos, 24) / 12), .08, 'square', .022);
        if(G.pulos % 10 === 0) G.fx.push({ l:1, s:G.pulos + '!', c:'#f5b400', t:0 });
      } else { beep(220, .25, 'sawtooth', .03); beep(165, .3, 'sawtooth', .025, .12); petGameEnd(); }
    }
  }
}
//←PET_CREDITO_MINI
var PET_CREDITO_MINI={
  pt:['Confirmando estrelas…','Conexão interrompida.','Tentar confirmar estrelas','Crédito indisponível. Atualize e jogue de novo.','Partida encerrada sem crédito.','A conta mudou.'],
  en:['Confirming stars…','Connection interrupted.','Retry star confirmation','Credit unavailable. Reload and play again.','The game ended without credit.','The account changed.'],
  es:['Confirmando estrellas…','Conexión interrumpida.','Reintentar confirmación','Crédito no disponible. Recarga y vuelve a jugar.','La partida terminó sin crédito.','Cambió la cuenta.'],
  id:['Memastikan bintang…','Koneksi terputus.','Coba konfirmasi bintang lagi','Kredit tidak tersedia. Muat ulang dan main lagi.','Permainan berakhir tanpa kredit.','Akun berubah.'],
  th:['กำลังยืนยันดาว…','การเชื่อมต่อขาดหาย','ลองยืนยันดาวอีกครั้ง','รับดาวไม่ได้ รีโหลดแล้วเล่นอีกครั้ง','จบเกมโดยไม่ได้รับดาว','เปลี่ยนบัญชีแล้ว'],
  ja:['スターを確認中…','接続が切れました。','スターの確認を再試行','受け取れません。再読み込みして遊んでください。','スターを獲得できませんでした。','アカウントが変わりました。']
};
//←petMiniCreditoTexto
function petMiniCreditoTexto(i){return (PET_CREDITO_MINI[LANG]||PET_CREDITO_MINI.pt)[i];}
//←petMiniConfirmar
function petMiniConfirmar(G){
  if(petGame!==G||!G.run||!G.fim||!['novo','repetir'].includes(G.fim.credito))return;
  G.fim.credito='aguardando';
  petUI();
  contaGanhoMini(G.fim.est,G.run).then(function(r){
    if(petGame!==G)return;
    G.fim.credito=r.estado;
    if(r.estado==='confirmado')G.fim.dar=r.dadas;
    petUI();
  });
}
//←petGameEnd
function petGameEnd(){
  var G = petGame; if(!G || G.fim) return;
  var p = petAtivo(), mi = petMini(), k = G.k;
  var pts = k === 'ritmo' ? G.score : G.pulos;
  var est = k === 'ritmo' ? Math.min(40, Math.round(G.perf * .5 + G.bom * .25)) : Math.min(25, Math.floor(G.pulos / 2));
  var dar=G.run||contaJ?0:Math.max(0,Math.min(est,PET_MINI_CAP-mi.ganho));
  if(dar>0){starT+=dar;mi.ganho+=dar;try{localStorage.setItem('brs48cr_st',starT);}catch(e){}setBest();}
  var rec = pts > 0 && pts > (mi.rec[k] || 0);
  if(rec){ mi.rec[k] = pts; petData.inv = petData.inv || {}; petData.inv.sorvete = (petData.inv.sorvete || 0) + 1; }
  if(p){ petTick(); p.humor = petClamp(p.humor + 10); p.energia = petClamp(p.energia - 6); p.fome = petClamp(p.fome - 4); }
  var credito='';
  if(est>0)credito=G.run?'novo':contaJ?'conta':'';
  G.fim = { t:0, pts:pts, est:est, dar:dar, rec:rec, credito:credito };
  if(G.fim.credito==='novo')petMiniConfirmar(G);
  if(rec){ if(sfx.rank) sfx.rank(); } else if(sfx.card) sfx.card();
  petSave(true);
  if(p) petXP(p, 5 + Math.min(10, Math.floor(k === 'ritmo' ? G.perf / 8 : G.pulos / 3)), 'brincar');
  petUI();
}
//←petGameClose
function petGameClose(){
  petGame = null; petSinging = false; petGameBtns(true);
  var p = petAtivo(); if(p){ petHop = 20; petSmile = 60; }
  petUI();
}
//←petGameAbort
function petGameAbort(){ if(petGame){ petGame = null; petSinging = false; } petGameBtns(true); }
//←petGameBtns
function petGameBtns(on){ ['petCam', 'petColBtn'].forEach(function(id){ var b = $(id); if(b) b.style.visibility = on ? '' : 'hidden'; }); }
//←petGameDraw
// Desenho do minijogo (substitui a cena do camarim enquanto joga)
function petGameDraw(x, p){
  petGameUpdate();
  var G = petGame; if(!G) return;
  var now = petNowS(), beat = now > G.t0 ? (now - G.t0) / PET_BEAT : 0;
  x.textAlign = 'center';
  if(G.k === 'ritmo'){
    var bounce = now > G.t0 && !G.fim ? Math.abs(Math.sin(beat * Math.PI)) * 5 : 0;
    petG(function(){ g = x; g.save(); g.translate(78, PET_FLOOR - 44 * 2.4 - bounce); g.scale(2.4, 2.4); drawChar(CH[sel], 0, 0, 0, 2); g.restore(); });
    drawPet(x, petType(petData.ativo), PET_X, PET_FLOOR - 12 * PET_SC - (bounce > 3 ? 6 : 0), PET_SC, petT, 'feliz');
    x.fillStyle = 'rgba(30,12,70,.38)'; x.fillRect(0, 0, 360, 220);
    for(var l = 0; l < 3; l++){
      x.globalAlpha = .13 + G.flash[l] * .025; x.fillStyle = PET_LANES[l]; x.fillRect(l * 120 + 10, 0, 100, 220);
      x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2;
      x.fillStyle = PET_LANES[l]; x.globalAlpha = .35; x.beginPath(); x.arc(60 + l * 120, 190, 14, 0, 7); x.fill();
      x.globalAlpha = 1; x.stroke();
    }
    G.notes.forEach(function(n){
      if(n.st === 1 || n.st === 2) return;
      var y = 190 - (n.t - now) * 125; if(y < -16 || y > 236) return;
      var cx = 60 + n.lane * 120;
      x.globalAlpha = n.st === 3 ? .35 : 1;
      x.fillStyle = PET_LANES[n.lane]; x.beginPath(); x.arc(cx, y, 11, 0, 7); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#fff'; x.font = '900 13px "M PLUS Rounded 1c",sans-serif'; x.fillText('♪', cx, y + 4.5);
    });
    x.globalAlpha = 1;
    x.fillStyle = '#fff'; x.font = '900 13px "M PLUS Rounded 1c",sans-serif';
    x.fillText((G.combo > 1 ? 'Combo ×' + G.combo + '  ·  ' : '') + G.score + ' ' + tr('pontos'), 180, 18);
  } else {
    var ey = PET_FLOOR - 52, mid = ey + (PET_FLOOR + 2 - ey) * Math.cos(G.ph), cy = 2 * mid - ey, front = Math.cos(G.ph) > 0;
    var hc = petJumpH(now, G.jt), hp = petJumpH(now, G.jt + .05);
    function rope(){
      x.lineCap = 'round'; x.strokeStyle = '#ff6fb5'; x.lineWidth = 2.8;
      x.beginPath(); x.moveTo(36, ey); x.quadraticCurveTo(180, cy, 324, ey); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = .8; x.stroke();
      x.fillStyle = '#7b3ff0'; x.fillRect(30, ey - 3, 10, 6); x.fillRect(320, ey - 3, 10, 6);
    }
    if(!front) rope();
    x.fillStyle = 'rgba(80,30,120,.18)';
    x.beginPath(); x.ellipse(125, PET_FLOOR + 2, 26 - hc * .3, 5, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(PET_X - 15, PET_FLOOR + 2, 22 - hp * .3, 4.5, 0, 0, 7); x.fill();
    petG(function(){ g = x; g.save(); g.translate(92, PET_FLOOR - 44 * 2.2 - hc); g.scale(2.2, 2.2); drawChar(CH[sel], 0, 0, 0, 2); g.restore(); });
    drawPet(x, petType(petData.ativo), PET_X - 15, PET_FLOOR - 12 * 2.2 - hp, 2.2, petT, hp > 0 ? 'feliz' : null);
    if(front) rope();
    x.fillStyle = '#7b3ff0'; x.font = '900 14px "M PLUS Rounded 1c",sans-serif';
    x.fillText(tr('Pulos') + ': ' + G.pulos + '   🏆 ' + (petMini().rec.corda || 0), 180, 20);
  }
  // Contagem e dica
  if(now < G.t0){
    var n3 = Math.ceil((G.t0 - now) / .5) - 1;
    x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '900 40px "M PLUS Rounded 1c",sans-serif';
    x.fillText(n3 > 0 ? String(Math.min(3, n3)) : '♪', 180, 112);
    x.font = '800 12px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = G.k === 'ritmo' ? '#fff' : '#7b3ff0';
    x.fillText(tr(G.k === 'ritmo' ? 'Toque nas faixas no ritmo!' : 'Toque quando a corda passar no chão!'), 180, 140);
  }
  // Textos que sobem (Perfeito!, Bom!, Errou)
  for(var k = G.fx.length - 1; k >= 0; k--){
    var f = G.fx[k]; f.t+=petDrawDelta;
    x.globalAlpha = Math.max(0, 1 - f.t / 40); x.fillStyle = f.c; x.font = '900 13px "M PLUS Rounded 1c",sans-serif';
    x.fillText(f.s, 60 + f.l * 120, 166 - f.t * .6);
    if(f.t > 40) G.fx.splice(k, 1);
  }
  x.globalAlpha = 1;
  // Resultado
  if(G.fim){
    var F = G.fim, a = Math.min(1, F.t / 12);
    x.globalAlpha = a; x.fillStyle = 'rgba(30,12,70,.45)'; x.fillRect(0, 0, 360, 220);
    x.fillStyle = 'rgba(255,255,255,.97)'; x.beginPath(); x.roundRect ? x.roundRect(70, 40, 220, 140, 16) : x.rect(70, 40, 220, 140); x.fill();
    x.strokeStyle = F.rec ? '#f5b400' : '#ff6fb5'; x.lineWidth = 2.5; x.stroke();
    x.fillStyle = F.rec ? '#f5b400' : '#ff6fb5'; x.font = '900 18px "M PLUS Rounded 1c",sans-serif';
    x.fillText(F.rec ? '🏆 ' + tr('Novo recorde!') : '✨ ' + tr('Fim!'), 180, 70);
    x.fillStyle = '#12365e'; x.font = '900 22px "M PLUS Rounded 1c",sans-serif';
    x.fillText(G.k === 'ritmo' ? F.pts + ' ' + tr('pontos') : tr('Pulos') + ': ' + F.pts, 180, 100);
    x.font = '800 13px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = '#7b3ff0';
    var iCredito={novo:0,aguardando:0,repetir:1,indisponivel:3,encerrado:4,conta:5}[F.credito];
    var credito=iCredito===undefined?'★ +'+F.dar:petMiniCreditoTexto(iCredito);
    if(!G.run&&!F.credito&&F.dar<F.est)credito+=' ('+tr('Limite de estrelas de hoje atingido')+')';
    x.fillText(credito,180,122,204);
    if(F.rec){ x.fillStyle = '#ff6fb5'; x.fillText('🍓 ' + tr('Sorvete de morango') + ' +1', 180, 142); }
    x.fillStyle = '#94a3b8'; x.font = '700 11px "M PLUS Rounded 1c",sans-serif'; x.fillText(tr('Toque para voltar'), 180, 168);
    x.globalAlpha = 1;
  }
}
//←petTemaAtual
function petTemaAtual(){
  if(typeof temaAtual === 'function') return temaAtual();   // V2.1.3: calendário completo (módulo de temas)
  var md = dk().slice(5);
  for(var i = 0; i < PET_TEMAS.length; i++){
    var a = PET_TEMAS[i][1], b = PET_TEMAS[i][2];
    if(a <= b ? (md >= a && md <= b) : (md >= a || md <= b)) return PET_TEMAS[i][0];
  }
  return '';
}
//←petDrawHalloween
function petDrawHalloween(x, foto){
  var t = foto ? 0 : petT;
  // Luz roxa e laranja
  x.fillStyle = 'rgba(70,20,110,.16)'; x.fillRect(0, 0, 360, 220);
  var vg = x.createLinearGradient(0, 150, 0, 220); vg.addColorStop(0, 'rgba(255,140,40,0)'); vg.addColorStop(1, 'rgba(255,140,40,.18)');
  x.fillStyle = vg; x.fillRect(0, 150, 360, 70);
  // Teias nos cantos de cima
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = .7;
  [[0, 0, 1], [360, 0, -1]].forEach(function(c){
    for(var r = 0; r < 5; r++){ var an = r / 4 * Math.PI / 2; x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(c[0] + c[2] * Math.cos(an) * 34, c[1] + Math.sin(an) * 34); x.stroke(); }
    for(var k = 1; k <= 3; k++){ x.beginPath(); for(var r2 = 0; r2 <= 4; r2++){ var an2 = r2 / 4 * Math.PI / 2, rr = k * 10; x[r2 ? 'lineTo' : 'moveTo'](c[0] + c[2] * Math.cos(an2) * rr, c[1] + Math.sin(an2) * rr); } x.stroke(); }
  });
  // Morceguinhos pendurados no varal
  for(var i = 0; i < 6; i++){
    var bx = 30 + i * 60, u = bx / 360, vy = (1 - u) * (1 - u) * 14 + 2 * u * (1 - u) * 34 + u * u * 14;
    petDrawMorcego(x, bx, vy + 7 + Math.sin(t * .05 + i) * 1.2, .9, t * .25 + i);
  }
  // Fantasminha no espelho
  var gy = 76 + Math.sin(t * .04) * 4;
  x.save(); x.globalAlpha = .82; x.fillStyle = '#fff';
  x.beginPath(); x.arc(58, gy, 9, Math.PI, 0); x.lineTo(67, gy + 11);
  for(var w2 = 0; w2 < 4; w2++) x.quadraticCurveTo(64.75 - w2 * 4.5, gy + 14 - (w2 % 2) * 4, 62.5 - w2 * 4.5, gy + 11);
  x.closePath(); x.fill();
  x.fillStyle = '#2a1640'; x.beginPath(); x.ellipse(55, gy - 1, 1.3, 1.8, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(61, gy - 1, 1.3, 1.8, 0, 0, 7); x.fill();
  x.fillStyle = '#ff9ccd'; x.beginPath(); x.ellipse(58, gy + 3, 1.6, 1, 0, 0, 7); x.fill();
  x.restore();
  // Tigela de doces na penteadeira e abóboras nos cantos
  x.fillStyle = '#9b30d9'; x.beginPath(); x.ellipse(36, 138, 11, 4, 0, 0, Math.PI); x.fill(); x.fillRect(25, 134, 22, 4);
  [['#ff6fb5', 30], ['#b6ff3b', 36], ['#ffe14d', 42], ['#4169e1', 33], ['#ff8a1f', 39]].forEach(function(d, i){ x.fillStyle = d[0]; x.beginPath(); x.arc(d[1], 132 - (i > 2 ? 3 : 0), 2.6, 0, 7); x.fill(); });
  petDrawAbobora(x, 16, PET_FLOOR + 14, .8, true);
  petDrawAbobora(x, 344, PET_FLOOR + 14, .8, true);
}
//←petDrawChapeu
// Chapéu de bruxa no pet (só enquanto o tema está ligado)
function petDrawChapeu(x, py, tf){
  x.save(); x.translate(PET_X, py + Math.sin(tf * .08) * 3.5); x.scale(PET_SC, PET_SC);
  x.translate(1, -10.5); x.rotate(-.14);
  x.fillStyle = '#2a1640'; x.beginPath(); x.ellipse(0, 0, 10, 2.4, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-5.5, -.5); x.lineTo(5.5, -.5); x.quadraticCurveTo(2, -8, 6, -14); x.quadraticCurveTo(-1, -11, -5.5, -.5); x.fill();
  x.fillStyle = '#9b30d9'; x.fillRect(-5.2, -3, 10.2, 2.2);
  x.fillStyle = '#ffe14d'; x.fillRect(-1.2, -3.2, 2.4, 2.6); x.fillStyle = '#9b30d9'; x.fillRect(-.5, -2.5, 1, 1.2);
  x.restore();
}
//←petRoomBack
function petRoomBack(x, p){
  if(petTemaOn === 'halloween') petDrawHalloween(x, false);
  else if(petTemaOn === 'natal') petDrawNatal(x, false);
  else if(petTemaOn && typeof temaCamarim === 'function') temaCamarim(x, false, petT);   // V2.1.3: temas novos
  var s = petStage(p);
  if(s >= 5){   // Kami-Oshi: brilho dourado atrás do pet
    var gl = x.createRadialGradient(PET_X, PET_FLOOR - 30, 6, PET_X, PET_FLOOR - 30, 52);
    gl.addColorStop(0, 'rgba(255,210,63,' + (.5 + .12 * Math.sin(petT * .05)) + ')'); gl.addColorStop(1, 'rgba(255,210,63,0)');
    x.fillStyle = gl; x.beginPath(); x.arc(PET_X, PET_FLOOR - 30, 52, 0, 7); x.fill();
  }
  var tema = petTemaAtual();
  if(tema){   // o item da temporada fica no chão; pulsa para chamar atenção quando o tema está desligado
    if(!petTemaOn){ x.save(); x.globalAlpha = .35 + .3 * Math.sin(petT * .08); x.fillStyle = tema === 'natal' ? '#d9fbe0' : '#ffd27a'; x.beginPath(); x.ellipse(PET_ABOBORA.x, PET_ABOBORA.y - 10, 18, 18, 0, 0, 7); x.fill(); x.restore(); }
    if(tema === 'halloween') petDrawAbobora(x, PET_ABOBORA.x, PET_ABOBORA.y, 1.05, true);
    else if(tema === 'natal') petDrawArvore(x, PET_ABOBORA.x, PET_ABOBORA.y, 1, false);
    else if(typeof temaItemChao === 'function') temaItemChao(x, PET_ABOBORA.x, PET_ABOBORA.y, tema, petT);   // V2.1.3
  }
}
//←petRoomFront
function petRoomFront(x, p, hop){
  var sl = p.dorme || p.energia < 25;
  if(petTemaOn === 'halloween') petDrawChapeu(x, PET_FLOOR - 12 * PET_SC - hop, sl ? petT * .35 : petT);
  else if(petTemaOn === 'natal') petDrawGorro(x, PET_FLOOR - 12 * PET_SC - hop, sl ? petT * .35 : petT);
  if(petStage(p) >= 4){   // Center ou mais: estrelinhas girando em volta
    x.fillStyle = '#f5b400'; x.textAlign = 'center'; x.font = '900 11px sans-serif';
    for(var i = 0; i < 3; i++){ var an = petT * .03 + i * 2.09; x.globalAlpha = .6 + .4 * Math.sin(petT * .1 + i); x.fillText('✦', PET_X + Math.cos(an) * 38, PET_FLOOR - 26 + Math.sin(an) * 13); }
    x.globalAlpha = 1;
  }
  petDrawPromo(x);
}
//←petRoomTap
function petRoomTap(lx, ly){
  var tema = petTemaAtual();
  if(!tema || Math.abs(lx - PET_ABOBORA.x) > 18 || ly < PET_ABOBORA.y - 42 || ly > PET_ABOBORA.y + 8) return false;
  petTemaOn = petTemaOn ? '' : tema;
  if(petTemaOn === 'natal'){ [1047, 1319, 1568, 2093, 1568, 2637].forEach(function(f, i){ beep(f, .35, 'sine', .03, i * .09); beep(f * 2, .12, 'sine', .006, i * .09); }); petSay('🎄 ' + tr('Tema de Natal!')); }
  else if(petTemaOn && petTemaOn !== 'halloween' && typeof TEMA_INFO !== 'undefined' && TEMA_INFO[petTemaOn]){ [784, 988, 1175, 1568].forEach(function(f, i){ beep(f, .2, 'triangle', .035, i * .09); }); petSay(TEMA_INFO[petTemaOn][0] + ' ' + tr('Tema de') + ' ' + tr(TEMA_INFO[petTemaOn][1]) + '!'); }   // V2.1.3
  else if(petTemaOn){ [440, 523, 415, 349, 330].forEach(function(f, i){ beep(f, .16, 'square', .025, i * .11); beep(f / 2, .2, 'triangle', .03, i * .11); }); petSay('🎃 ' + tr('Tema de Halloween!')); }
  else { beep(330, .1, 'triangle', .04); beep(262, .14, 'triangle', .035, .08); petSay(tr('Tema desligado')); }
  return true;
}
//←petTemaFoto
function petTemaFoto(x){   // tema na foto (se estiver ligado)
  var p = petAtivo();
  if(petTemaOn === 'halloween'){
    petDrawHalloween(x, true);
    petDrawAbobora(x, PET_ABOBORA.x, PET_ABOBORA.y, 1.05, true);
    if(p) petDrawChapeu(x, PET_FLOOR - 12 * PET_SC, 0);
  } else if(petTemaOn === 'natal'){
    petDrawNatal(x, true);
    petDrawArvore(x, PET_ABOBORA.x, PET_ABOBORA.y, 1, true);
    if(p) petDrawGorro(x, PET_FLOOR - 12 * PET_SC, 0);
  } else if(petTemaOn && typeof temaCamarim === 'function'){   // V2.1.3: temas novos
    temaCamarim(x, true, 0); temaItemChao(x, PET_ABOBORA.x, PET_ABOBORA.y, petTemaOn, 0);
  }
}
//←petDrawArvore
function petDrawArvore(x, cx, by, s, foto){
  var t = foto ? 0 : petT;
  x.save(); x.translate(cx, by); x.scale(s, s);
  x.fillStyle = '#8b5a2b'; x.fillRect(-2.5, -6, 5, 6);
  [['#15803d', -6, 15, 13], ['#16a34a', -16, 12, 11], ['#22c55e', -25, 9, 10]].forEach(function(c){
    x.fillStyle = c[0]; x.beginPath(); x.moveTo(-c[2], c[1]); x.lineTo(c[2], c[1]); x.lineTo(0, c[1] - c[3] - 4); x.closePath(); x.fill();
  });
  var cores = ['#ff4f6d', '#ffe14d', '#60a5fa', '#ff6fb5', '#b6ff3b'];
  [[-8, -9], [6, -11], [-3, -16], [7, -19], [-5, -24], [3, -29], [-10, -7], [10, -7]].forEach(function(b, i){
    x.globalAlpha = (Math.sin(t * .12 + i * 1.7) > -.3) ? 1 : .35;
    x.fillStyle = cores[i % cores.length]; x.beginPath(); x.arc(b[0], b[1], 1.6, 0, 7); x.fill();
  });
  x.globalAlpha = 1;
  x.fillStyle = '#ffd23f'; x.beginPath();
  for(var q = 0; q < 10; q++){ var rr = q % 2 ? 1.8 : 4.4, an = q * Math.PI / 5 - Math.PI / 2; x[q ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, -38 + Math.sin(an) * rr); }
  x.closePath(); x.fill();
  x.restore();
}
//←petDrawPresente
function petDrawPresente(x, cx, by, c1, c2){
  x.fillStyle = c1; x.fillRect(cx - 8, by - 13, 16, 13);
  x.fillStyle = c2; x.fillRect(cx - 1.5, by - 13, 3, 13); x.fillRect(cx - 8, by - 8, 16, 3);
  x.beginPath(); x.ellipse(cx - 3.5, by - 15, 3.5, 2, -.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 3.5, by - 15, 3.5, 2, .4, 0, 7); x.fill();
}
//←petDrawNatal
function petDrawNatal(x, foto){
  var t = foto ? 0 : petT;
  x.fillStyle = 'rgba(40,70,150,.1)'; x.fillRect(0, 0, 360, 220);
  // Pisca-pisca no varal
  var cores = ['#ff4f6d', '#ffe14d', '#22c55e', '#60a5fa', '#ff6fb5'];
  for(var i = 0; i < 17; i++){
    var bx = 10 + i * 21, u = bx / 360, vy = (1 - u) * (1 - u) * 14 + 2 * u * (1 - u) * 34 + u * u * 14;
    var on = Math.sin(t * .1 + i * 1.3) > -.2;
    x.globalAlpha = on ? 1 : .35; x.fillStyle = cores[i % 5];
    x.beginPath(); x.ellipse(bx, vy + 3.5, 1.8, 2.6, 0, 0, 7); x.fill();
    if(on && !foto){ x.globalAlpha = .25; x.beginPath(); x.arc(bx, vy + 3.5, 5, 0, 7); x.fill(); }
  }
  x.globalAlpha = 1;
  // Guirlanda no espelho
  x.strokeStyle = '#15803d'; x.lineWidth = 4; x.beginPath(); x.arc(84, 46, 9, 0, 7); x.stroke();
  x.fillStyle = '#ef4444'; x.beginPath(); x.ellipse(80.5, 54, 3, 1.8, -.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(87.5, 54, 3, 1.8, .5, 0, 7); x.fill();
  [[78, 40], [90, 42], [84, 37]].forEach(function(b){ x.fillStyle = '#ffe14d'; x.beginPath(); x.arc(b[0], b[1], 1.2, 0, 7); x.fill(); });
  // Presentes nos cantos
  petDrawPresente(x, 18, PET_FLOOR + 14, '#ef4444', '#22c55e');
  petDrawPresente(x, 342, PET_FLOOR + 14, '#60a5fa', '#ff6fb5');
  // Neve caindo
  x.fillStyle = 'rgba(255,255,255,.9)';
  for(var n = 0; n < 42; n++){
    var sx = (n * 83.3 + Math.sin(t * .02 + n) * 8) % 360, sy = (n * 47.9 + t * (.35 + (n % 4) * .12)) % 225 - 5, r = 1 + (n % 3) * .6;
    x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill();
  }
}
//←petDrawGorro
// Gorro de Natal no pet (só enquanto o tema está ligado)
function petDrawGorro(x, py, tf){
  x.save(); x.translate(PET_X, py + Math.sin(tf * .08) * 3.5); x.scale(PET_SC, PET_SC);
  x.translate(1, -9.5); x.rotate(-.12);
  x.fillStyle = '#ef4444'; x.beginPath(); x.moveTo(-7.5, 0); x.quadraticCurveTo(-1, -12, 9, -9); x.lineTo(7.5, 0); x.closePath(); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(-8.5, -1.5, 17, 3.6, 1.8) : x.rect(-8.5, -1.5, 17, 3.6); x.fill();
  x.beginPath(); x.arc(9.5, -9, 2.3, 0, 7); x.fill();
  x.restore();
}
//←petPhUI
function petPhUI(){
  function grp(label, campo, lista, cur){
    return '<div><span>' + escHtml(tr(label)) + '</span>' + lista.map(function(o){
      var nome = (campo === 'frame' && o[0] === 'estagio' && petPhMode === 'run') ? '🏆 ' + escHtml(tr('Rank')) : o[1] + ' ' + escHtml(tr(o[2]));
      return '<button type="button" data-f="' + campo + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + nome + '</button>';
    }).join('') + '</div>';
  }
  petPhBox.innerHTML = (petPhMode === 'share' ? '' : grp('Moldura', 'frame', PET_PH_FRAMES, petPhFrame)) + grp('Pose', 'pose', PET_PH_POSES, petPhPose) + grp('Expressão', 'expr', PET_PH_EXPRS, petPhExpr);
}

