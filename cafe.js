/* Happy⭐Cafe! — café temático do grupo, inspirado nos cafés de shakes, frappés e docinhos.
   Os clientes (fãs NPC com nomes inventados e visuais que já existem no jogo) pedem uma bebida montada
   em camadas (base → cobertura → enfeite) e às vezes um docinho. Monte, sirva antes da paciência acabar.
   Prêmios só visuais: cada pedido perfeito libera um cartão de receita no Caderno do café (salvo no aparelho).
   Não dá estrelas e não usa o teto de ★50 do pet. */
var CF_COBERTURAS = [['🍦', 'Chantilly', '#fffaf2'], ['🍯', 'Caramelo', '#f0a73a'], ['🌈', 'Granulado', '#ffe0f0']];
var CF_ENFEITES = [['💗', 'Coração'], ['⭐', 'Estrelinha'], ['🍒', 'Cereja'], ['🎀', 'Laço de biscoito']];
var CF_DOCES = [['🍪', 'Cookie'], ['🟫', 'Brownie'], ['🥐', 'Croissant'], ['🧇', 'Waffle']];
var CF_RECEITAS_KEY = 'tw_cafe_receitas', CF_RECORDE_KEY = 'tw_cafe_recorde';
var cf = null, cfAnim = 0, cfT = 0;

function cfLer(k, def){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; }catch(e){ return def; } }
function cfGravar(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function cfNomeReceita(p){ return tr(CF_BASES[p.base][1]) + ' ' + CF_ENFEITES[p.enf][0]; }
// A escolha da assinatura existe apenas durante a partida, sem salvar progresso novo.
function cfAssinaturaOpcoes(rec){
  var opcoes = '', atual = cf && cf.assinatura;
  CF_BASES.forEach(function(b, bi){ CF_ENFEITES.forEach(function(e, ei){
    var chave = bi + '-' + ei;
    if(!rec[chave]) return;
    var escolhida = atual && atual.base === bi && atual.enf === ei;
    opcoes += '<button type="button" class="cfassinatura-opcao' + (escolhida ? ' on' : '') +
      '" data-cf-assinatura="' + chave + '" aria-pressed="' + (escolhida ? 'true' : 'false') +
      '" title="' + escHtml(cfNomeReceita({base:bi,enf:ei})) + '">' + b[0] + e[0] +
      ' ' + escHtml(cfNomeReceita({base:bi,enf:ei})) + '</button>';
  }); });
  if(!opcoes) return '';
  return '<div class="cfassinatura"><strong>📒 ' + escHtml(tr('Receita de Assinatura')) + '</strong>' +
    '<p class="hsdica">' + escHtml(tr('Escolha uma receita descoberta para usar uma vez neste turno (base + enfeite).')) + '</p>' +
    '<div class="cfassinatura-opcoes"><button type="button" class="cfassinatura-opcao' +
    (!atual ? ' on' : '') + '" data-cf-assinatura="nenhuma" aria-pressed="' + (!atual ? 'true' : 'false') +
    '">✖ ' + escHtml(tr('Sem assinatura')) + '</button>' + opcoes + '</div></div>';
}
function cfSelecionarAssinatura(chave){
  if(!cf || cf.fase !== 'inicio') return;
  if(chave === 'nenhuma'){ cf.assinatura = null; cfUI(); return; }
  var m = /^(\d+)-(\d+)$/.exec(chave);
  if(!m) return;
  var base = +m[1], enf = +m[2];
  if(base >= CF_BASES.length || enf >= CF_ENFEITES.length || !cfLer(CF_RECEITAS_KEY, {})[base + '-' + enf]) return;
  cf.assinatura = {base:base,enf:enf};
  cfUI();
}
function cfVisitaOpcoes(){
  var memorias = cfVisitasMemorias();
  if(!memorias.length) return '';
  var chave = typeof hsMemChave === 'function' ? hsMemChave() : '';
  var atual = cf && cf.faEspecial;
  var surpresa = !atual || atual.conta !== chave ||
    !memorias.some(function(m){ return m.nome === atual.nome && m.pres === atual.pres; });
  var opcoes = memorias.map(function(m, i){
    var escolhida = !surpresa && m.nome === atual.nome && m.pres === atual.pres;
    var presente = HS_PRESENTES[m.pres], jeito = m.jeito === 'timido' ? 'Tímido' : m.jeito === 'animado' ? 'Animado' : 'Fofo';
    return '<button type="button" class="cfassinatura-opcao' + (escolhida ? ' on' : '') +
      '" data-cf-fa="' + i + '" aria-pressed="' + (escolhida ? 'true' : 'false') +
      '">' + escHtml(m.nome) + ' · ' + escHtml(tr(jeito)) + ' ' + presente[0] + '</button>';
  }).join('');
  return '<div class="cfassinatura"><strong>💌 ' + escHtml(tr('Visita de um Fã Especial')) + '</strong>' +
    '<p class="hsdica">' + escHtml(tr('Escolha quem será o primeiro cliente. O pedido continua sendo definido pelo servidor.')) + '</p>' +
    '<div class="cfassinatura-opcoes" role="group" aria-label="' + escHtml(tr('Fã da primeira visita')) + '">' +
    '<button type="button" class="cfassinatura-opcao' + (surpresa ? ' on' : '') +
    '" data-cf-fa="surpresa" aria-pressed="' + (surpresa ? 'true' : 'false') +
    '">🎲 ' + escHtml(tr('Visita surpresa')) + '</button>' + opcoes + '</div></div>';
}
function cfSelecionarVisita(indice){
  if(!cf || cf.fase !== 'inicio') return;
  if(indice === 'surpresa'){ cf.faEspecial = null; cfUI(); return; }
  if(!/^[0-9]+$/.test(indice)) return;
  var m = cfVisitasMemorias()[+indice];
  var chave = typeof hsMemChave === 'function' ? hsMemChave() : '';
  if(!m || !chave) return;
  cf.faEspecial = {conta:chave, nome:m.nome, pres:m.pres};
  cfUI();
}
function cfUsarAssinatura(){
  if(!cf || cf.fase !== 'pedido' || !cf.assinatura || cf.assinaturaUsada || !cf.cli || !cf.cli.pedido) return;
  var a = cf.assinatura, p = cf.cli.pedido;
  if(p.base !== a.base || p.enf !== a.enf) return;
  // A validação online continua recebendo os mesmos quatro índices de cf.monta.
  cf.monta.base = a.base;
  cf.monta.enf = a.enf;
  cf.assinaturaUsada = true;
  cf.aviso = '';
  cfUI();
}
function cfPedido(r, n){
  // começa simples (base + enfeite) e vai pedindo cobertura e docinho
  var p = { base:Math.floor(r() * CF_BASES.length), cob:n >= 2 || r() < .4 ? Math.floor(r() * CF_COBERTURAS.length) : -1,
    enf:Math.floor(r() * CF_ENFEITES.length), doce:n >= 4 && r() < .6 ? Math.floor(r() * CF_DOCES.length) : -1 };
  if(typeof eventoAtual === 'function' && r() < .5){ var ev = eventoAtual(); p.base = ev.base; if(p.doce >= 0) p.doce = ev.doce; }   // pedido da semana
  return p;
}
// Barra de paciência mais expressiva: cor de verde a vermelho, rostinho que muda e pulso no fim (só visual).
function cfPacienciaUI(bar, pc, emo){
  bar.style.width = pc + '%';
  bar.style.background = 'hsl(' + Math.round(pc * 1.25) + ',82%,' + (pc < 25 ? 56 : 52) + '%)';
  var box = bar.parentNode, cara = pc > 60 ? '😊' : pc > 30 ? '😐' : '😟';
  emo = emo || (box && box.querySelector('b'));
  if(emo && emo.textContent !== cara) emo.textContent = cara;
  if(box){ box.classList.toggle('cfpac-fim', pc < 25); var v = String(Math.round(pc)); if(box.getAttribute('aria-valuenow') !== v && Math.round(pc) % 10 === 0) box.setAttribute('aria-valuenow', v); }
}
function cfPaciencia(){ return cf && cf.servidor && cf.servidor.limite_segundos ? cf.servidor.limite_segundos * 60 : Math.max(420, 900 - cf.atendidos * 45); }   // em quadros (~60/s)
// Som do Café: o de jogos-trilha.js quando existe; senão o do Center⭐Run!.
function cfSom(novo, antigo){
  if(typeof twJogoSom === 'function') return twJogoSom(novo);
  if(typeof sfx !== 'undefined' && sfx && sfx[antigo]) try{ sfx[antigo](); }catch(e){}
}
function cfAbrir(){
  if(typeof eventoPetResetar === 'function') eventoPetResetar('cafe');
  cfOv.hidden = false; cfOv.scrollTop = 0;
  cf = { fase:'inicio', pontos:0, vidas:3, atendidos:0, perfeitos:0, combo:0, cli:null, monta:null, t0:0, fala:'', novas:[], hearts:[], servidor:null, runId:null, modoServidor:null, verificacaoPendente:false, provaEstado:'', conq:[], assinatura:null, assinaturaUsada:false, faEspecial:null };
  cfUI();
  var cena = $('cfCv'); if(cena && !cena.dataset.idolReage){ cena.addEventListener('click', cfCenaClique); cena.dataset.idolReage = '1'; }
  if(!cfAnim) cfAnim = requestAnimationFrame(cfLoop);
}
function cfPilotoAbrir(token){
  cfAbrir();
  cf.piloto = token; cf.fase = 'fim';
  cf.erroPratica = {numero:1,pedido:{base:0,cob:-1,enf:0,doce:-1}};
  cf.pratica = {monta:{base:-1,cob:-1,enf:-1,doce:-1},conferiu:false};
  TW_PILOTO_BAIRRO.iniciar('cafe',token); cfUI();
  var titulo = $('cfPraticaTitulo'); if(titulo) titulo.focus();
}
function cfFechar(){ cfOv.hidden = true; cf = null; }
function cfLembrancaInicial(){
  var memorias = cfVisitasMemorias(), visita = cf.faEspecial;
  if(!memorias.length) return null;
  var dia = Math.floor((Date.now() - 3 * 3600e3) / 864e5);
  var hoje = new Date(dia * 864e5).toISOString().slice(0,10);
  return (visita && visita.conta === hsMemChave() && memorias.find(function(m){ return m.nome === visita.nome && m.pres === visita.pres; })) ||
    memorias.find(function(m){ return m.dia === hoje; }) || memorias[((dia % memorias.length) + memorias.length) % memorias.length];
}
function cfIdentificarFa(f, lembranca){
  if(!lembranca) return f;
  f.nome = lembranca.nome; f.pres = lembranca.pres;
  Object.keys(lembranca.c || {}).forEach(function(parte){
    if(typeof f.c[parte] === 'string' && typeof lembranca.c[parte] === 'string') f.c[parte] = lembranca.c[parte];
  });
  if(HS_JEITOS[lembranca.jeito]) f.jeito = lembranca.jeito;
  f.hsLembranca = lembranca;
  return f;
}
var CF_FALA_ULTIMO_PEDIDO = {
  pt:'Que bom voltar! Ainda lembro do meu pedido: {pedido}.',
  en:'Glad to be back! I still remember my order: {pedido}.',
  es:'¡Qué bueno volver! Todavía recuerdo mi pedido: {pedido}.',
  id:'Senang bisa kembali! Aku masih ingat pesananku: {pedido}.',
  th:'ดีใจที่ได้กลับมา! ยังจำที่สั่งครั้งก่อนได้เลย: {pedido}',
  ja:'また来られてうれしい！ 前に頼んだの、まだ覚えてるよ。{pedido}'
};
function cfPedidoMemoria(p){
  if(!p) return null;
  var listas = {base:CF_BASES,cob:CF_COBERTURAS,enf:CF_ENFEITES,doce:CF_DOCES}, copia = {};
  for(var k in listas){
    var v = p[k], minimo = k === 'base' || k === 'enf' ? 0 : -1;
    if(!Number.isInteger(v) || v < minimo || v >= listas[k].length) return null;
    copia[k] = v;
  }
  return copia;
}
function cfSaudacaoFa(lembranca){
  var presente = HS_PRESENTES[lembranca.pres], pedido = cfPedidoMemoria(lembranca.ultimoPedido);
  var fala = pedido ? (CF_FALA_ULTIMO_PEDIDO[LANG] || CF_FALA_ULTIMO_PEDIDO.pt)
    .replace('{pedido}',cfPedidoIlustrativo(pedido).replace(/^☕ /,'')) :
    (CF_FALA_REENCONTRO[LANG] || CF_FALA_REENCONTRO.pt) + (presente ? ' ' + presente[0] + ' ' + tr(presente[1]) : '') + ' 💕';
  return '<p class="hsdica cfreencontro">💌 <b>' + escHtml(lembranca.nome) + ':</b> “' + escHtml(fala) + '”</p>';
}
function cfNovoClienteLocal(){
  var r = hsSorteio(Date.now() + cf.atendidos * 131), livres = hsNomesLivres(), nome = livres[Math.floor(r() * livres.length)] || 'Momorin';
  var f = cfIdentificarFa(hsFa(r, nome), cf.atendidos === 0 ? cf.primeiroFa || cfLembrancaInicial() : null);
  if(cf.atendidos > 0 && cf.visitaComunidade && hsVisitaDono() === cf.visitaComunidade.dono && !cf.visitaAlvo && !f.hsLembranca) cf.visitaAlvo = f;
  f.pedido = cfPedido(r, cf.atendidos); f.vaiRoubar = r() < .3; f.roubou = false;
  if(cf.servidor && cf.servidor.pedido) f.pedido = cf.servidor.pedido;
  cf.cli = f; cf.monta = { base:-1, cob:-1, enf:-1, doce:-1 }; cf.fase = 'pedido'; cf.t0 = cfT; cf.fala = ''; cf.detalhePedido = '';
  cfUI();
}
function cfNovoCliente(){
  if(!cf) return;
  var atual=cf;
  if(!contaJ || atual.modoServidor==='treino' ||
      (atual.modoServidor==='legado' && atual.provaEstado==='confirmado')){
    atual.servidor=null;cfNovoClienteLocal();return;
  }
  atual.fase='preparando';cfUI();
  if(atual.modoServidor==='novo'){
    contaRpc('cafe_run_pedido',{p_run:atual.runId}).then(function(r){
      if(cf!==atual)return;
      if(r && r.ok && r.pedido && r.sessao){atual.servidor=r;cfNovoClienteLocal();}
      else {atual.modoServidor='treino';atual.provaEstado='sem_comprovacao';atual.servidor=null;cfNovoClienteLocal();}
    }).catch(function(){if(cf===atual){atual.modoServidor='treino';atual.provaEstado='pendente';atual.servidor=null;cfNovoClienteLocal();}});
    return;
  }
  if(atual.modoServidor==='legado'){
    contaRpc('cafe_iniciar').then(function(r){
      if(cf!==atual)return;
      atual.servidor=r&&r.ok?r:null;cfNovoClienteLocal();
    }).catch(function(){if(cf===atual){atual.servidor=null;cfNovoClienteLocal();}});
    return;
  }
  // Ao publicar o front antes do SQL, preservar a missão diária na RPC antiga.
  contaRpc('cafe_run_iniciar').then(function(r){
    if(cf!==atual)return;
    if(r && r.ok && r.run_id){atual.runId=r.run_id;atual.modoServidor='novo';cfNovoCliente();}
    else {atual.modoServidor='treino';atual.provaEstado='sem_comprovacao';cfNovoClienteLocal();}
  }).catch(function(){
    if(cf===atual){atual.modoServidor='legado';cfNovoCliente();}
  });
}
function cfFalaPedido(p){
  var s = tr('Quero um {b}').replace('{b}', CF_BASES[p.base][0] + ' ' + tr(CF_BASES[p.base][1]));
  if(p.cob >= 0) s += ' ' + tr('com {c}').replace('{c}', CF_COBERTURAS[p.cob][0] + ' ' + tr(CF_COBERTURAS[p.cob][1]));
  s += ' ' + tr('e {e} em cima').replace('{e}', CF_ENFEITES[p.enf][0]);
  if(p.doce >= 0) s += ' + ' + CF_DOCES[p.doce][0] + ' ' + tr(CF_DOCES[p.doce][1]);
  return s + '!';
}
// Pedido mostrado como lista do jogo, sem atribuir fala pessoal à Idol visitante.
function cfPedidoIlustrativo(p){
  var partes = [CF_BASES[p.base][0] + ' ' + tr(CF_BASES[p.base][1])];
  if(p.cob >= 0) partes.push(CF_COBERTURAS[p.cob][0] + ' ' + tr(CF_COBERTURAS[p.cob][1]));
  partes.push(CF_ENFEITES[p.enf][0] + ' ' + tr(CF_ENFEITES[p.enf][1]));
  if(p.doce >= 0) partes.push(CF_DOCES[p.doce][0] + ' ' + tr(CF_DOCES[p.doce][1]));
  return '☕ ' + partes.join(' · ');
}
function cfEscolher(tipo, i){
  if(!cf) return;
  if(cf.fase === 'fim' && cf.pratica){
    if(cf.pratica.pedidos && cf.pratica.indice>=cf.pratica.pedidos.length)return;
    var m = cf.pratica.monta;
    if(Object.prototype.hasOwnProperty.call(m,tipo) && (tipo === 'base' || tipo === 'doce' || m.base >= 0)){
      m[tipo] = m[tipo] === i && (tipo === 'cob' || tipo === 'doce') ? -1 : i;
      cf.pratica.conferiu = false;
      cfUI();
      var botao = $('cfCorpo').querySelector('[data-cf="' + tipo + ':' + i + '"]');
      if(botao) botao.focus({preventScroll:true});
    }
    return;
  }
  if(cf.fase !== 'pedido') return;
  if(tipo === 'lixo'){ cf.monta = { base:-1, cob:-1, enf:-1, doce:-1 }; cfUI(); return; }
  if(tipo !== 'doce' && tipo !== 'base' && cf.monta.base < 0) return;   // primeiro a base no copo
  cf.monta[tipo] = cf.monta[tipo] === i && (tipo === 'doce' || tipo === 'cob') ? -1 : i;
  if(tipo === 'doce') cf.doceT = cfT;
  cf.aviso = '';
  cfSom('toque','card');
  cfUI();
  var botao=$('cfCorpo').querySelector('[data-cf="'+tipo+':'+i+'"]');
  if(botao&&typeof botao.focus==='function')botao.focus({preventScroll:true});
}
// O reencontro não altera perguntas, recompensas nem a memória do Handshake.
function cfCidadeReencontro(f,conta,comprovante){
 if(!f||!f.hsLembranca||!comprovante||!window.TWVidaCidade)return;
 window.TWVidaCidade.registrar('reencontro',{
   id:String(comprovante).slice(0,90)+'/'+f.nome,
   nome:f.nome,pres:f.pres,conta:conta
 });
}
var CF_PRATICA_TR = {
  pt:['Praticar este pedido','Pratique no seu ritmo','Conferir pedido','Voltar ao resultado','Pedido completo!','Confira os itens a corrigir.','Sem cobertura','Sem docinho'],
  en:['Practice this order','Practice at your own pace','Check order','Back to results','Order complete!','Check the items to fix.','No topping','No sweet'],
  es:['Practicar este pedido','Practica a tu ritmo','Comprobar pedido','Volver al resultado','¡Pedido completo!','Revisa qué ingredientes corregir.','Sin cobertura','Sin dulce'],
  id:['Latih pesanan ini','Berlatih dengan ritmemu','Periksa pesanan','Kembali ke hasil','Pesanan lengkap!','Periksa bahan yang perlu diperbaiki.','Tanpa topping','Tanpa kudapan'],
  th:['ฝึกออเดอร์นี้','ฝึกได้ตามจังหวะของคุณ','ตรวจออเดอร์','กลับไปที่ผลลัพธ์','ออเดอร์ถูกต้องครบถ้วน!','ดูส่วนผสมที่ต้องแก้ไข','ไม่ใส่ท็อปปิง','ไม่ใส่ขนม'],
  ja:['この注文を練習','自分のペースで練習','注文を確認','結果に戻る','注文どおり！','直す材料を確認しましょう。','トッピングなし','お菓子なし']
};
function cfPraticaTexto(i){ return (CF_PRATICA_TR[LANG] || CF_PRATICA_TR.pt)[i]; }
function cfLembrarErro(turno, numero, pedido, montado){
  if(!turno.erroPratica || numero >= turno.erroPratica.numero){
    turno.erroPratica = {numero:numero,categoria:montado&&['base','cob','enf','doce'].find(function(k){return pedido[k]>=0&&pedido[k]!==montado[k];}),pedido:{base:pedido.base,cob:pedido.cob,enf:pedido.enf,doce:pedido.doce}};
  }
}
var CF_FOCO_TR = {
  pt:['Praticar {x}','Pedido {i} de 3 · {x}','Próximo pedido','Três pedidos praticados.'],
  en:['Practice {x}','Order {i} of 3 · {x}','Next order','Three orders practiced.'],
  es:['Practicar {x}','Pedido {i} de 3 · {x}','Siguiente pedido','Tres pedidos practicados.'],
  id:['Latih {x}','Pesanan {i} dari 3 · {x}','Pesanan berikutnya','Tiga pesanan selesai dilatih.'],
  th:['ฝึก {x}','ออเดอร์ {i} จาก 3 · {x}','ออเดอร์ถัดไป','ฝึกครบสามออเดอร์แล้ว'],
  ja:['{x}を練習','注文{i}/3 · {x}','次の注文','3つの注文を練習しました。']
};
var CF_FOCO_TIPOS = {base:[CF_BASES,'Base'],cob:[CF_COBERTURAS,'Cobertura'],enf:[CF_ENFEITES,'Enfeite'],doce:[CF_DOCES,'Docinho']};
var CF_META_TREINO={
 pt:['No próximo turno, sirva um pedido com {x} dentro do prazo.','{x}: pedido correto e dentro do prazo!','{x}: pedido correto, mas fora do prazo.','{x}: confira os ingredientes na próxima tentativa.'],
 en:['Next shift, serve an order with {x} on time.','{x}: correct and on time!','{x}: correct, but late.','{x}: check the ingredients next time.'],
 es:['En el próximo turno, sirve un pedido con {x} a tiempo.','{x}: ¡pedido correcto a tiempo!','{x}: pedido correcto, pero tarde.','{x}: revisa los ingredientes la próxima vez.'],
 id:['Pada giliran berikutnya, sajikan pesanan dengan {x} tepat waktu.','{x}: benar dan tepat waktu!','{x}: benar, tetapi terlambat.','{x}: cek bahan pada percobaan berikutnya.'],
 th:['กะหน้าเสิร์ฟออเดอร์ที่มี{x}ให้ทันเวลา','{x}: ออเดอร์ถูกต้องและทันเวลา!','{x}: ออเดอร์ถูกต้องแต่ไม่ทันเวลา','{x}: ตรวจส่วนผสมครั้งต่อไป'],
 ja:['次の勤務で{x}の注文を時間内に出そう。','{x}：注文どおり、時間内！','{x}：注文どおり、時間切れ。','{x}：次回は材料を確認しよう。']
};
function cfMetaChave(){return 'brs48cr_cafe_meta_treino_v1:'+hsMemChave();}
function cfMetaHtml(){
  if(cf.piloto||(cf.fase!=='inicio'&&cf.dono!==contaJ))return '';
  var tipo=cf.metaTreino||cfLer(cfMetaChave(),'');
  if(!Object.hasOwn(CF_FOCO_TIPOS,tipo))return '';
  var t=CF_META_TREINO[LANG]||CF_META_TREINO.pt;
  return '<p class="hsdica" role="status">'+escHtml(t[cf.metaRetorno||0].replace('{x}',tr(CF_FOCO_TIPOS[tipo][1])))+'</p>';
}
function cfMetaAtender(p,m,saiu,certo){
  if(cf.piloto||cf.metaRetorno||cf.dono!==contaJ)return;
  var tipo=cfLer(cfMetaChave(),'');
  if(!Object.hasOwn(CF_FOCO_TIPOS,tipo)||p[tipo]<0)return;
  cf.metaTreino=tipo;
  cf.metaRetorno=certo?1:saiu&&Object.keys(CF_FOCO_TIPOS).every(function(k){return p[k]===m[k];})?2:3;
  if(certo)cfGravar(cfMetaChave(),'');
}
function cfFocoTexto(i,tipo,passo){
  var t=CF_FOCO_TIPOS[tipo];
  return (CF_FOCO_TR[LANG]||CF_FOCO_TR.pt)[i].replace('{x}',t?tr(t[1]):'').replace('{i}',passo);
}
function cfFocoAbrir(tipo){
  var erros=cf && cf.errosCategorias && cf.errosCategorias[tipo], t=CF_FOCO_TIPOS[tipo];
  if(!t || !erros || cf.fase!=='fim' || cf.pratica)return false;
  var p=erros.pedido, total=t[0].length, primeiro=p[tipo] < 0 ? erros.servido : p[tipo];
  if(primeiro<0 || primeiro>=total)primeiro=0;
  var segundo=(primeiro+1)%total;
  var valores=p[tipo]<0 ? [-1,primeiro,segundo] :
    (tipo==='cob'||tipo==='doce') ? [primeiro,-1,segundo] : [primeiro,segundo,(primeiro+2)%total];
  cf.pratica={categoria:tipo,pedidos:valores.map(function(v){return Object.assign({},p,{[tipo]:v});}),
    indice:0,monta:{base:-1,cob:-1,enf:-1,doce:-1},conferiu:false};
  return true;
}
function cfPraticaHtml(){
  var treino = cf.pratica, lista=treino.pedidos, m=treino.monta;
  var p=lista?lista[treino.indice]:cf.erroPratica.pedido;
  if(lista && !p)return '<p class="hsdica" id="cfPraticaTitulo" tabindex="-1" role="status">'+escHtml(cfFocoTexto(3))+
    '</p><button type="button" class="btn alt" data-cf-pratica="voltar">'+escHtml(cfPraticaTexto(3))+'</button>';
  var completo = m.base >= 0 && m.enf >= 0;
  var h = '<p class="hsdica" id="cfPraticaTitulo" tabindex="-1">' + escHtml(cf.piloto ? 'Pedido da Rua Fofa · um atendimento sem cronômetro' : lista ? cfFocoTexto(1,treino.categoria,treino.indice+1) : cfPraticaTexto(1)) + '</p>' +
    '<p class="cfpedidotxt"><b>' + escHtml(tr('Pedido')) + '</b> · ' + escHtml(cfPedidoIlustrativo(p)) + '</p>' +
    cfBotoes('base', CF_BASES, '1. Base', m) + cfBotoes('cob', CF_COBERTURAS, '2. Cobertura (se pedir)', m) +
    cfBotoes('enf', CF_ENFEITES, '3. Enfeite', m) + cfBotoes('doce', CF_DOCES, 'Docinho (se pedir)', m);
  if(treino.conferiu){
    var itens = [['base',CF_BASES],['cob',CF_COBERTURAS,6],['enf',CF_ENFEITES],['doce',CF_DOCES,7]];
    var certo = itens.every(function(item){ return m[item[0]] === p[item[0]]; });
    h += '<div role="status"><p class="hsdica">' + escHtml(cfPraticaTexto(certo ? 4 : 5)) + '</p><ul>' +
      itens.map(function(item){
        var esperado = item[1][p[item[0]]];
        var nome = esperado ? tr(esperado[1]) : cfPraticaTexto(item[2]);
        return '<li>' + (m[item[0]] === p[item[0]] ? '✅ ' : '❌ ') + escHtml(nome) + '</li>';
      }).join('') + '</ul>' +
      (cf.piloto && certo ? '<p>' + (cf.pilotoEntregue ? '☕ Pedido entregue! A plaquinha da casa já está na vitrine da Rua Fofa.' : 'O turno da Rua Fofa já terminou.') + '</p>' + (cf.pilotoEntregue ? TW_PILOTO_BAIRRO.aposContribuicao() : '') : '') + '</div>';
  }
  var proximo=lista && treino.conferiu && ['base','cob','enf','doce'].every(function(k){return m[k]===p[k];});
  return h + '<div class="btns"><button type="button" class="btn" data-cf-pratica="'+(proximo?'proximo':'conferir')+'"' +
    (completo ? '' : ' disabled') + '>' + escHtml(proximo?cfFocoTexto(2):cfPraticaTexto(2)) +
    '</button><button type="button" class="btn alt" data-cf-pratica="voltar">' +
    escHtml(cf.piloto ? 'Voltar à Rua Fofa' : cfPraticaTexto(3)) + '</button></div>';
}
function cfDetalhePedido(pedido, montado){
  var ingredientes = {base:CF_BASES, cob:CF_COBERTURAS, enf:CF_ENFEITES, doce:CF_DOCES};
  var diferentes = Object.keys(ingredientes).filter(function(tipo){ return pedido[tipo] !== montado[tipo]; });
  if(diferentes.length !== 1) return '';
  var tipo = diferentes[0], item = ingredientes[tipo][pedido[tipo]];
  var textos = {
    pt:['Era {item}! O resto ficou lindo.','sem cobertura','sem docinho'],
    en:['I asked for {item}! The rest looks lovely.','no topping','no sweet'],
    es:['¡Pedí {item}! El resto quedó precioso.','sin cobertura','sin un dulce'],
    id:['Aku pesan {item}! Selebihnya bagus sekali.','tanpa topping','tanpa kudapan'],
    th:['ฉันสั่ง {item}! ที่เหลือดูดีมาก','แบบไม่ใส่ท็อปปิง','แบบไม่มีขนม'],
    ja:['注文は「{item}」だったよ！ほかはばっちり。','トッピングなし','お菓子なし']
  };
  var idioma = textos[typeof LANG === 'string' ? LANG : 'pt'] || textos.pt;
  var nome = item ? tr(item[1]) : tipo === 'cob' ? idioma[1] : idioma[2];
  return idioma[0].replace('{item}', nome);
}
var CF_CONFIRMACAO = {
  pt:['Confirmando com o servidor…','Pedido confirmado para a missão do dia.','Este pedido não contou para a missão.','Sem confirmação online. Você pode continuar jogando.','Treino: resultado local.'],
  en:['Checking with the server…','Order confirmed for the daily mission.','This order did not count toward the mission.','Online confirmation unavailable. You can keep playing.','Practice: local result.'],
  es:['Confirmando con el servidor…','Pedido confirmado para la misión diaria.','Este pedido no contó para la misión.','Sin confirmación en línea. Puedes seguir jugando.','Práctica: resultado local.'],
  id:['Memeriksa dengan server…','Pesanan dikonfirmasi untuk misi harian.','Pesanan ini tidak dihitung untuk misi.','Konfirmasi daring tidak tersedia. Kamu bisa terus bermain.','Latihan: hasil lokal.'],
  th:['กำลังยืนยันกับเซิร์ฟเวอร์…','ยืนยันออเดอร์สำหรับภารกิจวันนี้แล้ว','ออเดอร์นี้ไม่นับในภารกิจ','ยืนยันออนไลน์ไม่ได้ เล่นต่อได้','โหมดซ้อม: ผลบนอุปกรณ์นี้'],
  ja:['サーバーに確認中…','きょうのミッションの注文として確認しました。','この注文はミッションにカウントされませんでした。','オンライン確認ができません。そのまま遊べます。','練習：この端末での結果。']
};
var CF_DESPEDIDA = {
  pt:['Sua bebida de assinatura ficou uma delícia! Até a próxima!','Adorei o pedido. Até a próxima!','Na próxima, quero tentar de novo. Até mais!','Preciso ir. Volto outro dia para provar!'],
  en:['Your signature drink was delicious! See you next time!','I loved my order. See you next time!','Let’s try again next time. See you!','I have to go. I’ll come back for a taste!'],
  es:['¡Tu bebida de autor estaba deliciosa! ¡Hasta la próxima!','Me encantó el pedido. ¡Hasta la próxima!','Lo intentamos otra vez la próxima. ¡Hasta luego!','Tengo que irme. ¡Otro día vuelvo a probar!'],
  id:['Minuman andalanmu enak sekali! Sampai jumpa!','Pesananku enak! Sampai jumpa!','Kita coba lagi lain kali. Sampai jumpa!','Aku harus pergi. Lain kali aku kembali untuk mencobanya!'],
  th:['เครื่องดื่มสูตรพิเศษของคุณอร่อยมาก! ไว้เจอกันนะ!','ชอบออเดอร์นี้มาก ไว้เจอกันนะ!','คราวหน้าลองใหม่กันนะ แล้วเจอกัน!','ต้องไปแล้ว วันหลังจะกลับมาชิมนะ!'],
  ja:['あなたの特製ドリンク、おいしかった！またね！','注文したもの、おいしかったよ。またね！','今度またお願いするね。それじゃあ！','もう行かなきゃ。また味わいに来るね！']
};
var CF_PLACAR_MISSAO = {
  pt:['Missão do Café concluída','{n} de {meta} pedidos confirmados'],
  en:['Café mission completed','{n} of {meta} orders confirmed'],
  es:['Misión del Café completada','{n} de {meta} pedidos confirmados'],
  id:['Misi Kafe selesai','{n} dari {meta} pesanan dikonfirmasi'],
  th:['สำเร็จภารกิจคาเฟ่','ยืนยันแล้ว {n} จาก {meta} ออเดอร์'],
  ja:['カフェのミッション達成','確認済みの注文 {n} / {meta} 件']
};
function cfConsultarMissao(partida){
  var dono = partida.dono, sessao = partida.sessao;
  if(!dono || dono !== contaJ || sessao !== (typeof contaSessaoToken === 'undefined' ? null : contaSessaoToken) ||
    partida.missaoCafe === false || (partida.missaoCafe && partida.missaoCafe.pronta)) return;
  var consulta = {};
  partida.missaoLeitura = consulta;
  contaRpc('missoes').then(function(lista){
    if(cf !== partida || partida.missaoLeitura !== consulta || dono !== contaJ ||
      sessao !== (typeof contaSessaoToken === 'undefined' ? null : contaSessaoToken) || !Array.isArray(lista)) return;
    var m = lista.find(function(m){return m && m.k === 'cafe' && Number(m.meta)>0;});
    partida.missaoCafe = m ? {dono:dono,sessao:sessao,meta:Number(m.meta),progresso:Math.max(0,Math.min(Number(m.meta),Number(m.prog)||0)),
      pronta:m.feito === true || Number(m.prog) >= Number(m.meta)} : false;
    cfUI();
  }).catch(function(){});
}
function cfMissaoHtml(){
  var m = cf.missaoCafe;
  if(!m || m.dono !== contaJ || m.sessao !== (typeof contaSessaoToken === 'undefined' ? null : contaSessaoToken)) return '';
  var textos = CF_PLACAR_MISSAO[LANG] || CF_PLACAR_MISSAO.pt;
  var texto = m.pronta ? textos[0] : textos[1].replace('{n}',m.progresso).replace('{meta}',m.meta);
  return '<p class="cf-missao">' + escHtml(texto) + '</p>';
}
function cfBarraPedido(sufixo,fracao,nome){
  var pc = Math.round(Math.max(0,Math.min(1,fracao))*100);
  return '<div class="hstempo cfpac" role="progressbar" aria-label="' +
    escHtml(tr('Paciência do cliente') + (nome ? ' · ' + nome : '')) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc +
    '"><b id="cfPacEmo'+sufixo+'" aria-hidden="true">😊</b><i id="cfPac'+sufixo+'" style="width:'+pc+'%"></i></div>';
}
function cfRetornoPedido(indice,nome,detalhe){
  return '<div class="cf-retorno">' + (detalhe||'') + cfConfirmacaoHtml(indice,nome) + cfMissaoHtml() + '</div>';
}
function cfConfirmacaoHtml(indice,nome){
  var mensagem = (CF_CONFIRMACAO[LANG] || CF_CONFIRMACAO.pt)[indice];
  return mensagem ? '<p class="hsdica" role="status">' + escHtml(nome ? nome + ' · ' + mensagem : mensagem) + '</p>' : '';
}
function cfServir(saiu){
  if(!cf || cf.fase !== 'pedido') return;
  var p = cf.cli.pedido, m = cf.monta, faAtendido = cf.cli;
  var contaAtendimento = typeof hsMemChave === 'function' ? hsMemChave() : '';
  var certo = !saiu && m.base === p.base && m.cob === p.cob && m.enf === p.enf && m.doce === p.doce;
  cfMetaAtender(p,m,saiu,certo);
  var resto = Math.max(0, 1 - (cfT - cf.t0) / cfPaciencia());
  var numero = ++cf.atendidos;
  if(!certo) cfLembrarErro(cf, numero, p,m);
  cf.confirmacaoPedido = cf.modoServidor === 'treino' && cf.provaEstado === 'pendente' ? 3 : 4;
  cf.despedidaAssinatura = !!(cf.assinatura && m.base === cf.assinatura.base && m.enf === cf.assinatura.enf);
  cf.despedidaSaiu = !!saiu;
  if(cf.servidor && cf.modoServidor==='novo'){
    var atual=cf, args={p_sessao:cf.servidor.sessao,
      p_monta:{base:m.base,cob:m.cob,enf:m.enf,doce:m.doce},p_saiu:!!saiu};
    atual.verificacaoPendente=true; atual.confirmacaoPedido=0;
    contaRpc('cafe_run_etapa',args).then(function(r){
      if(cf!==atual)return;
      atual.verificacaoPendente=false; atual.t0=Math.max(atual.t0,cfT - 30);
      atual.confirmacaoPedido = r && r.ok && r.confirmado ? (r.certo === true ? 1 : 2) : 3;
      if(r && r.ok && r.confirmado){
        if(r.certo === false) cfLembrarErro(atual, numero, p);
        if(r.certo === true && certo && typeof hsCafeConfirmar === 'function') hsCafeConfirmar(faAtendido, contaAtendimento);
        if(r.certo===true&&certo)cfCidadeReencontro(faAtendido,contaAtendimento,args.p_sessao);
        atual.pontos=+r.pontos||0;atual.vidas=+r.vidas;atual.perfeitos=+r.perfeitos;
        atual.combo=+r.combo||0;
        if(r.certo){
          atual.provaEstado='confirmado';
          cfConsultarMissao(atual);
          try{localStorage.setItem('tw_cf_dia',new Date(Date.now()-3*36e5).toISOString().slice(0,10));}catch(e){}
        }else if(atual.provaEstado!=='confirmado') atual.provaEstado='sem_comprovacao';
        if(!!r.certo!==atual.ok){
          atual.ok=!!r.certo;
          atual.detalhePedido='';
          atual.fala=tr(r.certo?'Pedido confirmado! 💖':'Pedido não confirmado pelo servidor. 🥲');
        }
      }else{atual.modoServidor='treino';atual.provaEstado='sem_comprovacao';}
      cfUI();
    }).catch(function(){
      if(cf!==atual)return;
      atual.verificacaoPendente=false;atual.t0=Math.max(atual.t0,cfT - 30);atual.modoServidor='treino';atual.provaEstado='pendente';atual.confirmacaoPedido=3;cfUI();
    });
  }else if(cf.servidor && cf.modoServidor==='legado'){
    var atualLegado=cf;
    atualLegado.verificacaoPendente=true; atualLegado.confirmacaoPedido=0;
    contaRpc('cafe_concluir',{p_sessao:cf.servidor.sessao,
      p_monta:{base:m.base,cob:m.cob,enf:m.enf,doce:m.doce}}).then(function(r){
      if(cf!==atualLegado)return;
      atualLegado.verificacaoPendente=false; atualLegado.t0=Math.max(atualLegado.t0,cfT - 30);
      var confirmado = r && r.ok && r.confirmado && certo && r.certo !== false;
      atualLegado.confirmacaoPedido = confirmado ? 1 : r && r.ok ? 2 : 3;
      if(confirmado){
        if(certo && r.certo !== false && typeof hsCafeConfirmar === 'function') hsCafeConfirmar(faAtendido, contaAtendimento);
        if(certo&&r.certo===true)cfCidadeReencontro(faAtendido,contaAtendimento,atualLegado.servidor&&atualLegado.servidor.sessao);
        try{localStorage.setItem('tw_cf_dia',new Date(Date.now()-3*36e5).toISOString().slice(0,10));}catch(e){}
        atualLegado.provaEstado='confirmado';
        cfConsultarMissao(atualLegado);
        if(typeof twMissoesAtualizar==='function')twMissoesAtualizar();
      }else atualLegado.provaEstado='sem_comprovacao';
      if(cf===atualLegado)cfUI();
    }).catch(function(){if(cf===atualLegado){ atualLegado.verificacaoPendente=false; atualLegado.t0=Math.max(atualLegado.t0,cfT - 30); atualLegado.provaEstado='pendente'; atualLegado.confirmacaoPedido=3; cfUI(); }});
  }
  if(certo){
    if(window.TW_HUMOR) window.TW_HUMOR.treino('cafe');
    cf.combo++; cf.perfeitos++;
    var semana=typeof eventoAtual==='function' && p.base===eventoAtual().base;
    cf.pontos+=(semana?50:0)+Math.round((100+resto*100+(p.cob>=0?30:0)+(p.doce>=0?40:0))*(1+Math.min(cf.combo-1,5)*.1));
    var oks={animado:['Que delícia! Vou postar foto! 📸','Perfeito!! 💖'],
      timido:['E-está lindo… obrigado. 🥹','Tão gostoso…'],
      fofo:['Que fofo esse copo! 💕','Yay! Igualzinho! ☕']}[cf.cli.jeito]||['Perfeito!! 💖'];
    cf.fala=tr(oks[Math.floor(Math.random()*oks.length)]);
    var rec=cfLer(CF_RECEITAS_KEY,{}),chave=p.base+'-'+p.enf;
    if(!rec[chave]){
      rec[chave]=1;cfGravar(CF_RECEITAS_KEY,rec);cf.novas.push(cfNomeReceita(p));
      if(Object.keys(rec).length>=CF_BASES.length*CF_ENFEITES.length &&
          typeof conqGanhar==='function' && conqGanhar('jogo_caderno'))
        cf.conq.push('📒 '+tr('Caderno completo'));
    }
    for(var k=0;k<6;k++)cf.hearts.push({x:.2+Math.random()*.2,y:.55,v:.004+Math.random()*.004,t:0,e:['💖','☕','✨'][k%3]});
    cfSom('servir','star');
  }else{
    cf.combo=0;cf.vidas--;
    cf.detalhePedido = saiu ? '' : cfDetalhePedido(p, m);
    cf.fala=saiu?tr('Demorou… volto outro dia. 😢'):tr('Hmm… não foi bem isso que eu pedi. 🥲');
    cfSom('perdeu','hit');
  }
  if(typeof eventoPetReagir==='function')eventoPetReagir('cafe',cfT,false,certo?(cf.combo>=3?'combo':'acerto'):'erro');
  cf.ok=certo;cf.fase='reacao';cf.t0=cfT;cfUI();
}
function cfFim(){
  if(!cf||cf.fase==='fim')return;
  var atual=cf;
  cf.fase='fim';
  if(cf.alternado){ cfUI(); return; }
  if(cf.perfeitos>=12&&typeof conqGanhar==='function'&&conqGanhar('jogo_barista'))
    cf.conq.push('🧋 '+tr('Barista perfeito'));
  var rec=typeof recMaiorLocal==='function'?recMaiorLocal('cafe'):cfLer(CF_RECORDE_KEY,0);
  cf.novoRec=cf.pontos>rec;
  if(typeof recRegistrarLocal==='function')recRegistrarLocal('cafe',cf.pontos);
  if(!contaJ&&cf.novoRec)cfGravar(CF_RECORDE_KEY,cf.pontos);
  if(atual.modoServidor==='novo'&&atual.runId){
    atual.provaEstado='finalizando';
    contaRpc('cafe_run_finalizar',{p_run:atual.runId}).then(function(r){
      if(cf!==atual)return;
      if(r&&r.ok&&r.confirmado){
        atual.provaEstado='verificado';
        cfConsultarMissao(atual);
        if(window.TWVidaCidade)window.TWVidaCidade.registrar('cafe',{id:atual.runId});
        atual.pontosVerificados=+r.pontos_verificados||0;
        atual.pontos=atual.pontosVerificados;
        if(typeof recCarregar==='function')recCarregar();
        if(typeof twMissoesAtualizar==='function')twMissoesAtualizar();
      }else atual.provaEstado='sem_comprovacao';
      if(!atual.pratica) cfUI();
    }).catch(function(){if(cf===atual){atual.provaEstado='pendente';if(!atual.pratica) cfUI();}});
  }
  cfUI();
}
function cfLoop(ms){
  cfAnim = 0; if(!twAnimacaoVisivel(cfOv)) return;
  var d = window.TWMotionLifecycle ? TWMotionLifecycle.frameDelta($('cfCv'), ms) : 1; cfT += d;
  if(cf){
    var dt = cfT - cf.t0;
    if(cf.fase === 'pedido' && cf.cli && cf.cli.vaiRoubar && !cf.cli.roubou && cf.monta.doce >= 0 && cfT - cf.doceT > 45 && typeof eventoPet === 'function' && eventoPet()){   // o pet pega o docinho!
      var pt = eventoPet(); cf.cli.roubou = true; cf.monta.doce = -1; cf.rouboT = cfT; cf.aviso = '🐾 ' + tr('{p} pegou o docinho! Coloque outro.').replace('{p}', pt.nome || tr('Seu pet')); cfUI(); }
    if(cf.fase === 'pedido'){ if(dt > cfPaciencia()) cfServir(true); var bar = $('cfPac'); if(bar) cfPacienciaUI(bar, Math.max(0, 100 - dt / cfPaciencia() * 100)); }
    else if(cf.fase === 'reacao' && dt > (cf.detalhePedido || cf.cli.hsLembranca ? 180 : 90) && !cf.verificacaoPendente){ if(cf.vidas <= 0 || cf.atendidos >= 12) cfFim(); else cfNovoCliente(); }
  }
  if(Math.floor(cfT / 2) !== Math.floor((cfT - d) / 2)) cfDesenhar();
  cfAnim = requestAnimationFrame(cfLoop);
}
// Copo e itens no mesmo desenho dos personagens e roupas: formas chapadas (retângulos, elipses, triângulos)
// numa grade de unidades igual à do Idol, sem contorno, com um tom mais escuro e um mais claro.
function cfEscurece(hex, n){ return '#' + hex.replace(/^#/, '').replace(/../g, function(cc){ return ('0' + Math.max(0, Math.min(255, parseInt(cc, 16) + n)).toString(16)).substr(-2); }); }
function cfCopo(x, cx, by, m, k){   // k = tamanho de 1 unidade (o mesmo do Idol em cena)
  function E(ex, ey, rx, ry){ x.beginPath(); x.ellipse(cx + ex * k, by + ey * k, rx * k, ry * k, 0, 0, 7); x.fill(); }
  function T(a){ x.beginPath(); x.moveTo(cx + a[0] * k, by + a[1] * k); for(var i = 2; i < a.length; i += 2) x.lineTo(cx + a[i] * k, by + a[i + 1] * k); x.closePath(); x.fill(); }
  function R(rx, ry, w, h){ x.fillRect(cx + rx * k, by + ry * k, w * k, h * k); }
  x.save();
  x.fillStyle = 'rgba(30,10,60,.22)'; E(0, 0, 9, 1.6);   // sombra no balcão
  x.fillStyle = '#ff6fb5'; R(2, -30, 2, 12); R(2, -31, 5, 2);   // canudo
  x.fillStyle = 'rgba(235,245,255,.75)'; T([-7, -21, 7, -21, 5.5, 0, -5.5, 0]);   // copo
  if(m.base >= 0){ var cor = CF_BASES[m.base][2]; x.fillStyle = cor; T([-6.2, -17, 6.2, -17, 5, -1, -5, -1]); x.fillStyle = cfEscurece(cor, -40); T([2.5, -17, 6.2, -17, 5, -1, 1.8, -1]); }
  x.fillStyle = 'rgba(255,255,255,.7)'; R(-5.5, -19, 1.2, 16);   // brilho do vidro
  x.fillStyle = '#ff9ccf'; T([-6.6, -12, 6.6, -12, 6.3, -8.5, -6.3, -8.5]); x.fillStyle = '#fff'; R(-2.5, -11, 5, 1.4);   // faixa TsuLiPa
  // A borda elíptica dá profundidade ao copo sem mudar os ingredientes.
  x.fillStyle = '#d7c6e3'; E(0,-21.5,7.6,1.65);
  x.fillStyle = m.base>=0 ? CF_BASES[m.base][2] : '#edf4fa'; E(0,-21.65,6.3,.85);
  x.fillStyle = 'rgba(255,255,255,.65)'; E(-3.4,-22.1,2,.35);
  var topo = -22;
  if(m.cob === 0 || m.cob === 2){ x.fillStyle = '#f1e6da'; E(0, -22, 7.5, 2.6); x.fillStyle = '#fffaf2'; E(0, -23.5, 7, 2.6); E(0, -26, 5, 2.4); E(0, -28.3, 3, 2); x.fillStyle = '#fffaf2'; T([-1, -29.5, 1, -29.5, 0, -32]); topo = -30;
    if(m.cob === 2){ [['#ff6fb5', -4, -24], ['#7b3ff0', 2, -25], ['#ffd23f', -1, -27], ['#3fc1ff', 4, -23], ['#5fd18b', -3, -26.5], ['#ff6fb5', 1, -29], ['#ffd23f', 5, -24.5], ['#3fc1ff', -5, -23]].forEach(function(p){ x.fillStyle = p[0]; R(p[1], p[2], 1.2, .6); }); } }
  else if(m.cob === 1){ x.fillStyle = '#f0a73a'; E(0, -22.5, 7.4, 2.2); R(-6, -22, 1.4, 3.5); R(-2, -22, 1.4, 5); R(3, -22, 1.4, 2.8); E(-5.3, -18.5, .7, .7); E(-1.3, -17, .7, .7); E(3.7, -19.2, .7, .7); x.fillStyle = '#ffc46b'; E(-2, -23.2, 3, .7); topo = -24; }
  // enfeite
  var ex = -1, ey = topo - 3;
  if(m.enf === 0){ x.fillStyle = '#ff4f9a'; E(ex - 1.6, ey - 1, 2, 2); E(ex + 1.6, ey - 1, 2, 2); T([ex - 3.5, ey - .3, ex + 3.5, ey - .3, ex, ey + 3.2]); x.fillStyle = '#ffb3d9'; E(ex - 2, ey - 1.6, .7, .6); }
  else if(m.enf === 1){ x.fillStyle = '#ffd23f'; var pts = []; for(var q = 0; q < 10; q++){ var an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 1.7 : 3.8; pts.push(ex + Math.cos(an) * rr, ey + Math.sin(an) * rr); } T(pts); x.fillStyle = '#fff3a6'; E(ex - .8, ey - .9, .7, .6); }
  else if(m.enf === 2){ x.fillStyle = '#5fb04a'; T([ex - 1.8, ey + 1, ex - 1, ey + 1, ex + 1.4, ey - 4.5, ex + 2, ey - 4]); T([ex + 2.4, ey + 1.2, ex + 3, ey + 1.2, ex + 2, ey - 4]); x.fillStyle = '#d6123a'; E(ex - 1.6, ey + 1.6, 1.9, 1.9); E(ex + 2.8, ey + 2, 1.9, 1.9); x.fillStyle = '#ff7a8a'; E(ex - 2.2, ey + 1, .5, .5); E(ex + 2.2, ey + 1.4, .5, .5); }
  else if(m.enf === 3){ x.fillStyle = '#e8b27a'; T([ex, ey, ex - 4.5, ey - 2.5, ex - 4.5, ey + 2.5]); T([ex, ey, ex + 4.5, ey - 2.5, ex + 4.5, ey + 2.5]); x.fillStyle = '#ff9ccf'; E(ex, ey, 1.3, 1.3); x.fillStyle = '#c98b55'; R(ex - 3.6, ey - .3, 1, .6); R(ex + 2.6, ey - .3, 1, .6); }
  // docinho no pratinho, ao lado
  if(m.doce >= 0){ var dx = 14;
    x.fillStyle = '#e9dcef'; E(dx, -.4, 7.5, 1.8); x.fillStyle = '#ffffff'; E(dx, -1, 7, 1.6);
    if(m.doce === 0){ x.fillStyle = '#c98b55'; E(dx, -3.6, 4.6, 3); x.fillStyle = '#e3a346'; E(dx, -4, 4.2, 2.6); x.fillStyle = '#5b3420'; [[-2, -4.6], [1.2, -3], [2.4, -5], [-.6, -5.6], [-2.6, -3]].forEach(function(p){ E(dx + p[0], p[1], .6, .5); }); }
    else if(m.doce === 1){ x.fillStyle = '#5b3420'; R(dx - 4, -6, 8, 4.6); x.fillStyle = '#8a5236'; R(dx - 4, -7.4, 8, 1.8); x.fillStyle = '#ff9ccf'; E(dx, -7.4, 1, .7); x.fillStyle = '#a8683f'; R(dx - 3.4, -6.9, 2, .5); }
    else if(m.doce === 2){ x.fillStyle = '#d98a2b'; E(dx - 3.4, -2.6, 2, 1.8); E(dx + 3.4, -2.6, 2, 1.8); x.fillStyle = '#e8a33c'; E(dx - 1.6, -3.6, 2.3, 2.4); E(dx + 1.6, -3.6, 2.3, 2.4); x.fillStyle = '#ffc46b'; E(dx, -4.4, 2, 2.6); x.fillStyle = '#ffe2a6'; E(dx - .6, -5.6, .8, .5); }
    else { x.fillStyle = '#d99a4e'; R(dx - 4.5, -7.6, 9, 6.2); x.fillStyle = '#ffd27a'; for(var a1 = 0; a1 < 3; a1++) for(var b1 = 0; b1 < 2; b1++) R(dx - 3.7 + a1 * 2.8, -6.8 + b1 * 2.8, 2, 2); x.fillStyle = '#fffaf2'; E(dx + 1.5, -7.6, 2, 1); x.fillStyle = '#ff6fb5'; E(dx + 1.5, -8.4, .7, .6); }
  }
  x.restore();
}
// Pequenas manias visuais dos fãs enquanto esperam: só Canvas e tempo da cena.
// Não altera a personalidade sorteada, o pedido, a paciência nem os saves.
function cfClienteGesto(c, dt, fase){
  if(!c || fase !== 'pedido' || dt < 65) return null;
  var momento = (dt - 65) % 330;
  if(momento >= 82) return null;
  var u = momento / 82, alfa = Math.sin(u * Math.PI), jeito = c.jeito;
  return {dy:-(jeito === 'animado' ? 5 : jeito === 'timido' ? .7 : 2) * alfa,
    dx:(jeito === 'timido' ? -2 : jeito === 'fofo' ? 2 : 0) * alfa,
    pose:jeito === 'animado' ? 'tchau' : jeito === 'timido' ? '' : 'coracao',
    sinal:c.hsLembranca ? '💌' : jeito === 'animado' ? '📸' : jeito === 'timido' ? '♡' : '🎀',
    u:u, alfa:alfa};
}
// Sinal visual de espera longa usando a paciência já existente (sem novos timers).
function cfClienteImpaciente(c, dt, limite, fase){
  if(!c || fase !== 'pedido' || limite <= 0) return null;
  var restante = 1 - dt / limite, ciclo = dt % 104;
  if(restante > .3 || restante <= 0 || ciclo >= 62) return null;
  var u = ciclo / 62, alfa = Math.sin(u * Math.PI), jeito = c.jeito;
  var urgente = restante < .12;
  return {dy:-(jeito === 'animado' ? 3 : jeito === 'timido' ? .5 : 1.5) * alfa,
    dx:(jeito === 'timido' ? -2 : jeito === 'fofo' ? 1.2 : 0) * alfa,
    pose:jeito === 'animado' ? 'tchau' : jeito === 'timido' ? '' : 'coracao',
    expr:jeito === 'timido' ? (urgente ? 5 : 0) : jeito === 'animado' ? 4 : (urgente ? 4 : 0),
    sinal:c.hsLembranca ? '💌' : jeito === 'animado' ? '!' : jeito === 'timido' ? '♡' : urgente ? '💦' : '✧',
    alfa:alfa * (.55 + (1 - restante / .3) * .35)};
}
// Saudação breve do fã já reconhecido pelo Handshake (memória local existente).
// Usa o mesmo quadro/pose do Café; não cria registro, prêmio ou temporizador.
function cfClienteReencontro(c, dt, fase){
  if(!c || !c.hsLembranca || fase !== 'pedido' || dt < 18 || dt >= 118) return null;
  var u = (dt - 18) / 100, alfa = Math.sin(u * Math.PI), jeito = c.jeito;
  return {dx:(jeito === 'timido' ? -2 : jeito === 'fofo' ? 2 : 0) * alfa,
    dy:-(jeito === 'animado' ? 6 : jeito === 'timido' ? 1.2 : 3) * alfa,
    pose:jeito === 'animado' ? 'tchau' : jeito === 'timido' ? '' : 'coracao',
    expr:jeito === 'animado' ? 3 : jeito === 'timido' ? 2 : 6,
    sinal:jeito === 'animado' ? '✦' : jeito === 'timido' ? '♡' : '♥',
    alfa:alfa, reencontro:true};
}
function cfDesenhar(){
  var cv = $('cfCv'); if(!cv) return; if(typeof twNitido === 'function') twNitido(cv);
  var x = cv.getContext('2d'), W2 = cv.width, H2 = cv.height, t = cfT;
  // parede listrada pastel + varal de luzinhas + quadro do cardápio
  for(var i = 0; i < 16; i++){ x.fillStyle = i % 2 ? '#ffe3f1' : '#fff3f9'; x.fillRect(i * W2 / 16, 0, W2 / 16 + 1, H2); }
  x.save(); var luz = x.createRadialGradient(W2 * .28, H2 * .12, 10, W2 * .28, H2 * .12, W2 * .7);
  luz.addColorStop(0, 'rgba(255,255,255,.55)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = luz; x.fillRect(0, 0, W2, H2); x.restore();
  x.strokeStyle = '#d9b3ff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 18); x.quadraticCurveTo(W2 / 2, 44, W2, 18); x.stroke();
  for(var l = 0; l < 14; l++){ var lx = l * W2 / 13, ly = 18 + Math.sin(l / 13 * Math.PI) * 13; x.fillStyle = ['#ff6fb5', '#ffd23f', '#7b3ff0', '#3fc1ff'][l % 4]; x.globalAlpha = .6 + .4 * Math.sin(t / 12 + l); x.beginPath(); x.arc(lx, ly + 6, 5, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  // Janela de atendimento recuada no vão lateral, com soleira voltada ao balcão.
  x.save(); x.translate(W2*.075,H2*.16); x.scale(W2*.42,H2*.38);
  x.fillStyle='#c5a0ad'; x.fillRect(0,0,1,1);
  x.fillStyle='#9c859b'; x.fillRect(.035,.045,.925,.9);
  x.fillStyle='#b9d5df'; x.fillRect(.09,.095,.86,.795);
  x.fillStyle='#dec1ca'; x.beginPath(); x.moveTo(.035,.945); x.lineTo(.09,.89);
  x.lineTo(.95,.89); x.lineTo(.96,.945); x.closePath(); x.fill();
  x.fillStyle='#fff1df'; x.fillRect(.51,.095,.018,.80); x.fillRect(.09,.38,.86,.027);
  x.fillStyle='#c59384'; x.fillRect(-.025,.96,1.05,.075); x.restore();
  // Quadro com moldura de madeira, borda interna e brilho discreto (mantém o mesmo menu).
  x.save(); var mx = W2 * .6, my = 40, mw = W2 * .36, mh = 96;
  x.shadowColor = 'rgba(53,20,76,.28)'; x.shadowBlur = 10; x.shadowOffsetY = 5;
  var moldura = x.createLinearGradient(0, my, 0, my + mh);
  moldura.addColorStop(0, '#f4c08a'); moldura.addColorStop(.5, '#c98b55'); moldura.addColorStop(1, '#a96c42');
  x.fillStyle = moldura; x.beginPath(); if(x.roundRect) x.roundRect(mx - 4, my - 4, mw + 8, mh + 8, 13); else x.rect(mx - 4, my - 4, mw + 8, mh + 8); x.fill();
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
  var giz = x.createLinearGradient(mx, my, mx + mw, my + mh);
  giz.addColorStop(0, '#615174'); giz.addColorStop(1, '#392d53');
  x.fillStyle = giz; x.beginPath(); if(x.roundRect) x.roundRect(mx + 2, my + 2, mw - 4, mh - 4, 8); else x.rect(mx + 2, my + 2, mw - 4, mh - 4); x.fill();
  x.strokeStyle = 'rgba(255,227,184,.55)'; x.lineWidth = 1.5;
  x.beginPath(); if(x.roundRect) x.roundRect(mx + 6, my + 6, mw - 12, mh - 12, 6); else x.rect(mx + 6, my + 6, mw - 12, mh - 12); x.stroke();
  x.fillStyle = '#fff'; x.font = '900 16px "Mochiy Pop One","M PLUS Rounded 1c",sans-serif'; x.textAlign = 'center'; x.fillText('☕ Happy⭐Cafe!', W2 * .78, 62);
  x.font = '800 12px "M PLUS Rounded 1c",sans-serif'; x.fillStyle = '#ffe2f1'; x.fillText('Shakes · Frappés · Lattes', W2 * .78, 82); x.fillStyle = '#c8e3fb'; x.fillText('Cookies · Brownies · Waffles', W2 * .78, 100);
  x.fillStyle = '#ffe47c'; x.fillText('ハッピー・カフェ', W2 * .78, 120); x.restore();
  // Lambris baixos com painel de madeira: plano físico atrás dos clientes.
  x.save();x.fillStyle='#edd0dc';x.fillRect(0,H2*.57,W2,H2*.17);
  x.fillStyle='#d5a5bc';x.fillRect(0,H2*.57,W2,3);
  x.strokeStyle='#dbb4c6';x.lineWidth=1.5;
  for(var painel=0;painel<6;painel++){x.strokeRect(painel*W2/6+5,H2*.59,W2/6-10,H2*.13);}
  x.restore();
  // cliente no balcão
  var c = cf && !cf.duplo && cf.cli;
  if(cf && cf.duplo && typeof cfDuploClientes === 'function') cfDuploClientes(x, W2, H2, t);   // modo Dois no balcão (cafe-duplo.js)
  if(c){
    var dt = t - cf.t0, entra = cf.fase === 'pedido' ? Math.max(0,Math.min(1, dt / 14)) : 1, sai = cf.fase === 'reacao' && dt > 50 ? (dt - 50) / 40 : 0;
    var reduzCliente=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var passoCliente=reduzCliente?0:Math.sin(entra*Math.PI*3)*Math.sin(entra*Math.PI)*2.4;
    entra=reduzCliente?1:1-Math.pow(1-entra,3);
    var visita = cf.visitaAlvo === c && cf.visitaComunidade && hsVisitaDono() === cf.visitaComunidade.dono ? cf.visitaComunidade : null;
    var gesto = visita ? null : cfClienteReencontro(c, dt, cf.fase) || cfClienteImpaciente(c, dt, cfPaciencia(), cf.fase) || cfClienteGesto(c, dt, cf.fase);
    try{ x.save(); x.translate(-W2 * .2 + entra * W2 * .24 - sai * W2 * .5 + (gesto&&!reduzCliente ? gesto.dx : 0), H2 * .26 + passoCliente + (gesto&&!reduzCliente ? gesto.dy : 0)); perfDesenharIdol(x, W2 * .36, H2 * .74, { c:visita ? visita.avatar : c.c, pose:visita ? 'tchau' : cf.fase === 'reacao' ? (cf.ok ? 'coracao' : '') : gesto ? gesto.pose : c.pose, expr:visita ? 3 : cf.fase === 'reacao' && !cf.ok ? 0 : gesto && gesto.expr != null ? gesto.expr : c.expr, fundo:'' }, false, false, t); x.restore(); }catch(e){}
    if(gesto){ x.save(); x.globalAlpha = gesto.alfa * .86;
      x.font = '23px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#cf5b9d';
      if(gesto.reencontro){
        x.fillText('💌', W2 * .485 - 5, H2 * .52 - gesto.alfa * 7);
        x.font = '16px sans-serif'; x.fillText(gesto.sinal, W2 * .485 + 27, H2 * .52 - 13 - gesto.alfa * 7);
      }else x.fillText(gesto.sinal, W2 * .485, H2 * .52 - gesto.alfa * 7);
      x.restore(); }
  }
  // Apresentação: atendente ATRÁS da madeira, com a metade inferior escondida.
  if(cf && cf.fase === 'inicio'){
    try{ x.save(); x.translate(W2 * .08, H2 * .2 + hsReacaoPulo(cf, t, 14));
      perfDesenharIdol(x, W2 * .3, H2 * .74, perfAvAtual({pose:'tchau',expr:3,fundo:''}), false, false, t); x.restore(); }catch(e){ try{x.restore();}catch(z){} }
  }
  // balcão de madeira
  hsBalcaoArte(x, 0, H2 * .74, W2, H2 * .26);
  // Frente do balcão em painéis de marcenaria; os objetos continuam no tampo.
  x.save();x.fillStyle='#a96c49';x.fillRect(0,H2*.976,W2,H2*.024);
  x.strokeStyle='rgba(104,58,40,.25)';x.lineWidth=Math.max(1,W2/480);
  for(var painel=0;painel<4;painel++){
    var ax=W2*(painel+.5)/4,aw=W2*.21;
    x.strokeRect(ax-aw/2,H2*.843,aw,H2*.112);
  }x.restore();
  cfDecor(x, W2, H2, H2 * .74 / 82 * 1.25, t);
  if(typeof eventoPetDesenhar === 'function'){ var rb = cf ? cfT - cf.rouboT : 999, kk = H2 * .74 / 82 * 1.25;
    eventoPetDesenhar(x, W2, H2 * .74 - 8, t, 1.7, rb < 80 ? W2 * .6 + 14 * kk + (rb > 40 ? (rb - 40) * 6 : 0) : W2 * (.74 + .06 * Math.sin(t / 120)), 'cafe');
    if(rb < 80){ x.save(); x.font = '20px sans-serif'; x.textAlign = 'center'; x.globalAlpha = Math.max(0, 1 - rb / 80); x.fillText('😋', W2 * .6 + 14 * kk + (rb > 40 ? (rb - 40) * 6 : 0), H2 * .74 - 52 - rb * .3); x.restore(); } }
  if(cf && cf.monta) cfCopo(x, W2 * .6, H2 * .8, cf.monta, H2 * .74 / 82 * 1.25);
  // O efeito visual do atendente fica acima do balcão, sem botão de fala.
  if(cf && cf.fase === 'inicio') hsReacaoDesenhar(x, W2, H2, t, cf, W2 * .23, H2 * .3);
  // balão do pedido / reação
  if(c && (cf.fase === 'pedido' || cf.fase === 'reacao')){
    var txt = visita ? (cf.fase === 'pedido' ? cfPedidoIlustrativo(c.pedido) : cf.ok ? '☕ ✅' : '☕ ✦') : cf.fase === 'pedido' ? cfFalaPedido(c.pedido) : cf.fala, nomeTxt = visita ? '✨ ' + visita.nick : c.nome;
    x.save(); x.font = '900 17px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'left';
    var linhas = [], palavras = txt.split(' '), lin = '';
    palavras.forEach(function(pw){ var tst = lin ? lin + ' ' + pw : pw; if(x.measureText(tst).width > W2 * .5 && lin){ linhas.push(lin); lin = pw; } else lin = tst; }); if(lin) linhas.push(lin);
    var bw = W2 * .54, bh = 34 + linhas.length * 22;
    x.fillStyle = '#fff'; x.strokeStyle = cf.fase === 'reacao' ? (cf.ok ? '#3fae62' : '#e0303a') : '#ff6fb5'; x.lineWidth = 4;
    x.beginPath(); if(x.roundRect) x.roundRect(10, 50, bw, bh, 18); else x.rect(10, 50, bw, bh); x.fill(); x.stroke();
    x.fillStyle = '#d63384'; x.font = '900 13px "M PLUS Rounded 1c",sans-serif'; x.fillText(nomeTxt, 24, 70, bw - 28);
    x.fillStyle = '#3c2a8f'; x.font = '900 17px "M PLUS Rounded 1c",sans-serif'; linhas.forEach(function(L, i){ x.fillText(L, 24, 92 + i * 22, bw - 24); }); x.restore();
  }
  if(cf && cf.duplo && typeof cfDuploBaloes === 'function') cfDuploBaloes(x, W2, H2, t);
  if(cf && cf.combo >= 2){ x.save(); x.font = '900 18px "Mochiy Pop One",sans-serif'; x.textAlign = 'right'; x.fillStyle = '#ff6fb5'; x.strokeStyle = '#fff'; x.lineWidth = 5; var ct = 'COMBO x' + cf.combo; x.strokeText(ct, W2 - 12, H2 * .7); x.fillText(ct, W2 - 12, H2 * .7); x.restore(); }
  if(cf && cf.hearts.length){ x.save(); x.font = '26px sans-serif'; x.textAlign = 'center';
    cf.hearts = cf.hearts.filter(function(h){ h.t++; h.y -= h.v; x.globalAlpha = Math.max(0, 1 - h.t / 70); x.fillText(h.e, W2 * h.x + Math.sin(h.t / 6) * 8, H2 * h.y); return h.t < 70; }); x.restore(); }
}
function cfBotoes(tipo, lista, tit, montado){
  var m = montado || cf.monta, trava = (!montado && cf.fase === 'reacao') || (tipo !== 'base' && tipo !== 'doce' && m.base < 0);
  return '<div class="cfgrupo"><b>' + escHtml(tr(tit)) + '</b><div class="cfops">' + lista.map(function(o, i){
    return '<button type="button" class="cfop' + (m[tipo] === i ? ' on' : '') + '" data-cf="' + tipo + ':' + i + '" aria-pressed="' + (m[tipo] === i) + '"' + (trava ? ' disabled' : '') + '><span>' + o[0] + '</span><small>' + escHtml(tr(o[1])) + '</small></button>';
  }).join('') + '</div></div>';
}
var CF_FALA_REENCONTRO = {
  pt:'Você lembrou do meu presente! Hoje vim experimentar sua receita.',
  en:'You remembered my gift! I came to try your recipe today.',
  es:'¡Te acordaste de mi regalo! Hoy vine a probar tu receta.',
  id:'Kamu ingat hadiahku! Hari ini aku datang untuk mencoba resepmu.',
  th:'คุณจำของขวัญของฉันได้! วันนี้ฉันมาลองสูตรของคุณ',
  ja:'プレゼントを覚えてくれてたね！今日はあなたのレシピを味わいに来たよ。'
};
// As três regiões do turno ficam no fluxo, sem sobreposição. Preserva a rolagem dos ingredientes durante atualizações.
function cfRenderCorpo(c,h){
  var anterior=c.querySelector&&c.querySelector('.cf-turno'), lista=anterior&&anterior.querySelector('.cf-montagem'), y=lista?lista.scrollTop:0;
  var topo=anterior&&anterior.getBoundingClientRect?anterior.getBoundingClientRect().top:null;
  var overlay=typeof cfOv!=='undefined'&&cfOv, painel=overlay&&overlay.querySelector&&overlay.querySelector('.cfp');
  var rolo=overlay&&typeof getComputedStyle==='function'&&getComputedStyle(overlay).overflowY==='auto'?overlay:painel;
  c.innerHTML=h;
  var turno=c.querySelector&&c.querySelector('.cf-turno');if(!turno)return;
  var nova=turno.querySelector('.cf-montagem');if(nova)nova.scrollTop=y;
  if(typeof matchMedia!=='function'||!matchMedia('(max-width:680px) and (min-height:480px)').matches)return;
  if(topo!==null&&rolo&&turno.getBoundingClientRect){rolo.scrollTop+=turno.getBoundingClientRect().top-topo;}
  else if(turno.scrollIntoView)turno.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});
}
function cfUI(){
  var c = $('cfCorpo'); if(!c || !cf) return;
  if(cf.fase === 'fim' && cf.pratica){ c.innerHTML = cfPraticaHtml(); return; }
  var rec = cfLer(CF_RECEITAS_KEY, {}), nRec = Object.keys(rec).length, totRec = CF_BASES.length * CF_ENFEITES.length;
  var h = '<div class="hsstatus"><span>⭐ ' + cf.pontos.toLocaleString('pt-BR') + '</span><span>' + '❤️'.repeat(Math.max(0, cf.vidas)) + '🤍'.repeat(Math.max(0, 3 - cf.vidas)) + '</span><span>☕ ' + cf.atendidos + '/12</span><span>🏆 ' + cfLer(CF_RECORDE_KEY, 0).toLocaleString('pt-BR') + '</span></div>';
  h += cfMetaHtml();
  if(cf.fase === 'preparando') h += '<p class="hsdica">⏳ ' + escHtml(tr('Preparando o pedido validado…')) + '</p>';
  if(cf.fase === 'inicio') h += '<p class="hsdica">' + escHtml(tr('Os fãs chegam ao balcão do café do grupo. Monte a bebida na ordem (base, cobertura e enfeite), junte o docinho se pedirem e sirva antes da paciência acabar!')) + '</p>' +
    '<p class="hsdica">📒 ' + escHtml(tr('Cada pedido perfeito guarda uma receita no Caderno do café:')) + ' <b>' + nRec + '/' + totRec + '</b></p>' +
    (typeof eventoAtual === 'function' ? '<p class="hsdica evsemana">' + eventoAtual().emo + ' <b>' + escHtml(tr(eventoAtual().nome)) + '</b>: ' + escHtml(tr('pedidos de {b} valem +50!').replace('{b}', CF_BASES[eventoAtual().base][0] + ' ' + tr(CF_BASES[eventoAtual().base][1]))) + '</p>' : '') +
    cfVisitaOpcoes() + cfAssinaturaOpcoes(rec) +
    '<div class="btns"><button type="button" class="btn" id="cfJogar">☕ ' + escHtml(tr('Abrir o café')) + '</button>' +
    (typeof twLinkBotao === 'function' ? twLinkBotao('cafe') : '') + '</div>';
  else if(cf.fase === 'pedido' || cf.fase === 'reacao'){
    // Pedido também em letra grande (no desenho o balão fica pequeno no celular).
    h += '<div class="cf-turno"><section class="cf-comanda"><p class="cfpedidotxt"><b>' + escHtml(tr('Pedido')) + ':</b> ' +
      escHtml(cfPedidoIlustrativo(cf.cli.pedido).replace(/^☕ /, '')) + '</p>' +
      cfBarraPedido('',cf.fase === 'pedido' ? 1-(cfT-cf.t0)/cfPaciencia() : 0) + '</section><div class="cf-montagem">';
    if(cf.visitaAlvo === cf.cli && cf.visitaComunidade && hsVisitaDono() === cf.visitaComunidade.dono) h += '<p class="hsdica">✨ Visita⭐Surpresa! · <b>' + escHtml(cf.visitaComunidade.nick) + '</b></p>';
    if(cf.cli && cf.cli.hsLembranca && cf.fase === 'pedido') h += cfSaudacaoFa(cf.cli.hsLembranca);
    if(cf.fase === 'reacao'){
      if(cf.cli.hsLembranca){
        var despedida = CF_DESPEDIDA[LANG] || CF_DESPEDIDA.pt;
        var tom = cf.despedidaSaiu ? 3 : !cf.ok ? 2 : cf.despedidaAssinatura ? 0 : 1;
        h += '<p class="hsdica cfreencontro"><b>' + escHtml(cf.cli.nome) + ':</b> ' + escHtml(despedida[tom]) + '</p>';
      }

    }
    if(cf.fase === 'reacao' && cf.detalhePedido) h += '<p class="cfpedidotxt" role="status">' + escHtml(cf.detalhePedido) + '</p>';
    if(cf.aviso) h += '<p class="cfaviso">' + escHtml(cf.aviso) + '</p>';

    if(cf.fase === 'pedido' && cf.assinatura && !cf.assinaturaUsada && cf.cli &&
       cf.cli.pedido.base === cf.assinatura.base && cf.cli.pedido.enf === cf.assinatura.enf &&
       (cf.monta.base !== cf.assinatura.base || cf.monta.enf !== cf.assinatura.enf)){
      h += '<div class="cfassinatura-pedido"><button type="button" class="btn sec" id="cfUsarAssinatura">' +
        '📒 ' + escHtml(tr('Usar assinatura: base + enfeite')) + '</button></div>';
    }
    h += cfBotoes('base', CF_BASES, '1. Base') + cfBotoes('cob', CF_COBERTURAS, '2. Cobertura (se pedir)') + cfBotoes('enf', CF_ENFEITES, '3. Enfeite') + cfBotoes('doce', CF_DOCES, 'Docinho (se pedir)') +
      '</div><div class="cf-rodape"><div class="btns cfacoes"><button type="button" class="btn sec" data-cf="lixo:0"' + (cf.fase !== 'pedido' ? ' disabled' : '') + '>🗑️ ' + escHtml(tr('Recomeçar copo')) + '</button><button type="button" class="btn" id="cfServir"' + (cf.monta.base < 0 || cf.monta.enf < 0 || cf.fase !== 'pedido' ? ' disabled' : '') + '>🛎️ ' + escHtml(tr('Servir')) + '</button></div>' +
      cfRetornoPedido(cf.fase === 'reacao' ? cf.confirmacaoPedido : null) + '</div></div>';
  }
  else if(cf.fase === 'fim'){
    h += '<p class="hsfim">' + (cf.novoRec ? '🏆 ' + escHtml(tr('Novo recorde!')) + ' ' : '') + escHtml(tr('O café fechou!')) + ' <b>' + cf.pontos.toLocaleString('pt-BR') + '</b> ' + escHtml(tr('pts')) + '</p>' +
      '<div class="hsresumo"><span>☕ ' + cf.perfeitos + '/' + cf.atendidos + ' ' + escHtml(tr('perfeitos')) + '</span><span>📒 ' + nRec + '/' + totRec + '</span></div>';
    if(cf.provaEstado==='verificado') h += '<p class="faok">✅ ' + escHtml(tr('Partida verificada pelo servidor, incluindo tempo e combos. Pontuação salva na conta:')) + ' ' + recNum(cf.pontosVerificados) + '</p>';
    else if(cf.provaEstado==='finalizando') h += '<p class="hsdica">⏳ ' + escHtml(tr('Verificando a pontuação completa no servidor…')) + '</p>';
    else if(cf.provaEstado==='confirmado') h += '<p class="faok">✅ ' + escHtml(tr('Pedido confirmado no servidor para a missão do dia.')) + '</p>';
    else if(cf.provaEstado==='pendente') h += '<p class="hsdica">⏳ ' + escHtml(tr('Não foi possível confirmar a missão. Tente outra partida com internet.')) + '</p>';
    else if(cf.provaEstado==='sem_comprovacao') h += '<p class="hsdica">⚠️ ' + escHtml(tr('Não foi possível confirmar a missão. Tente outra partida com internet.')) + '</p>';
    else if(cf.perfeitos>0 && !cf.runId && !cf.servidor) h += '<p class="hsdica">🔒 ' + escHtml(tr('Modo treino: pedido sem validação do servidor.')) + '</p>';
    h += cfMissaoHtml();
    if(cf.conq.length) h += '<p class="faok">🏆 ' + escHtml(tr(contaJ && cf.provaEstado!=='verificado' ? 'Conquista visual local (conta ainda não confirmada):' : 'Insígnia nova na Estante de troféus:')) + ' ' + cf.conq.map(escHtml).join(' · ') + '</p>';
    if(cf.novas.length) h += '<p class="faok">📒 ' + escHtml(tr('Receitas novas no Caderno:')) + ' ' + cf.novas.map(escHtml).join(' · ') + '</p>';
    if(cf.erroPratica) h += '<div class="btns"><button type="button" class="btn alt" data-cf-pratica="abrir">' + escHtml(cfPraticaTexto(0)) + '</button></div>';
    h += cfCaderno(rec) + '<div class="btns"><button type="button" class="btn" id="cfJogar">🔁 ' + escHtml(tr('Jogar de novo')) + '</button></div>';
  }
  cfRenderCorpo(c,h);
}
function cfCaderno(rec){
  rec = rec || {};
  var total = CF_BASES.length * CF_ENFEITES.length, ganhos = 0;
  CF_BASES.forEach(function(b, bi){ CF_ENFEITES.forEach(function(e, ei){ if(rec[bi + '-' + ei]) ganhos++; }); });
  var novas = cf && Array.isArray(cf.novas) ? cf.novas : [];
  var h = '<div class="cfcaderno"><b>📒 ' + escHtml(tr('Caderno do café')) + '</b>' +
    '<span style="float:right;color:#a0673a;font-weight:800">' + ganhos + '/' + total + '</span>' +
    '<div class="hstempo" role="progressbar" aria-label="' + escHtml(tr('Caderno do café')) +
    '" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + ganhos +
    '"><i style="width:' + (total ? Math.round(ganhos / total * 100) : 0) + '%"></i></div><div class="cfrecs">';
  CF_BASES.forEach(function(b, bi){ CF_ENFEITES.forEach(function(e, ei){
    var tem = rec[bi + '-' + ei], nome = tem ? cfNomeReceita({base:bi,enf:ei}) : '';
    var nova = tem && novas.indexOf(nome) >= 0;
    var destaque = nova ? ' style="border-color:#ffd23f;box-shadow:0 0 0 2px rgba(255,210,63,.5),0 2px 0 #e4c28a"' : '';
    h += '<span class="cfrec' + (tem ? '' : ' vazio') + '"' + destaque + ' title="' +
      (tem ? (nova ? '✨ ' : '') + escHtml(nome) : '?') + '">' +
      (tem ? b[0] + e[0] : '❔') + '</span>'; }); });
  return h + '</div></div>';
}
function cfIniciarSeguro(){
  var escolhida = cf && cf.fase === 'inicio' ? cf.assinatura : null;
  var visita = cf && cf.fase === 'inicio' ? cf.faEspecial : null;
  cf={fase:'inicio',pontos:0,vidas:3,atendidos:0,perfeitos:0,combo:0,cli:null,monta:null,t0:cfT,fala:'',novas:[],hearts:[],servidor:null,runId:null,modoServidor:null,verificacaoPendente:false,provaEstado:'',conq:[],assinatura:escolhida,assinaturaUsada:false,faEspecial:visita};
  cf.dono = contaJ; cf.sessao = typeof contaSessaoToken === 'undefined' ? null : contaSessaoToken;
  hsVisitaPreparar(cf);
  cfNovoCliente();
}
function cfClique(e){
  var pratica = e.target.closest && e.target.closest('[data-cf-pratica]');
  if(pratica && cf && cf.fase === 'fim' && (cf.erroPratica || cf.errosCategorias)){
    var acao = pratica.dataset.cfPratica;
    var focoCategoria = cf.pratica && cf.pratica.categoria;
    if(acao==='foco' && !cfFocoAbrir(pratica.dataset.tipo))return;
    if(acao==='proximo' && cf.pratica && cf.pratica.pedidos && cf.pratica.conferiu){
      var exercicio=cf.pratica, p=exercicio.pedidos[exercicio.indice];
      if(p && ['base','cob','enf','doce'].every(function(k){return exercicio.monta[k]===p[k];})){
        exercicio.indice++;
        if(exercicio.indice===exercicio.pedidos.length)cfGravar(cfMetaChave(),exercicio.categoria);
        exercicio.monta={base:-1,cob:-1,enf:-1,doce:-1};exercicio.conferiu=false;
      }
    }
    if(acao === 'abrir' && cf.erroPratica) cf.pratica = {monta:{base:-1,cob:-1,enf:-1,doce:-1},conferiu:false};
    if(acao === 'voltar' && cf.piloto){ cfFechar(); TW_BAIRRO.abrir(); return; }
    if(acao === 'voltar') cf.pratica = null;
    if(acao === 'conferir' && cf.pratica){
      cf.pratica.conferiu = true;
      if(!cf.piloto && !cf.pratica.pedidos){
        var pErro=cf.erroPratica.pedido, mTreino=cf.pratica.monta;
        if(Object.keys(CF_FOCO_TIPOS).every(function(k){return pErro[k]===mTreino[k];})){
          var tipo=cf.erroPratica.categoria||Object.keys(cf.errosCategorias||{}).find(function(k){return Object.hasOwn(CF_FOCO_TIPOS,k)&&pErro[k]>=0;})||
            (pErro.cob>=0?'cob':'base');
          cfGravar(cfMetaChave(),tipo);
        }
      }
      if(cf.piloto && ['base','cob','enf','doce'].every(function(k){ return cf.pratica.monta[k] === cf.erroPratica.pedido[k]; })){
        cf.pilotoEntregue = TW_PILOTO_BAIRRO.concluir('cafe',cf.piloto);
      }
    }
    cfUI();
    var selector = acao==='voltar' && focoCategoria ? '[data-cf-pratica="foco"][data-tipo="'+focoCategoria+'"]' :
      acao==='abrir'||acao==='foco'||acao==='proximo' ? '#cfPraticaTitulo' :
        '[data-cf-pratica="'+acao.replace('voltar','abrir')+'"]';
    if(acao==='conferir' && $('cfCorpo').querySelector('[data-cf-pratica="proximo"]'))selector='[data-cf-pratica="proximo"]';
    var foco = $('cfCorpo').querySelector(selector);
    if(foco) foco.focus();
    return;
  }
  var fa = e.target.closest && e.target.closest('[data-cf-fa]');
  if(fa){ cfSelecionarVisita(fa.dataset.cfFa); return; }
  var assina = e.target.closest && e.target.closest('[data-cf-assinatura]');
  if(assina){ cfSelecionarAssinatura(assina.dataset.cfAssinatura); return; }
  if(e.target.closest && e.target.closest('#cfUsarAssinatura')){ cfUsarAssinatura(); return; }
  var b = e.target.closest && e.target.closest('[data-cf]');
  if(b){ var p = b.dataset.cf.split(':'); cfEscolher(p[0], +p[1]); return; }
  if(e.target.closest && e.target.closest('#cfServir')){ cfServir(false); return; }
  if(e.target.closest && e.target.closest('#cfJogar')){ cfIniciarSeguro(); }
}



// Decoração do café no mesmo desenho chapado: prateleira com canecas, potinho de gorjeta com estrelas e moedas,
// vasinho, lightstick, toalhinha rendada e adesivos no balcão
function cfDecor(x, W2, H2, k, t){
  function E(cx, cy, rx, ry){ x.beginPath(); x.ellipse(cx, cy, rx * k, ry * k, 0, 0, 7); x.fill(); }
  function R(rx, ry, w, h){ x.fillRect(rx, ry, w * k, h * k); }
  function Est(cx, cy, r, cor){ x.fillStyle = cor; x.beginPath(); for(var q = 0; q < 10; q++){ var an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(an) * rr * k, cy + Math.sin(an) * rr * k); } x.closePath(); x.fill(); }
  function Cor(cx, cy, r, cor){ x.fillStyle = cor; E(cx - r * .45 * k, cy - r * .2 * k, r * .55, r * .55); E(cx + r * .45 * k, cy - r * .2 * k, r * .55, r * .55); x.beginPath(); x.moveTo(cx - r * k, cy); x.lineTo(cx + r * k, cy); x.lineTo(cx, cy + r * 1.05 * k); x.closePath(); x.fill(); }
  var topo = H2 * .74;
  x.save();
  // prateleira sob o quadro: canecas TsuLiPa, bolo na boleira e porta-retrato
  var sy = 172, sx = W2 * .7, sw = W2 * .27;
  x.fillStyle = 'rgba(70,32,43,.18)'; x.fillRect(sx + 2, sy + 3, sw, 4);
  var prateleira = x.createLinearGradient(0, sy - 3, 0, sy + 4);
  prateleira.addColorStop(0, '#f1be8d'); prateleira.addColorStop(.5, '#c98b55'); prateleira.addColorStop(1, '#915735');
  x.fillStyle = prateleira; x.fillRect(sx, sy - 3, sw, 7);
  x.fillStyle = 'rgba(255,244,220,.58)'; x.fillRect(sx, sy - 3, sw, 1.5);
  // Canecas de cerâmica: volume, borda, alça e reflexo (sem trocar produtos).
  [['#ffd1ea', 0], ['#c8e3fb', 1], ['#cdeec6', 2]].forEach(function(c){
    var mx = sx + 6 + c[1] * 7 * k, cy = sy - 6 * k;
    x.strokeStyle = cfEscurece(c[0], -55); x.lineWidth = 1.25 * k;
    x.beginPath(); x.moveTo(mx + 4.8 * k, cy + 1.6 * k);
    x.bezierCurveTo(mx + 9 * k, cy, mx + 9 * k, cy + 5.4 * k, mx + 5 * k, cy + 4.9 * k); x.stroke();
    var tinta = x.createLinearGradient(mx, 0, mx + 5 * k, 0);
    tinta.addColorStop(0, cfEscurece(c[0], -19)); tinta.addColorStop(.4, c[0]); tinta.addColorStop(1, cfEscurece(c[0], -42));
    x.fillStyle = tinta; x.beginPath(); if(x.roundRect) x.roundRect(mx, cy, 5.4 * k, 6 * k, [1.1 * k,1.1 * k,1.6 * k,1.6 * k]); else x.rect(mx, cy, 5.4 * k, 6 * k); x.fill();
    x.fillStyle = 'rgba(255,255,255,.68)'; x.fillRect(mx + .7 * k, cy + .6 * k, .65 * k, 3.8 * k);
    x.fillStyle = '#fffaf2'; E(mx + 2.7 * k, cy + .6 * k, 2.55, .55);
    Cor(mx + 2.7 * k, cy + 3.4 * k, .9, '#ff6fb5');
  });
  // Dois suportes de madeira sob a prateleira.
  x.fillStyle = '#ac704a'; x.fillRect(sx + 8 * k, sy + 4, 3 * k, 2.2 * k);
  x.fillRect(sx + sw - 11 * k, sy + 4, 3 * k, 2.2 * k);
  var bx = sx + sw * .66;
  x.fillStyle = 'rgba(69,37,45,.24)'; E(bx, sy - .2 * k, 5.8, .65);
  x.fillStyle = '#e9dcef'; x.fillRect(bx - 1, sy - 2 * k, 2, 2 * k); E(bx, sy - 2 * k, 5, 1);
  var recheio = x.createLinearGradient(0, sy - 7 * k, 0, sy - 2 * k);
  recheio.addColorStop(0, '#ffe5f4'); recheio.addColorStop(.46, '#ff9cc7'); recheio.addColorStop(1, '#d96396');
  x.fillStyle = recheio; x.fillRect(bx - 4 * k, sy - 6.5 * k, 8 * k, 4.4 * k);
  x.fillStyle = '#fffaf2'; x.fillRect(bx - 4.3 * k, sy - 7.1 * k, 8.6 * k, 1.2 * k);
  x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(bx - 3.3 * k, sy - 5.6 * k, .7 * k, 2.5 * k);
  x.fillStyle = '#d6123a'; E(bx, sy - 7.8 * k, .9, .9);
  x.fillStyle = '#fff6fb'; E(bx - .3 * k, sy - 8.15 * k, .28, .24);
  var fx = sx + sw * .9; x.fillStyle = '#fff'; x.fillRect(fx - 4 * k, sy - 9 * k, 8 * k, 9 * k); x.fillStyle = '#c8b6ff'; x.fillRect(fx - 3 * k, sy - 8 * k, 6 * k, 6 * k); Est(fx, sy - 5 * k, 2, '#ffd23f');
  // Renda do balcão: barra contínua com franjas suaves, não bolinhas soltas.
  x.fillStyle = 'rgba(99,48,68,.16)'; x.fillRect(0, topo + 13, W2, 2);
  var renda = x.createLinearGradient(0, topo + 3, 0, topo + 15);
  renda.addColorStop(0, '#fff9fc'); renda.addColorStop(.6, '#ffe3f1'); renda.addColorStop(1, '#f3b8d1');
  x.fillStyle = renda; x.fillRect(0, topo + 4, W2, 7);
  for(var i = 0; i < 26; i++){
    x.fillStyle = i % 2 ? '#ffcfdf' : '#fff3f9'; E(i * W2 / 25, topo + 11, 2.6, 1.6);
    x.fillStyle = 'rgba(255,255,255,.6)'; E(i * W2 / 25 - 1.2 * k, topo + 9.8, .48, .3);
  }
  Cor(W2 * .1, topo + 34, 3, 'rgba(255,111,181,.75)'); Est(W2 * .3, topo + 40, 3.2, 'rgba(255,210,63,.85)'); Cor(W2 * .5, topo + 46, 2.4, 'rgba(200,182,255,.9)');
  Est(W2 * .72, topo + 44, 2.6, 'rgba(255,255,255,.75)'); Cor(W2 * .92, topo + 38, 3, 'rgba(255,111,181,.75)');
  // Chuva delicada de estrelas na madeira; pontos fixos com brilho alternado,
  // sem elementos aleatórios por quadro nem alterações no pet ou nos pedidos.
  x.save();
  var semPiscar = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tons = ['#fffaf2','#ffe47c','#ffd1ea','#d9c8ff','#baf2ff'];
  for(var sp = 0; sp < 22; sp++){
    var sx2 = W2 * (.045 + ((sp * 41 + 7) % 90) / 100);
    var sy2 = topo + 24 + ((sp * 23 + 7) % 56);
    var r2 = sp % 5 === 0 ? 4.3 : 2.3 + (sp % 3) * .55;
    var pulso = semPiscar ? .76 : .36 + .64 * (.5 + .5 * Math.sin(t / 12 + sp * 1.47));
    x.globalAlpha = pulso; x.fillStyle = tons[sp % tons.length];
    x.beginPath(); x.moveTo(sx2, sy2 - r2 * 1.8);
    x.lineTo(sx2 + r2 * .34, sy2 - r2 * .35);
    x.lineTo(sx2 + r2 * 1.35, sy2);
    x.lineTo(sx2 + r2 * .34, sy2 + r2 * .35);
    x.lineTo(sx2, sy2 + r2 * 1.8);
    x.lineTo(sx2 - r2 * .34, sy2 + r2 * .35);
    x.lineTo(sx2 - r2 * 1.35, sy2);
    x.lineTo(sx2 - r2 * .34, sy2 - r2 * .35); x.closePath(); x.fill();
    if(sp % 3 === 0){
      x.globalAlpha = pulso * .72;
      x.beginPath(); x.arc(sx2 + 8, sy2 - 8, 1.15, 0, Math.PI * 2); x.fill();
    }
  }
  x.restore();
  // potinho de gorjetas: vidro com estrelas e moedas (cintilam)
  var px = W2 * .84, pb = topo + 2;
  x.fillStyle = 'rgba(30,10,60,.18)'; E(px, pb, 6, 1.2);
  x.fillStyle = 'rgba(235,245,255,.7)'; x.fillRect(px - 5 * k, pb - 11 * k, 10 * k, 11 * k);
  x.fillStyle = '#ffc21a'; [[-2.5, -1.5], [1.5, -1.3], [-.5, -3.2], [3, -3.6], [-3, -4.4]].forEach(function(p){ E(px + p[0] * k, pb + p[1] * k, 1.5, 1); });
  x.fillStyle = '#ffe680'; E(px - .5 * k, pb - 3.4 * k, .7, .4);
  Est(px - 1.5 * k, pb - 7 * k, 2, '#ffd23f'); Est(px + 2.3 * k, pb - 6 * k, 1.6, '#ff9ccf'); Est(px + .5 * k, pb - 9.2 * k, 1.4, '#c8b6ff');
  x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(px - 4 * k, pb - 10 * k, 1 * k, 8 * k);
  x.fillStyle = '#ff6fb5'; x.fillRect(px - 6 * k, pb - 12.4 * k, 12 * k, 1.6 * k);   // tampinha
  x.fillStyle = '#fff'; x.fillRect(px - 3.6 * k, pb - 16.6 * k, 7.2 * k, 3.6 * k); x.fillStyle = '#ff6fb5'; Cor(px, pb - 15.6 * k, 1.1, '#ff6fb5');   // plaquinha
  var brilho = (Math.sin(t / 14) + 1) / 2; x.globalAlpha = brilho; Est(px + 4.5 * k, pb - 12 * k, 1.2, '#ffffff'); x.globalAlpha = 1;
  // vasinho com flor
  var vx = W2 * .955; x.fillStyle = '#5fb04a'; x.fillRect(vx - .5 * k, pb - 12 * k, 1 * k, 7 * k); E(vx - 2 * k, pb - 9 * k, 2, 1); E(vx + 2 * k, pb - 8 * k, 2, 1);
  // 30/11/2026: o vasinho usa a flor escolhida no Bloom⭐Garden! (enfeite, não gasta a flor); sem escolha, a florzinha de sempre.
  var enf = window.TW_BLOOM_ENFEITE ? window.TW_BLOOM_ENFEITE.atual() : '';
  if(enf){ try{ window.TW_BLOOM_ENFEITE.desenhar(x, enf, vx, pb - 12.4 * k, 3.3 * k); }catch(e){ enf = ''; } }
  if(!enf){ x.fillStyle = '#ffb3d9'; [[0, -14], [-1.8, -12.6], [1.8, -12.6], [-1.1, -10.8], [1.1, -10.8]].forEach(function(p){ E(vx + p[0] * k, pb + p[1] * k, 1.4, 1.4); }); x.fillStyle = '#ffd23f'; E(vx, pb - 12.4 * k, .9, .9); }
  var vaso = x.createLinearGradient(vx - 3 * k, 0, vx + 3 * k, 0);
  vaso.addColorStop(0, '#a96b43'); vaso.addColorStop(.45, '#e9ae7d'); vaso.addColorStop(1, '#ba7c4e');
  x.fillStyle = vaso; x.fillRect(vx - 3 * k, pb - 5 * k, 6 * k, 5 * k);
  x.fillStyle = '#f0bf91'; x.fillRect(vx - 3.6 * k, pb - 5.6 * k, 7.2 * k, 1.4 * k);
  x.fillStyle = 'rgba(255,250,220,.5)'; x.fillRect(vx - 2.2 * k, pb - 4.2 * k, .7 * k, 3.2 * k);
  // Lightstick do fã-clube (não microfone): cabo com empunhadura e estrela dentro de cúpula.
  var lx = W2 * .43;
  x.fillStyle = 'rgba(52,28,75,.18)'; E(lx, pb - .1 * k, 3, .7);
  x.fillStyle = '#433459'; x.fillRect(lx - .8 * k, pb - 8 * k, 1.6 * k, 8 * k);
  x.fillStyle = '#a78cc2'; x.fillRect(lx - .52 * k, pb - 7.4 * k, .37 * k, 5.6 * k);
  x.fillStyle = '#ffe5f3'; x.fillRect(lx - 1.1 * k, pb - 8.3 * k, 2.2 * k, .9 * k);
  var halo = x.createRadialGradient(lx, pb - 10.6 * k, 0, lx, pb - 10.6 * k, 5 * k);
  halo.addColorStop(0, 'rgba(255,255,255,' + (.32 + .18 * brilho) + ')');
  halo.addColorStop(.65, 'rgba(255,111,181,' + (.1 + .1 * brilho) + ')');
  halo.addColorStop(1, 'rgba(255,111,181,0)');
  x.fillStyle = halo; E(lx, pb - 10.6 * k, 5, 5);
  x.fillStyle = '#ff8cc9'; E(lx, pb - 10.6 * k, 2.8, 3.1);
  x.fillStyle = 'rgba(255,255,255,.55)'; E(lx - .9 * k, pb - 11.8 * k, .55, 1.1);
  Est(lx, pb - 10.6 * k, 1.3, '#ffffff');
  x.restore();
}

/* Toque opcional somente no Idol da apresentação, nunca substitui os clientes sorteados. */
function cfCenaClique(ev){
  if(!cf || cfOv.hidden) return;
  var cv = $('cfCv'), b = cv.getBoundingClientRect();
  if(!b.width || !b.height) return;
  var px = (ev.clientX - b.left) * cv.width / b.width, py = (ev.clientY - b.top) * cv.height / b.height;
  if(typeof eventoPetToque === 'function' && eventoPetToque('cafe', px, py, cfT)){
    cfDesenhar(); // carinho e voz do pet, sem interferir no pedido ou na pontuação
    return;
  }
  if(cf.fase === 'inicio' && px >= cv.width * .08 && px <= cv.width * .38 &&
     py >= cv.height * .2 && py <= cv.height * .77){
    hsReacaoAtivar(cf, cfT);
    cfDesenhar(); // resposta imediata ao toque, mesmo entre quadros reduzidos no celular
  }
}
