// Núcleo do IPVA por placa: calendário e desconto do IPVA 2027
// por estado e final de placa, no recorte da análise de mercado
// de 27/12/2026. Fora do recorte, o retorno é null honesto,
// nunca zero inventado. Sem rede, sem conta, sem coleta.

/**
 * @typedef {Object} RegraIpva
 * @property {string} início Primeiro vencimento da cota única (AAAA-MM-DD).
 * @property {string} fim Último vencimento da cota única (AAAA-MM-DD).
 * @property {number} desconto Desconto à vista, em percentual.
 * @property {boolean} porFinal Se o dia varia com o final da placa.
 * @property {string} fonte Origem declarada da regra, com data.
 */

/** @type {Record<string, RegraIpva>} */
export const REGRAS = {
  SP: {
    início: "2027-01-11",
    fim: "2027-01-22",
    desconto: 3,
    porFinal: true,
    fonte: "Calendario SP no recorte da análise de mercado de 27/12/2026",
  },
  PR: {
    início: "2027-01-12",
    fim: "2027-01-18",
    desconto: 6,
    porFinal: true,
    fonte: "Calendario PR no recorte da análise de mercado de 27/12/2026",
  },
  GO: {
    início: "2027-01-15",
    fim: "2027-01-15",
    desconto: 8,
    porFinal: false,
    fonte: "Calendario GO no recorte da análise de mercado de 27/12/2026",
  },
};

const DIA_MS = 86400000;

/**
 * Dia de vencimento da cota única para um final de placa.
 * Meio-dia UTC evita virada de dia por fuso do aparelho.
 * @param {RegraIpva} regra
 * @param {number} final Final da placa, de 0 a 9.
 * @returns {string} Data no formato AAAA-MM-DD.
 */
export function diaPorFinal(regra, final) {
  if (!regra.porFinal) return regra.início;
  const ini = new Date(regra.início + "T12:00:00Z");
  const fim = new Date(regra.fim + "T12:00:00Z");
  const dias = Math.round((fim.getTime() - ini.getTime()) / DIA_MS);
  const desloc = Math.min(dias, Math.max(0, final - 1));
  const d = new Date(ini.getTime() + desloc * DIA_MS);
  return d.toISOString().slice(0, 10);
}

/**
 * Analisa uma consulta de IPVA.
 * @param {{uf?: unknown, final?: unknown, valor?: unknown}} v
 * @returns {{título: string, nível: string, resumo: string,
 *   itens: {rótulo: string, valor: string}[], ações: string[],
 *   série: number[], serieRotulo: string}}
 */
export function analisar(v) {
  const uf = String(v.uf || "").toUpperCase().slice(0, 2);
  const final = Math.min(9, Math.max(0, Number(v.final) || 0));
  const valor = Math.max(0, Number(v.valor) || 0);
  const regra = REGRAS[uf];
  if (!regra) {
    return {
      título: "Regra não publicada no recorte",
      nível: "atenção",
      resumo:
        "Para " + (uf || "UF vazia") +
        " este recorte não publica calendário nem desconto. " +
        "O retorno é null honesto, nunca zero inventado. " +
        "Consulte a Secretaria da Fazenda do estado.",
      itens: [
        { rótulo: "UF", valor: uf || "não informada" },
        { rótulo: "Vencimento", valor: "null (não publicado no recorte)" },
        { rótulo: "Desconto à vista", valor: "null (não publicado no recorte)" },
      ],
      ações: [
        "Confira o calendário oficial do seu estado antes de pagar.",
        "Não pague boleto de terceiro sem conferir no site oficial.",
      ],
      série: [3, 6, 8],
      serieRotulo: "Desconto à vista no recorte: SP, PR, GO (%)",
    };
  }
  const venc = diaPorFinal(regra, final);
  const vencBr = venc.split("-").reverse().join("/");
  const economia = (valor * regra.desconto) / 100;
  return {
    título: "IPVA " + uf + " final " + final,
    nível: "ok",
    resumo:
      "Vencimento da cota única com desconto em " + vencBr +
      ", desconto de " + regra.desconto + "%. Fonte: " + regra.fonte + ".",
    itens: [
      { rótulo: "Vencimento cota única", valor: vencBr },
      { rótulo: "Desconto", valor: regra.desconto + "%" },
      { rótulo: "Valor informado", valor: "R$ " + valor.toFixed(2) },
      { rótulo: "Economia do desconto", valor: "R$ " + economia.toFixed(2) },
      { rótulo: "Valor com desconto", valor: "R$ " + (valor - economia).toFixed(2) },
    ],
    ações: [
      "Agende o pagamento para antes de " + vencBr + ".",
      "Guarde o comprovante e confira a baixa no Detran do estado.",
    ],
    série: [3, 6, 8],
    serieRotulo: "Desconto à vista no recorte: SP, PR, GO (%)",
  };
}

export const CONFIG = {
  campos: [
    {
      id: "uf",
      rótulo: "Estado (UF)",
      tipo: "select",
      opções: [
        ["SP", "São Paulo (SP)"],
        ["PR", "Paraná (PR)"],
        ["GO", "Goiás (GO)"],
        ["MG", "Minas Gerais (MG), fora do recorte"],
        ["RJ", "Rio de Janeiro (RJ), fora do recorte"],
      ],
    },
    { id: "final", rótulo: "Final da placa (0 a 9)", tipo: "number", padrão: 1 },
    { id: "valor", rótulo: "Valor do IPVA em reais", tipo: "number", padrão: 2400 },
  ],
};
