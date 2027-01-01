# Modelo de ameaças de ipva-por-placa-api

## Ativos
Código, dados versionados em `data/` e a confiança de quem usa a demonstração para decidir quando pagar o IPVA de 2027. O dano central deste produto não é vazamento: é a pessoa pagar na data errada, perder o desconto de 3%, 6% ou 8% por confiar num vencimento trocado, ou pagar boleto de terceiro achando que a ferramenta validou aquilo.

## Ameaças e controles
- Entrada hostil nos campos: núcleo valida UF, final e valor, limita tamanho e nunca monta HTML com dado externo; a tela usa só `textContent` e `createElement`.
- Cópia indevida do repositório: canário A49 https://canarytokens.com/feedback/about/cjdawd4hwrcz7czzpb5x7nfmu/index.html plantado aqui e no README, nunca acessado pela equipe.
- Segredo vazado: secret scanning, push protection, Gitleaks no histórico, TruffleHog com verificação de validade e pre-commit local.
- Dependência comprometida: zero dependência de runtime, devDependencies de QA travadas em `package-lock.json`, Actions fixadas por SHA com `actions.lock`, Dependabot com cooldown, Socket Firewall, `npm audit` bloqueante e SBOM CycloneDX no CI.
- Dado vencido apresentado como atual: frescor com validade em `data/fonte.json` até 30/01/2027 e workflow que reprova ao vencer.
- Estado fora do recorte tratado como regra: MG, RJ e qualquer UF sem calendário publicado devolvem null honesto e mandam conferir a Secretaria da Fazenda, nunca zero inventado.
- Cybersecurity do produto: CSP restrita, sem coleta, sem conta, sem rede com dado do usuário; servidor local só em 127.0.0.1, com `x-content-type-options: nosniff` e 404 que lista as rotas válidas.

## Catálogo A57 a A64 aplicado a este produto
| Item | Leitura para o IPVA por placa | Controle e evidência |
|---|---|---|
| A57 cobertura por catálogo | Ameaças acima cobrem entrada, dado, cadeia de suprimentos e confiança; cobertura absoluta não é declarada | Esta tabela, revisada a cada mudança de regra em `src/core.js` |
| A58 ASVS por risco | Sem conta, sessão ou pagamento: risco concentrado em validação de entrada e saída segura | Fuzz de 3000 entradas, CSP, zero HTML montado com dado externo, CodeQL |
| A59 LLM, agente e MCP | Nenhum modelo, agente ou ferramenta MCP no produto: superfície inexistente | Cálculo determinístico em `src/core.js`, sem chamada de rede com dado do usuário |
| A60 KEV e inventário | Dependência de QA vulnerável conhecida não pode entrar calada | `npm audit` bloqueante, Dependabot, Socket, SBOM CycloneDX e alertas do GitHub |
| A61 SLSA e proveniência | Release é a demonstração no Pages a partir do commit da principal | Actions pinadas por SHA, `actions.lock` verificado, SBOM publicado como artefato |
| A62 superfícies cloud, mobile e desktop | Só navegador e servidor local; sem app empacotado, sem nuvem própria | Responsivo conferido em desktop, tablet e mobile; servidor preso ao loopback |
| A63 humano e insider | Quem edita a regra pode trocar desconto ou data sem perceber | CODEOWNERS em `/src/` e `/data/`, contrato de dados e testes golden reprovam troca silenciosa |
| A64 detecção e resposta exercitada | Site fora do ar ou security.txt sumido precisa aparecer sem reclamação | Uptime horário com issue de alerta, ZAP baseline, `docs/RUNBOOK.md` e `INCIDENT-RESPONSE.md` |

## Fora do recorte
Bancada física, integração com sistema oficial, emissão de boleto e aconselhamento profissional ficam fora, declarados no README. A matriz de testes A65 vive em `docs/MATRIZ-TESTES.md`.
