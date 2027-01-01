# Runbook de operação: IPVA por placa API

Este caderno opera um produto pequeno com um risco bem concreto:
em janeiro, um vencimento trocado faz a pessoa perder o desconto
da cota única. SP vence de 11 a 22/01/2027 com 3%, PR de 12 a
18/01 com 6% e GO em 15/01 com 8%, no recorte declarado em
`data/fonte.json` e válido até 30/01/2027. Operar aqui é proteger
essas três janelas e o null honesto de quem está fora do recorte.

## Subida e publicação

1. Instale só as ferramentas de QA travadas: `npm ci --ignore-scripts`.
2. Rode a suíte com coverage antes de qualquer push:
   `npm run test:coverage`, depois `npm run lint` e
   `npm run typecheck`.
3. Monte a demonstração com `npm run build` e confira que
   `dist/.well-known/security.txt` existe; sem ele, a publicação
   sai sem o canal de reporte de segurança.
4. O push na principal aciona `pages.yml`. Depois da subida, abra
   a página publicada, consulte SP final 1 esperando 11/01/2027 e
   MG esperando null, e confira o security.txt ao vivo.
5. Para rodar a API local fora do navegador: `node src/server.mjs`
   e `curl "http://127.0.0.1:3000/api/ipva?uf=PR&final=9&valor=500"`,
   que deve responder vencimento 18/01/2027 e economia de R$ 30.

## Saúde e sinais

O workflow `uptime.yml` confere de hora em hora a página e o
security.txt, e abre issue de alerta sem duplicar. O objetivo de
disponibilidade e o orçamento de erro vivem em `docs/SLO.md`.
Saúde de conteúdo é outro sinal: `npm run check:frescor` reprova
depois de 30/01/2027, e o contrato em
`tests/contrato-dados.test.mjs` reprova se `data/fonte.json`
mudar de forma. Console limpo é cobrado por
`node scripts/console-check.mjs` contra a ficha servida local, e
o ZAP baseline semanal vigia o site publicado com falha em HIGH.

## Diagnóstico e incidente

- **Vencimento errado numa UF:** compare `src/core.js` com
  `data/fonte.json` antes de mexer na tela. A tela só mostra o
  núcleo; data trocada quase sempre nasceu na regra ou no recorte.
  Rode `node --test tests/core.test.mjs tests/antecipatorios.test.mjs`
  e veja qual final de placa diverge da janela declarada.
- **UF fora do recorte mostrando número:** é defeito grave. MG e
  RJ devem devolver null e mandar conferir a Secretaria da
  Fazenda. Se apareceu desconto, pare a publicação e reverta.
- **Página fora do ar ou security.txt 404:** veja a última
  execução de `pages.yml`; 404 no security.txt costuma ser build
  sem a pasta oculta ou artefato sem `include-hidden-files`.
- **Console com mensagem nova:** reproduza com o console-check
  local; mensagem de CSP ou de asset quebrado é defeito da ficha,
  não ruído para ignorar.
- **Alerta de dependência:** leia o alerta, atualize a
  devDependency afetada com lockfile novo e rode `npm audit`
  até zerar high e critical. Nunca feche alerta sem correção.

## Rollback

Rollback aqui é republicar a versão anterior da regra e do dado
juntos, pelo procedimento de `docs/ROLLBACK.md`: commit de
reversão, Pages republicando, conferência SP final 1 e MG null
ao vivo e suíte verde no commit restaurado. Não edite número
direto no HTML publicado: a fonte da verdade é `src/core.js` com
`data/fonte.json`, e edição manual some na próxima publicação.

## Escalação e contatos

Quem responde pelo calendário é o mantenedor do repositório.
Acionar na hora quando: vencimento ou desconto divergir da fonte
em janeiro, UF fora do recorte mostrar número, ou a página cair
perto do vencimento de alguma janela. Relato de segurança vai
pelo canal privado do `SECURITY.md`, nunca por issue pública com
detalhe explorável. Correção de calendário oficial publicada pela
Secretaria da Fazenda entra como recorte novo, com fonte e data,
nunca como ajuste silencioso de número.
