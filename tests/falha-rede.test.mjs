// Injecao de falha de rede (A132): a conferência de links e o
// uptime dependem de rede externa, entao o comportamento sob
// falha precisa ser provado, nao presumido. Este teste simula
// latencia, corte de conexao e timeout num servidor local e exige
// retry limitado com degradacao visivel, nunca espera infinita
// nem sucesso fingido.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

async function buscarComRetry(url, tentativas = 3, timeoutMs = 150) {
  let ultimoErro;
  for (let i = 1; i <= tentativas; i += 1) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      ultimoErro = e;
    }
  }
  throw new Error(`degradacao visivel apos ${tentativas} tentativas: ${ultimoErro?.name}`);
}

test("injecao de falha: latencia e timeout degradam visivel, corte recupera no retry", async () => {
  let cortes = 0;
  const servidor = createServer((req, res) => {
    if (req.url === "/lento") {
      setTimeout(() => {
        res.setHeader("content-type", "application/json");
        res.end('{"ok":true}');
      }, 700);
    } else if (req.url === "/corte") {
      cortes += 1;
      if (cortes < 3) {
        req.socket.destroy();
        return;
      }
      res.setHeader("content-type", "application/json");
      res.end('{"ok":true,"apos_corte":true}');
    } else {
      res.setHeader("content-type", "application/json");
      res.end('{"ok":true}');
    }
  });
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try {
    await assert.rejects(buscarComRetry(`${base}/lento`, 2, 120), /degradacao visivel/);
    const aposCorte = await buscarComRetry(`${base}/corte`, 3, 1000);
    assert.equal(aposCorte.apos_corte, true);
    assert.equal(cortes, 3);
    const ok = await buscarComRetry(`${base}/ok`, 1, 1000);
    assert.equal(ok.ok, true);
  } finally {
    servidor.closeAllConnections();
    await new Promise((resolve) => servidor.close(resolve));
  }
});
