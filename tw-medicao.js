/* Medição da abertura do site (auditoria 29/11/2026).
   Em 1 de cada 5 visitas ao site no ar, manda ao servidor quanto tempo a página levou para mostrar a primeira imagem
   (FCP) e para ficar pronta (DOMContentLoaded), se é celular, o idioma, a versão do script principal e quantos erros
   apareceram até ali. Nada de conta, nick, e-mail ou id de aparelho, e nada é guardado no aparelho.
   Usa public.medir_abertura (migração 20261129120000). Enquanto a migração não for aplicada, a chamada falha em
   silêncio. Só o admin lê, e só o resumo (admin_medicoes_abertura). Explicado em privacidade.html. */
(function(w, d){
  'use strict';
  if(!w || !d || w.TW_MEDICAO) return;
  var erros = 0;
  w.addEventListener('error', function(){ erros++; });
  w.addEventListener('unhandledrejection', function(){ erros++; });
  function noAr(){ return /^https:$/.test(location.protocol) && /(^|\.)tsulipa-world\.vercel\.app$/.test(location.hostname); }
  function idioma(){ var l = String(w.LANG || 'pt').slice(0, 2).toLowerCase(); return /^(pt|en|es|id|ja|th)$/.test(l) ? l : 'pt'; }
  function versao(){ var s = d.querySelector('script[src*="index-principal.js?v="]'); var m = s && s.getAttribute('src').match(/\?v=(\d+)/); return m ? m[1] : '?'; }
  function dados(){
    var p = w.performance; if(!p || !p.getEntriesByType) return null;
    var nav = p.getEntriesByType('navigation')[0], fcp = (p.getEntriesByName('first-contentful-paint') || [])[0];
    if(!nav || !fcp || !(nav.domContentLoadedEventEnd > 0)) return null;
    return { primeira_tela: Math.round(fcp.startTime), pronto: Math.round(nav.domContentLoadedEventEnd),
      celular: !!(w.matchMedia && w.matchMedia('(pointer:coarse)').matches), idioma: idioma(), versao: versao(), erros: Math.min(50, erros) };
  }
  function enviar(){
    try{
      var x = dados(), sb = w._supabase;
      if(!x || !sb || typeof sb.rpc !== 'function') return;
      var r = sb.rpc('medir_abertura', { p: x });
      if(r && typeof r.then === 'function') r.then(function(){}, function(){});
    }catch(e){}
  }
  w.TW_MEDICAO = { dados: dados, sorteada: false };
  if(!noAr() || Math.random() >= 0.2) return;
  w.TW_MEDICAO.sorteada = true;
  function depois(){ w.setTimeout(enviar, 4000); }
  if(d.readyState === 'complete') depois(); else w.addEventListener('load', depois, { once: true });
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
