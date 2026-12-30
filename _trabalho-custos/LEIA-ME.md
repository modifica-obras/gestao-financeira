# Custos por obra e processo: trabalho em curso (não publicado)

Este ramo é uma versão de teste. Só o `main` é publicado. Não juntar ao `main` sem aprovação do dono das aplicações.
Esta pasta existe só no ramo de gestao-financeira e deve ser retirada antes de juntar ao `main`.

As quatro aplicações têm um ramo com este nome (`claude/custos-obra-destinos`) e têm de sair juntas, porque o módulo comum das despesas é igual em todas:
Gestão Financeira 1.42 (e variante pessoal), MODIFICA 8.32, PROCESSO K 1.29, Arquivo Digital 1.27.

- `modulos/`: código novo, a passar para `src/` de cada aplicação (o index.html é gerado pelo build.py). `01b_despesa_comum.js` é o bloco novo da despesa e `.anterior.js` o bloco que substitui.
- `aplicar.py`: aplica as alterações às versões publicadas GF 1.41, MODIFICA 8.31, PK 1.28 e AD 1.26.1; mostra cada linha a mudar no `src/`. Os caminhos (`/tmp/apps`, `/root/trab`) são os da máquina de teste.
- `testes/`: `teste_custos_obra.py` e `teste_destinos.py`, com dados inventados. `montar.sh` adapta os testes existentes (que estão junto do código-fonte) ao novo campo do destino.

Modelo de dados (só acrescenta): `despesa.foraObra:[{k:'gerais'|'fixos'|'extra',pct,valor}]`; `porValidar` em arquivo_partilhado.json; `mapaCustos` na Gestão Financeira.
Regras: só despesas validadas entram nos custos; o que falta para 100 % fica "por classificar".

Por testar: impressão e exportação do mapa, mapa na variante pessoal, despesa da MODIFICA repartida com custos da empresa até gravar, ecrãs novos no telemóvel.
