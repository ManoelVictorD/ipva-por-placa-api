# Rollback do ipva-por-placa-api

Procedimento para voltar a demonstração e a regra do IPVA à
versão anterior boa, sem tocar no histórico local de quem usa.

1. Identifique o último commit bom na principal: o anterior à
   mudança que quebrou vencimento, desconto ou publicação. Anote
   o hash e o sintoma no registro do incidente.
2. Reverta com um commit novo de reversão, nunca reescrevendo a
   história: `git revert <hash>` na cópia de trabalho e push pela
   rota aprovada do repositório. Se a quebra foi só de dado,
   reverta apenas `data/fonte.json` e `src/core.js` juntos, para
   fonte e regra voltarem na mesma versão.
3. Aguarde o workflow de Pages republicar e confira ao vivo: a
   página abre, `.well-known/security.txt` responde 200 e a
   consulta SP final 1 mostra 11/01/2027 com desconto de 3%.
4. Rode a suíte completa no commit restaurado antes de declarar
   a recuperação: testes, coverage, lint, typecheck e frescor.
5. Registre causa, correção e o que a suíte ganhou para o defeito
   não voltar, no CHANGELOG e no runbook.

Drill: exercitar este roteiro a cada troca de recorte de dados,
porque janeiro é justamente quando o erro custa o desconto.
