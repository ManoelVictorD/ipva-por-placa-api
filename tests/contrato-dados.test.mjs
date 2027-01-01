// Contrato de dados do ipva-por-placa-api (A132): expectativa
// executavel de qualidade de dado sobre data/fonte.json e sobre as
// regras de src/core.js. Se a fonte mudar de forma, volume ou
// dominio, este teste falha alto no CI em vez de a tela mostrar
// vencimento errado em silencio.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REGRAS } from "../src/core.js";

const fonte = JSON.parse(readFileSync(new URL("../data/fonte.json", import.meta.url), "utf8"));

test("contrato de dados: forma exata de data/fonte.json", () => {
  assert.deepEqual(Object.keys(fonte).sort(), [
    "atualizado_em",
    "dor",
    "linha_panel",
    "projeto",
    "recorte",
    "tipo",
    "valido_ate",
  ]);
  assert.equal(fonte.projeto, "ipva-por-placa-api");
  assert.equal(fonte.tipo, "APIs");
  assert.equal(typeof fonte.linha_panel, "number");
  assert.ok(fonte.dor.length > 80, "dor declarada com contexto");
  assert.ok(fonte.recorte.length > 40, "recorte declarado");
});

test("contrato de dados: dominio e vigencia coerentes", () => {
  assert.match(fonte.atualizado_em, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(fonte.valido_ate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(fonte.valido_ate > fonte.atualizado_em, "validade depois da atualizacao");
  for (const uf of ["SP", "PR", "GO"]) {
    assert.ok(fonte.dor.includes(uf), `dor cita ${uf}`);
    assert.ok(REGRAS[uf], `regra existe para ${uf}`);
  }
  for (const desconto of ["3%", "6%", "8%"]) {
    assert.ok(fonte.dor.includes(desconto), `dor cita desconto ${desconto}`);
  }
  assert.deepEqual(
    Object.values(REGRAS).map((r) => r.desconto).sort((a, b) => a - b),
    [3, 6, 8],
  );
});

test("contrato de dados: nenhuma regra fora de janeiro de 2027", () => {
  for (const [uf, regra] of Object.entries(REGRAS)) {
    assert.ok(regra.início >= "2027-01-01" && regra.fim <= "2027-01-31", uf);
    assert.ok(regra.desconto > 0 && regra.desconto < 100, uf);
    assert.equal(typeof regra.porFinal, "boolean", uf);
  }
});
