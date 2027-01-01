# Especialistas por disciplina: ipva-por-placa-api (A110)

Vereditos conferidos sobre o código publicado e re-verificados no
CI do HEAD. Referência, decisão e evidência em cada linha;
departamento sem superfície é N/A justificado, nunca pulado. Os
nove auditores AUD-01 a AUD-09 vivem em
`docs/AUDITORIA-ESPECIALIZADA.md` e nenhum substitui o outro.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | Dor de 27/12/2026: SP 11 a 22/01 com 3%, PR 12 a 18/01 com 6%, GO 15/01 com 8%; recorte declarado e null honesto fora dele |
| ESP-02 | Arquitetura de software | PASSA | Núcleo puro em `src/core.js`, tela fina em `src/app.js`, API local em `src/server.mjs`, zero dependência de runtime |
| ESP-03 | UX, UI e design system | PASSA | Ficha verde própria com tokens em `src/styles.css`, estados carregando, vazio e erro, foco visível e cores forçadas |
| ESP-04 | Front-end | PASSA | Só `textContent` e `createElement`, CSP restrita, console silencioso provado no CI, sem monolito de UI |
| ESP-05 | Back-end e API | PASSA | Servidor local em 127.0.0.1 com `/healthz` e `/api/ipva`, contrato em `openapi.json`, suíte ponta a ponta |
| ESP-06 | Dados e BI | PASSA | Fonte e vigência em `data/fonte.json` até 30/01/2027, contrato de dados executável, frescor que reprova vencido |
| ESP-07 | Mobile | PASSA | Responsivo conferido em 390 px no axe e no visual, alvo de toque de 48 px, manifest presente |
| ESP-08 | Desktop | N/A | Sem aplicativo desktop empacotado: superfície inexistente |
| ESP-09 | IoT e embarcado | N/A | Sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | Pages com build versionado, uptime horário com issue, SLO e rollback em `docs/SLO.md` e `docs/ROLLBACK.md`, custo zero |
| ESP-11 | Segurança ofensiva | PASSA | Fuzz de 3000 entradas, entrada hostil sem quebrar contrato, ZAP baseline no site publicado, canário A49 plantado |
| ESP-12 | Segurança defensiva e AppSec | PASSA | CodeQL, Gitleaks, TruffleHog, pre-commit, Dependabot com cooldown, Socket, SBOM e Actions pinadas com lock |
| ESP-13 | Privacidade, LGPD e governança | PASSA | Placa e valor nunca saem do aparelho; histórico local apagável; sem IA própria decidindo sobre a pessoa |
| ESP-14 | QA e testes em todas as camadas | PASSA | Matriz A65 completa, coverage com threshold, mutação Stryker, axe, visual em 3 viewports e antecipatórios |
| ESP-15 | Performance | PASSA | Orçamento gzip da ficha no CI e cálculo local instantâneo, sem rede no caminho da consulta |
| ESP-16 | Acessibilidade | PASSA | Axe sem critical nem serious nos 3 viewports, skip link, foco em Highlight nas cores forçadas, movimento reduzido |
| ESP-17 | Código limpo e higiene | PASSA | Lint próprio e typecheck `tsc` checkJs reprovando no CI, arquivos pequenos, sem pendência órfã |
| ESP-18 | Documentação e DX | PASSA | README, metodologia, matriz, runbook, SLO, rollback e `llms.txt` coerentes com o produto |
| ESP-19 | Release e supply chain | PASSA | Lockfile com integrity, SBOM CycloneDX como artefato, `actions.lock` verificado e Dependabot com cooldown |
| ESP-20 | Observabilidade e incidente | PASSA | Uptime com alerta por issue, runbook específico do calendário IPVA e resposta em `INCIDENT-RESPONSE.md` |
| ESP-21 | Dados, ML e IA Aplicada | N/A | Sem modelo, treino ou inferência: cálculo determinístico de calendário, superfície inexistente |

Canário A49 presente em README e THREAT-MODEL, conferido por
leitura de arquivo; URL nunca acessada. Referências do arsenal
aplicadas com cadeia referência, decisão e evidência em
`docs/ARSENAL-APLICADO.md`.
