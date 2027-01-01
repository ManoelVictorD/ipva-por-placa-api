// axe-check.mjs: acessibilidade real com axe-core no Chromium,
// sobre a demonstracao do IPVA por placa servida localmente, nos
// tres viewports desktop, tablet e mobile. Violacao critical ou
// serious reprova; as menores sao listadas, nunca escondidas.
// Uso: node scripts/axe-check.mjs [--url http://127.0.0.1:4173/]
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirNavegador, urlDosArgumentos } from "./navegador.mjs";

const url = urlDosArgumentos();
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const axeFonte = readFileSync(join(raiz, "node_modules", "axe-core", "axe.min.js"), "utf8");

const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "tablet", width: 768, height: 1024 },
  { nome: "mobile", width: 390, height: 844 },
];

const browser = await abrirNavegador();
let totalGraves = 0;
let totalMenores = 0;
try {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForSelector("#form button[type=submit]", { timeout: 30000 });
    // Injeta via evaluate (CDP), nao script inline: a CSP da pagina
    // continua bloqueando script de fora, como deve ser.
    await page.evaluate(axeFonte);
    const resultado = await page.evaluate(async () => window.axe.run(document));
    const graves = resultado.violations.filter((v) => ["critical", "serious"].includes(v.impact));
    totalGraves += graves.length;
    totalMenores += resultado.violations.length - graves.length;
    for (const v of resultado.violations) {
      console.log(`axe ${vp.nome} [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} no(s))`);
      for (const no of v.nodes.slice(0, 5)) {
        console.log(`  no: ${no.target.join(" ")} :: ${String(no.html).slice(0, 160)}`);
      }
    }
    console.log(`axe ${vp.nome}: ${graves.length} critical/serious, ${resultado.violations.length - graves.length} menor(es).`);
    await page.close();
  }
  if (totalGraves) {
    console.error(`FALHA axe: ${totalGraves} violacao(oes) critical/serious.`);
    process.exit(1);
  }
  console.log(`OK axe: 0 violacoes critical/serious nos 3 viewports (${totalMenores} menor(es) registrada(s)).`);
} finally {
  await browser.close();
}
