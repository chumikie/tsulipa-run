'use strict';
// Acabamento visual de 30/11/2026: espaçamento, tema escuro e contraste (achados da auditoria de telas a 320/390/1440 px).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ler=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const hub=ler('hub-polish.css'),cel=ler('tw-celular.css'),shop=ler('shop.css'),perfil=ler('perfil.css'),janelas=ler('tw-windows.css'),corrida=ler('centerrun.js');
assert(hub.includes(':where(a:not([class])){color:#7b3ff0'),'nenhum link no azul padrão do navegador');
assert(/@media \(min-width:700px\)\{\.twc \.twc-cald\{aspect-ratio:auto;height:64px\}\}/.test(cel),'calendário sem quadrados gigantes no computador');
assert(hub.includes('.studiop .stcategorias{display:flex;flex-wrap:wrap}'),'abas do Studio sem célula vazia');
assert(perfil.includes('#perfCorpo .perftabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}'),'abas do Perfil sem coluna fantasma');
assert(shop.includes('.shopp p.shopsaldo,p.shopsaldo{display:block;width:max-content;margin:2px auto 10px'),'saldo da loja centralizado (vence o .panel p)');
assert(janelas.includes('color:#d6458f;-webkit-text-fill-color:#d6458f'),'subtítulo japonês com contraste no tema claro');
assert(!/html:not\(\[data-theme="light"\]\) \.bloomcard \.btn\.alt[^{]*\{background:#eef3ff/.test(hub),'botão do canteiro não fica branco no tema escuro');
assert(!corrida.includes("g.fillRect(0, 95, 140, 25);"),'a prévia da corrida não tem mais a faixa cinza');
console.log('acabamento 30/11 ok');
