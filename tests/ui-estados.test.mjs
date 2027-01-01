// Estados da interface da ficha do IPVA (A95): carregando, vazio
// e erro existem de verdade na tela, com proxima acao e recuperacao,
// e nao so no documento. O gate de navegador confere o comportamento;
// aqui a estrutura fica travada contra remocao silenciosa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

test("estado vazio inicial convida a primeira consulta", () => {
  assert.match(html, /id="resultado"/);
  assert.match(html, /Nenhum resultado ainda/);
  assert.match(html, /aria-live="polite"/);
});

test("estado carregando e anunciado sem trocar o layout", () => {
  assert.match(app, /Carregando/);
  assert.match(html, /id="estado" role="status"/);
  assert.match(app, /aria-busy/);
});

test("estado erro tem recuperacao e role alert", () => {
  assert.match(html, /id="erro"[^>]*role="alert"/);
  assert.match(app, /Erro ao analisar/);
  assert.match(app, /tente de novo/);
});

test("foco visivel, cores forcadas e movimento reduzido no CSS", () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /CanvasText/);
  assert.match(css, /Highlight/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!css.includes("@média"), "media query com acento nao funciona");
});
