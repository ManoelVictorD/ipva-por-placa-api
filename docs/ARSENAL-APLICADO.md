# Arsenal aplicado em ipva-por-placa-api

Cadeia referência, decisão e evidência (A105 e reforço do Manoel em 31/12/2026 10:14). Arsenal é para aplicar, não para colecionar.

## fastapi/fastapi (arsenal, APIs)
- Decisão sustentada: contrato OpenAPI declarado e validação na borda.
- Evidência no produto: openapi.json versionado e src/server.mjs validando UF, final e valor.

## apache/apisix (A108, 31/12)
- Decisão sustentada: gateway pensa em rota, limite e cabeçalho de segurança.
- Evidência no produto: servidor local com x-content-type-options, 404 com rotas e bind 127.0.0.1.

## go-chi/chi (A108, 31/12)
- Decisão sustentada: roteador enxuto sem framework pesado.
- Evidência no produto: zero dependência de runtime, rotas explícitas /healthz e /api/ipva.
