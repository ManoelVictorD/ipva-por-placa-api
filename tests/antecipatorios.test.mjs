// Testes antecipatorios do nucleo do IPVA (A109): tecnicas que
// pegam defeito antes do exemplo concreto, sobre a superficie real
// de vencimento por final de placa e desconto por estado.
// Tecnicas: metamorfico, diferencial, golden, combinatorial,
// pairwise, timezone e proveniencia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { REGRAS, analisar, diaPorFinal } from "../src/core.js";

function economia(r) {
  return Number(r.itens[3].valor.replace("R$ ", ""));
}

test("metamorfico: dobrar o valor dobra a economia do desconto", () => {
  for (const uf of ["SP", "PR", "GO"]) {
    const simples = economia(analisar({ uf, final: 4, valor: 1000 }));
    const dobrado = economia(analisar({ uf, final: 4, valor: 2000 }));
    assert.equal(dobrado, simples * 2, uf);
  }
});

test("metamorfico: final maior nunca vence antes dentro da janela", () => {
  for (const regra of Object.values(REGRAS)) {
    let anterior = "";
    for (let final = 0; final <= 9; final += 1) {
      const dia = diaPorFinal(regra, final);
      assert.ok(dia >= anterior, `${dia} antes de ${anterior}`);
      assert.ok(dia >= regra.início && dia <= regra.fim);
      anterior = dia;
    }
  }
});

test("diferencial: diaPorFinal confere com calendario bruto dia a dia", () => {
  for (const regra of Object.values(REGRAS)) {
    const dias = [];
    for (
      let d = new Date(`${regra.início}T12:00:00Z`);
      d <= new Date(`${regra.fim}T12:00:00Z`);
      d = new Date(d.getTime() + 86400000)
    ) {
      dias.push(d.toISOString().slice(0, 10));
    }
    for (let final = 0; final <= 9; final += 1) {
      const esperado = regra.porFinal
        ? dias[Math.min(dias.length - 1, Math.max(0, final - 1))]
        : regra.início;
      assert.equal(diaPorFinal(regra, final), esperado);
    }
  }
});

test("golden: analise de referencia SP final 1 nao muda sem revisao", () => {
  const r = analisar({ uf: "SP", final: 1, valor: 2400 });
  assert.deepEqual(
    {
      titulo: r.título,
      nivel: r.nível,
      itens: r.itens.map((i) => [i.rótulo, i.valor]),
      serie: r.série,
    },
    {
      titulo: "IPVA SP final 1",
      nivel: "ok",
      itens: [
        ["Vencimento cota única", "11/01/2027"],
        ["Desconto", "3%"],
        ["Valor informado", "R$ 2400.00"],
        ["Economia do desconto", "R$ 72.00"],
        ["Valor com desconto", "R$ 2328.00"],
      ],
      serie: [3, 6, 8],
    },
  );
});

test("combinatorial pairwise: UF x final x valor mantem invariantes", () => {
  const ufs = ["SP", "PR", "GO", "MG", "RJ", ""];
  const finais = [0, 1, 5, 9, 99];
  const valores = [0, 1, 999.99, 100000];
  let casos = 0;
  for (const uf of ufs) {
    for (const final of finais) {
      for (const valor of valores) {
        const r = analisar({ uf, final, valor });
        casos += 1;
        assert.ok(r.título.length > 0);
        assert.ok(["ok", "atenção"].includes(r.nível));
        if (REGRAS[uf]) {
          assert.equal(r.nível, "ok");
          assert.ok(economia(r) >= 0 && economia(r) <= valor);
        } else {
          assert.equal(r.nível, "atenção");
          assert.match(r.resumo, /null/);
        }
      }
    }
  }
  assert.equal(casos, ufs.length * finais.length * valores.length);
});

test("timezone: vencimento nao muda com o fuso do aparelho", () => {
  const original = process.env.TZ;
  try {
    for (const tz of ["America/Sao_Paulo", "UTC", "Pacific/Kiritimati", "America/New_York"]) {
      process.env.TZ = tz;
      assert.equal(diaPorFinal(REGRAS.SP, 1), "2027-01-11", tz);
      assert.equal(diaPorFinal(REGRAS.PR, 9), "2027-01-18", tz);
      assert.equal(diaPorFinal(REGRAS.GO, 5), "2027-01-15", tz);
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

test("proveniencia: resumo cita a fonte e fora do recorte cita null", () => {
  for (const uf of ["SP", "PR", "GO"]) {
    assert.match(analisar({ uf, final: 2, valor: 100 }).resumo, /Fonte:/);
    assert.match(analisar({ uf, final: 2, valor: 100 }).resumo, /27\/12\/2026/);
  }
  assert.match(analisar({ uf: "BA", final: 2, valor: 100 }).resumo, /Secretaria da Fazenda/);
});
