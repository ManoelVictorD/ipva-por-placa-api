# IPVA por placa API

API local que devolve vencimento e desconto do IPVA 2027 por estado e final de placa, com fonte, vigência e null honesto onde a regra não foi publicada no recorte.

![CI](https://github.com/ManoelVictorD/ipva-por-placa-api/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

IPVA 2027 vence em janeiro com calendário e desconto diferentes por estado e final de placa: SP de 11 a 22/01 com 3%, PR de 12 a 18/01 com 6%, GO em 15/01 com 8% (nota do painel, análise de mercado de 27/12/2026).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/ipva-por-placa-api/ ou rode localmente:

```bash
npm test
npm run build
```

Tipo do programa diário: APIs. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/feedback/about/cjdawd4hwrcz7czzpb5x7nfmu/index.html (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.
