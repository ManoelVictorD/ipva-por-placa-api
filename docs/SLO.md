# SLO do ipva-por-placa-api

Objetivos medidos para a demonstração publicada e para a API
local, revistos quando o recorte de dados mudar.

- **Disponibilidade da demonstração:** SLO de 99,5% das
  verificações horárias de uptime no mês respondendo HTTP 200 na
  página e em `.well-known/security.txt`. Orçamento de erro
  mensal de 0,5%: estourar o orçamento congela mudança de regra
  até a causa da queda ser registrada no runbook.
- **Correção do calendário:** 100% das consultas dentro do
  recorte com vencimento dentro da janela declarada da UF e
  desconto igual ao da fonte. Qualquer divergência é incidente,
  não estatística: a suíte golden e o contrato de dados reprovam
  antes da publicação.
- **Frescor:** dado válido até 30/01/2027 em `data/fonte.json`;
  depois disso o gate de frescor reprova e a demonstração não
  pode ser apresentada como vigente.
- **Latência local:** `/healthz` e `/api/ipva` respondendo em
  menos de 200 ms no aparelho, sem rede externa no caminho.
- **Detecção:** uptime horário abre issue de alerta; ZAP semanal
  e console-check a cada push cobrem o site publicado e a tela.
- **Recuperação:** rollback pela versão anterior conforme
  `docs/ROLLBACK.md`, sempre com conferência do vencimento de SP
  final 1 depois da reversão.
