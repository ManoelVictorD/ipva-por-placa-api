import { test } from "node:test";
import assert from "node:assert/strict";
import { REGRAS, CONFIG, analisar, diaPorFinal } from "../src/core.js";

test("tres estados no recorte, com desconto e janela de janeiro de 2027", () => {
  assert.deepEqual(Object.keys(REGRAS).sort(), ["GO", "PR", "SP"]);
  assert.equal(REGRAS.SP.desconto, 3);
  assert.equal(REGRAS.PR.desconto, 6);
  assert.equal(REGRAS.GO.desconto, 8);
  for (const regra of Object.values(REGRAS)) {
    assert.match(regra.início, /^2027-01-\d{2}$/);
    assert.match(regra.fim, /^2027-01-\d{2}$/);
    assert.ok(regra.fim >= regra.início);
    assert.match(regra.fonte, /27\/12\/2026/);
  }
});

test("dia por final respeita a janela de cada estado", () => {
  assert.equal(diaPorFinal(REGRAS.SP, 1), "2027-01-11");
  assert.equal(diaPorFinal(REGRAS.SP, 2), "2027-01-12");
  assert.equal(diaPorFinal(REGRAS.SP, 9), "2027-01-19");
  assert.equal(diaPorFinal(REGRAS.SP, 0), "2027-01-11");
  assert.equal(diaPorFinal(REGRAS.PR, 1), "2027-01-12");
  assert.equal(diaPorFinal(REGRAS.PR, 7), "2027-01-18");
  assert.equal(diaPorFinal(REGRAS.PR, 9), "2027-01-18");
  assert.equal(diaPorFinal(REGRAS.GO, 0), "2027-01-15");
  assert.equal(diaPorFinal(REGRAS.GO, 7), "2027-01-15");
});

test("analise completa de SP com economia e valor com desconto", () => {
  const r = analisar({ uf: "SP", final: 1, valor: 2400 });
  assert.equal(r.título, "IPVA SP final 1");
  assert.equal(r.nível, "ok");
  assert.match(r.resumo, /11\/01\/2027/);
  assert.match(r.resumo, /3%/);
  assert.equal(r.itens[0].valor, "11/01/2027");
  assert.equal(r.itens[1].valor, "3%");
  assert.equal(r.itens[2].valor, "R$ 2400.00");
  assert.equal(r.itens[3].valor, "R$ 72.00");
  assert.equal(r.itens[4].valor, "R$ 2328.00");
  assert.deepEqual(r.série, [3, 6, 8]);
  assert.ok(r.ações.length >= 2);
});

test("desconto de GO e PR sobre o valor informado", () => {
  const go = analisar({ uf: "GO", final: 3, valor: 1000 });
  assert.equal(go.itens[0].valor, "15/01/2027");
  assert.equal(go.itens[3].valor, "R$ 80.00");
  assert.equal(go.itens[4].valor, "R$ 920.00");
  const pr = analisar({ uf: "PR", final: 9, valor: 500 });
  assert.equal(pr.itens[0].valor, "18/01/2027");
  assert.equal(pr.itens[3].valor, "R$ 30.00");
});

test("fora do recorte devolve null honesto, nunca zero inventado", () => {
  const r = analisar({ uf: "MG", final: 1, valor: 1000 });
  assert.match(r.resumo, /null/);
  assert.equal(r.nível, "atenção");
  assert.match(r.itens[1].valor, /null/);
  assert.match(r.itens[2].valor, /null/);
  assert.ok(!r.itens.some((i) => i.valor === "0" || i.valor === "R$ 0.00"));
});

test("entrada hostil ou extrema nao quebra nem inventa regra", () => {
  for (const entrada of [
    {},
    { uf: "", final: 99, valor: -5 },
    { uf: null, final: "x", valor: "y" },
    { uf: "sp", final: 1, valor: 100 },
    { uf: "SPX", final: -3, valor: 0 },
    { uf: "ZZ", final: 5, valor: 10 },
  ]) {
    const r = analisar(entrada);
    assert.ok(r.título);
    assert.ok(Array.isArray(r.itens) && r.itens.length >= 3);
    assert.ok(Array.isArray(r.ações) && r.ações.length >= 1);
  }
  assert.equal(analisar({ uf: "sp", final: 1, valor: 100 }).título, "IPVA SP final 1");
  assert.equal(analisar({ uf: "SP", final: 99, valor: 100 }).título, "IPVA SP final 9");
  assert.equal(analisar({ uf: "SP", final: -3, valor: -1 }).itens[2].valor, "R$ 0.00");
});

test("configuracao da tela declara UF, final e valor", () => {
  assert.deepEqual(CONFIG.campos.map((c) => c.id), ["uf", "final", "valor"]);
  const uf = CONFIG.campos[0];
  assert.deepEqual(uf.opções.map((o) => o[0]), ["SP", "PR", "GO", "MG", "RJ"]);
});
