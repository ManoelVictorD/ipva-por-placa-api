// console-check.mjs (A39): console do navegador totalmente
// silencioso na demonstracao do IPVA por placa, no carregamento e
// na interacao real: consultar SP final 1, consultar MG fora do
// recorte (null honesto) e apagar o historico local. Qualquer
// mensagem de console, pageerror ou requisicao falhada reprova.
// Uso: node scripts/console-check.mjs [--url http://127.0.0.1:4173/]
import { abrirNavegador, urlDosArgumentos } from "./navegador.mjs";

const url = urlDosArgumentos();
const mensagens = [];
const ignoradas = [];
// Ruido do ambiente de renderizacao por software, nao do site.
const RUIDO_AMBIENTE = [/SwiftShader/i, /GL Driver/i, /GPU process/i];

const browser = await abrirNavegador();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => {
    const texto = `${msg.type()}: ${msg.text()}`;
    if (RUIDO_AMBIENTE.some((re) => re.test(texto))) ignoradas.push(texto);
    else mensagens.push(texto);
  });
  page.on("pageerror", (err) => mensagens.push(`pageerror: ${err.message}`));
  page.on("requestfailed", (req) =>
    mensagens.push(`requestfailed: ${req.url()} ${req.failure()?.errorText ?? ""}`));

  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  const titulo = (await page.textContent("h1")) ?? "";
  if (!titulo.includes("IPVA por placa")) throw new Error(`h1 nao renderizou: ${titulo}`);

  // Consulta dentro do recorte: SP, final 1, R$ 2400.
  await page.locator("#f-uf").selectOption("SP");
  await page.locator("#f-final").fill("1");
  await page.locator("#f-valor").fill("2400");
  await page.locator("#form button[type=submit]").click();
  await page.waitForTimeout(400);
  const resultadoSp = (await page.textContent("#resultado")) ?? "";
  if (!resultadoSp.includes("11/01/2027")) throw new Error("vencimento SP final 1 nao apareceu");
  if (!resultadoSp.includes("3%")) throw new Error("desconto SP de 3% nao apareceu");

  // Consulta fora do recorte: MG devolve null honesto, nunca zero.
  await page.locator("#f-uf").selectOption("MG");
  await page.locator("#form button[type=submit]").click();
  await page.waitForTimeout(400);
  const resultadoMg = (await page.textContent("#resultado")) ?? "";
  if (!resultadoMg.includes("null")) throw new Error("null honesto de MG nao apareceu");

  await page.locator("#limpar").click();
  await page.waitForTimeout(300);
  const estado = (await page.textContent("#estado")) ?? "";
  if (!estado.includes("apagado")) throw new Error("limpar historico nao confirmou");
} finally {
  await browser.close();
}

for (const texto of ignoradas) console.log(`ignorado (ruido do ambiente): ${texto}`);
if (mensagens.length > 0) {
  console.error(`FALHA A39: ${mensagens.length} mensagem(ns) no console:`);
  for (const texto of mensagens) console.error(`  - ${texto}`);
  process.exit(1);
}
console.log("OK A39 console-check: console totalmente silencioso no carregamento e na interacao.");
