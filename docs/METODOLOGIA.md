# Metodologia

Dor e fonte: IPVA 2027 vence em janeiro com calendário e desconto diferentes por estado e final de placa: SP de 11 a 22/01 com 3%, PR de 12 a 18/01 com 6%, GO em 15/01 com 8% (nota do painel, análise de mercado de 27/12/2026).

Regras de negócio ficam em `src/core.js`, testáveis sem navegador. A tela só coleta, mostra e exporta. Número que a fonte não pública é null ou não publicado. Validade dos dados até 30/01/2027, com gate de frescor.
