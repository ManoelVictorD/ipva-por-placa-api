// Ponta a ponta da API local do IPVA: sobe src/server.mjs numa
// porta de teste, confere /healthz, /api/ipva dentro e fora do
// recorte e a rota desconhecida, e encerra o processo.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORTA = 4317;
const BASE = `http://127.0.0.1:${PORTA}`;
let servidor;

before(async () => {
  servidor = spawn(process.execPath, ["src/server.mjs"], {
    env: { ...process.env, PORT: String(PORTA) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const limite = Date.now() + 10000;
  for (;;) {
    try {
      const r = await fetch(`${BASE}/healthz`);
      if (r.ok) break;
    } catch {
      // servidor ainda subindo
    }
    if (Date.now() > limite) throw new Error("servidor local nao subiu em 10s");
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
});

after(() => {
  servidor?.kill("SIGTERM");
});

test("healthz responde ok com cabecalho nosniff", async () => {
  const r = await fetch(`${BASE}/healthz`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(await r.json(), { ok: true });
});

test("api ipva devolve vencimento e desconto de SP final 1", async () => {
  const r = await fetch(`${BASE}/api/ipva?uf=SP&final=1&valor=2400`);
  assert.equal(r.status, 200);
  const corpo = await r.json();
  assert.equal(corpo.título, "IPVA SP final 1");
  assert.equal(corpo.itens[0].valor, "11/01/2027");
  assert.equal(corpo.itens[3].valor, "R$ 72.00");
});

test("api ipva fora do recorte devolve null honesto", async () => {
  const r = await fetch(`${BASE}/api/ipva?uf=MG&final=1&valor=1000`);
  const corpo = await r.json();
  assert.equal(corpo.nível, "atenção");
  assert.match(corpo.resumo, /null/);
});

test("rota desconhecida devolve 404 com as rotas validas", async () => {
  const r = await fetch(`${BASE}/nao-existe`);
  assert.equal(r.status, 404);
  const corpo = await r.json();
  assert.ok(corpo.rotas.includes("/healthz"));
});
