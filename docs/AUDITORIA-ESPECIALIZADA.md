# Auditoria especializada do ipva-por-placa-api: AUD-01 a AUD-09

Auditoria da correção de 31/12/2026 sobre a ficha do IPVA 2027.
Cada veredito traz a evidência da própria disciplina, conferida no
código e no CI do HEAD publicado; auditor que reprova corrige e
re-verifica na mesma passada.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design e personalidade | PASSA | Identidade ficha verde com tokens próprios em `src/styles.css` e `docs/DESIGN.md`, hierarquia de ficha de vencimento e diferenciação estrutural dos irmãos de API, sem paleta da consultoria |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 no visual-check com baselines pixelmatch em `tests/visual-baselines/`, rubrica de rolagem horizontal, corte de cartão e formulário conferida por caixa |
| AUD-03 UX e navegação | PASSA | Percurso consultar SP, consultar MG fora do recorte, exportar e apagar histórico exercitado no console-check nos 3 viewports, com estados carregando, vazio e erro e foco visível |
| AUD-04 Acessibilidade e performance | PASSA | Axe-core real com 0 violações critical e serious nos 3 viewports, contraste dos tokens verde sobre fundo claro, orçamento gzip da ficha medido no CI e cores forçadas com foco em Highlight |
| AUD-05 Front-end e código | PASSA | Console zero no carregamento e na interação, zero HTML montado com dado externo, lint e typecheck no CI, maior arquivo de UI abaixo de 200 linhas e dados extremos na suíte |
| AUD-06 Back-end, API e segurança | PASSA | Servidor local só em 127.0.0.1 com validação de UF, final e valor no núcleo, 404 com rotas, fuzz de 3000 entradas, CodeQL, contrato de dados e frescor até 30/01/2027 |
| AUD-07 Full-stack e contratos | PASSA | Ponta a ponta front e back: tela consome o mesmo núcleo da API local, `openapi.json` declara `/api/ipva`, suíte sobe o servidor e confere healthz, consulta e erro |
| AUD-08 Arsenal aplicado | PASSA | Referência, decisão e evidência em `docs/ARSENAL-APLICADO.md`: contrato OpenAPI, gateway com limite e cabeçalho, roteador enxuto sem framework pesado |
| AUD-09 Cético independente | PASSA | Refutação tentada e registrada: final 9 em PR não passa de 18/01, MG devolve null e não zero, valor dobrado dobra a economia, fuso do aparelho não muda o vencimento e canário A49 segue plantado sem acesso |

Segunda verificação: a re-auditoria mecânica do repositório e o CI
do HEAD conferem estes vereditos; divergência entre documento e
código reprova na auditoria recorrente.
