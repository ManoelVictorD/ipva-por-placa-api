// Build da demonstracao publicada no GitHub Pages: monta dist/
// com a ficha, os assets e .well-known/security.txt. A pasta
// oculta entra de proposito; o workflow pages.yml usa
// include-hidden-files para ela nao sumir do artefato.
import { mkdirSync, cpSync, existsSync } from "node:fs";

mkdirSync("dist", { recursive: true });
const itens = [
  "index.html",
  "manifest.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "src",
  "data",
  ".well-known",
];
for (const p of itens) {
  if (!existsSync(p)) {
    console.error(`build: item obrigatorio ausente: ${p}`);
    process.exit(1);
  }
  cpSync(p, "dist/" + p, { recursive: true });
}
if (!existsSync("dist/.well-known/security.txt")) {
  console.error("build: dist/.well-known/security.txt nao foi gerado");
  process.exit(1);
}
console.log("build OK em dist/ com .well-known/security.txt");
