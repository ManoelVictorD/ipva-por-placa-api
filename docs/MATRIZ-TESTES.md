# Matriz de testes do ipva-por-placa-api (A65)

Camada só é declarada com evidência localizável: arquivo de teste,
job de CI ou leitura ao vivo. O resto é N/A por superfície
inexistente, nunca por improbabilidade ou conveniência. O produto
é uma ficha web com API local: núcleo em `src/core.js`, tela em
`src/app.js`, servidor em `src/server.mjs` e dado em `data/fonte.json`.

| Camada | Estado | Evidência |
|---|---|---|
| Unidade | PASSA | `tests/core.test.mjs`: janela SP, PR e GO, desconto, null honesto e entrada extrema |
| Componente | PASSA | Estados carregando, vazio e erro travados em `tests/ui-estados.test.mjs` |
| Integração | PASSA | `tests/api.test.mjs` sobe `src/server.mjs` e confere `/healthz`, `/api/ipva` e 404 |
| Contrato de API | PASSA | `openapi.json` versionado e contrato exercido pela suíte da API local |
| Contrato de dados | PASSA | `tests/contrato-dados.test.mjs`: forma, domínio e vigência de `data/fonte.json` |
| Sistema e E2E | PASSA | `scripts/console-check.mjs` consulta SP e MG na tela real, com console silencioso |
| Acessibilidade | PASSA | `scripts/axe-check.mjs` com axe-core em desktop, tablet e mobile, critical e serious reprovam |
| Visual e regressão | PASSA | `scripts/visual-check.mjs` pixelmatch em 1440, 768 e 390 px, baselines em `tests/visual-baselines/` |
| Performance | PASSA | `npm run perf-budget` com teto gzip declarado para HTML, CSS e JS da ficha |
| Carga e estresse | N/A | Cálculo local sem serviço compartilhado; entrada extrema coberta por fuzz e combinatório |
| Segurança SAST | PASSA | CodeQL javascript-typescript no CI e lint que proíbe HTML montado com dado externo |
| Segurança DAST | PASSA | ZAP baseline contra o Pages com `fail_action: true` e gate em HIGH |
| SCA e supply chain | PASSA | `npm audit`, Dependabot com cooldown, Socket Firewall, SBOM CycloneDX e `actions.lock` |
| Secret scan | PASSA | Gitleaks no histórico, TruffleHog verificado e pre-commit com Gitleaks |
| Fuzz | PASSA | `npm run fuzz`: 3000 entradas hostis com seed fixa sem quebrar o contrato |
| Mutação | PASSA | Stryker sobre `src/core.js` com break em `stryker.conf.json`, workflow agendado `elevacao.yml` |
| Coverage | PASSA | `npm run test:coverage` com threshold de linhas, branches e funções sobre `src/core.js` |
| Antecipatórios | PASSA | `tests/antecipatorios.test.mjs`: metamórfico, diferencial, golden, combinatório, timezone e proveniência |
| Frescor de dados | PASSA | `npm run check:frescor` reprova depois de 30/01/2027 e workflow agendado confere |
| Links da vitrine | PASSA | `scripts/check-links.py` com auto-teste de fixture quebrada e conferência interna e externa |
| Console silencioso | PASSA | Console-check escuta console, pageerror e requisição falhada na interação |
| Responsivo e dispositivo | PASSA | Três viewports no visual e no axe, alvo de toque de 48 px, cores forçadas no CSS |
| Offline e PWA | N/A | Manifest presente para instalação, sem service worker nem promessa offline |
| Migração e backup | N/A | Sem banco; histórico só no navegador, exportável em JSON e apagável pela tela |
| Caos e resiliência | PASSA | Entrada quebrada falha fechado com null honesto; uptime horário vigia o Pages |
| Observabilidade | PASSA | Uptime com issue de alerta, SLO em `docs/SLO.md`, zero telemetria de terceiros |
| Aceitação | PASSA | Critérios da dor executáveis: vencimento por final, desconto por UF e null fora do recorte |
| Regressão | PASSA | Suíte completa a cada push no job qualidade, com coverage threshold |
| Smoke | PASSA | Uptime do Pages e do security.txt, mais console-check no CI |
| i18n | N/A | Produto pt-BR por desenho: IPVA é tributo brasileiro com calendário por UF |
| Conformidade LGPD | PASSA | Cálculo 100% local, sem conta, sem coleta e sem envio de placa ou valor |
| Firmware e HIL | N/A | Superfície inexistente: nenhum hardware neste produto |

Auditores especializados em `docs/AUDITORIA-ESPECIALIZADA.md` e
especialistas ESP-01 a ESP-21 em `docs/ESPECIALISTAS.md`.
