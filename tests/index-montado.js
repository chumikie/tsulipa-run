// O script principal saiu de dentro do index.html para index-principal.js (auditoria 29/11/2026: o navegador
// guarda o código já compilado de um .js, mas compila de novo, a cada visita, o que vem embutido no HTML).
// Para os testes de texto, este módulo devolve o index.html como era antes: o <script src> do arquivo
// trocado pelo conteúdo dele, byte a byte. Assim nenhum teste precisou ser afrouxado.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const TAG = /<script src="\.\/index-principal\.js\?v=\d+"><\/script>/;
module.exports = function indexMontado(root){
  root = root || path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const tag = html.match(TAG);
  if(!tag) throw new Error("index.html sem <script src=\"./index-principal.js?v=…\">");
  const js = fs.readFileSync(path.join(root, "index-principal.js"), "utf8");
  return html.replace(TAG, () => "<script>" + js + "</script>");
};
module.exports.TAG = TAG;
