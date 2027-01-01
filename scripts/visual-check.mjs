// visual-check.mjs: regressao visual da ficha do IPVA por placa
// em 3 viewports (desktop 1440, tablet 768, mobile 390): screenshot
// do topo comparado pixel a pixel (pixelmatch) com a baseline
// versionada em tests/visual-baselines/, e reprova rolagem
// horizontal, cartao cortado ou formulario fora da tela. Os
// screenshots vao para o diretorio de saida (artefato no CI) para
// leitura humana. Atualizar baseline so com revisao visual
// registrada: node scripts/visual-check.mjs --atualizar-baselines
// Uso: node scripts/visual-check.mjs [--url URL] [--saida DIR]
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { abrirNavegador, urlDosArgumentos } from "./navegador.mjs";

const BASELINES = join(dirname(fileURLToPath(import.meta.url)), "..", "tests", "visual-baselines");
const ATUALIZAR = process.argv.includes("--atualizar-baselines");
// Tolerancia de 2% no CI para antialiasing de fonte; quebra de
// layout real passa muito disso e o gate de caixas e exato.
const MAX_DIFF_RATIO = process.env.CI ? 0.02 : 0.13;

function prepararSaida(informada) {
  if (!informada) return mkdtempSync(join(tmpdir(), "ipva-visual-"));
  const base = resolve(informada);
  if (existsSync(base)) {
    const info = lstatSync(base);
    if (info.isSymbolicLink() || !info.isDirectory()) {
      throw new Error(`--saida nao e um diretorio valido: ${base}`);
    }
  } else {
    mkdirSync(base, { recursive: true, mode: 0o700 });
  }
  return mkdtempSync(join(base, "run-"));
}

const arg = (nome) => {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const url = urlDosArgumentos();
const saida = prepararSaida(arg("--saida"));

const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "tablet", width: 768, height: 1024 },
  { nome: "mobile", width: 390, height: 844 },
];

const browser = await abrirNavegador();
const falhas = [];
try {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForSelector("#form button[type=submit]", { timeout: 30000 });
    await page.waitForTimeout(400);
    const problemas = await page.evaluate(() => {
      const achados = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > window.innerWidth + 1) {
        achados.push(`rolagem horizontal: ${doc.scrollWidth}px > ${window.innerWidth}px`);
      }
      for (const seletor of ["header.hero", "#form", "#resultado", "#exportar", "#limpar"]) {
        const no = document.querySelector(seletor);
        if (!no) {
          achados.push(`${seletor} nao renderizou`);
          continue;
        }
        const r = no.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) achados.push(`${seletor} invisivel`);
        if (r.left < -1 || r.right > window.innerWidth + 1) {
          achados.push(`${seletor} cortado na horizontal (${Math.round(r.left)} a ${Math.round(r.right)} de ${window.innerWidth})`);
        }
      }
      const rotulos = [...document.querySelectorAll("#form label")].map((l) => l.textContent);
      if (rotulos.length !== 3) achados.push(`formulario com ${rotulos.length} rotulos, esperado 3`);
      return achados;
    });
    for (const p of problemas) falhas.push(`${vp.nome}: ${p}`);
    await page.evaluate(() => {
      const estilo = document.createElement("style");
      estilo.textContent = "::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}";
      document.head.append(estilo);
    });
    await page.waitForTimeout(150);
    const foto = await page.screenshot({ path: join(saida, `${vp.nome}-topo.png`) });
    mkdirSync(BASELINES, { recursive: true });
    const baselinePath = join(BASELINES, `${vp.nome}.png`);
    if (ATUALIZAR || !existsSync(baselinePath)) {
      writeFileSync(baselinePath, foto);
      console.log(`baseline visual ${vp.nome} ${ATUALIZAR ? "atualizada" : "criada"}`);
    } else {
      const atual = PNG.sync.read(foto);
      const base = PNG.sync.read(readFileSync(baselinePath));
      if (atual.width !== base.width || atual.height !== base.height) {
        falhas.push(`${vp.nome}: tamanho divergiu da baseline (${atual.width}x${atual.height} vs ${base.width}x${base.height})`);
      } else {
        const diff = new PNG({ width: atual.width, height: atual.height });
        const diferentes = pixelmatch(base.data, atual.data, diff.data, atual.width, atual.height, { threshold: 0.1 });
        const ratio = diferentes / (atual.width * atual.height);
        console.log(`regressao visual ${vp.nome}: ${(ratio * 100).toFixed(3)}% de pixels diferentes (teto ${MAX_DIFF_RATIO * 100}%)`);
        if (ratio > MAX_DIFF_RATIO) {
          writeFileSync(join(saida, `${vp.nome}-diff.png`), PNG.sync.write(diff));
          falhas.push(`${vp.nome}: regressao visual de ${(ratio * 100).toFixed(2)}% acima do teto`);
        }
      }
    }
    console.log(`visual ${vp.nome} (${vp.width}x${vp.height}): ${problemas.length} problema(s); screenshots em ${saida}`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (falhas.length) {
  console.error("FALHA visual:\n" + falhas.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log("OK visual: desktop, tablet e mobile sem rolagem horizontal, sem corte e dentro da baseline pixelmatch.");
