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

Testado a 30/12/2026 (`testes/teste_em_falta.py`): impressão, exportação, variante pessoal, telemóvel e despesa da MODIFICA repartida até gravar. Extratos: `extratos_inventados.py` cria ficheiros inventados para o teste_extratos.py.
Correções feitas depois do `aplicar.py`, diretamente no index.html (não estão no script; passar também para `src/`):
- Gestão Financeira (e variante pessoal): as novidades e o "Marcar todos como vistos" respeitam as entidades escolhidas; mão de obra sem cor de fatura. Já estão em `modulos/34_custos_obra.js`.
- MODIFICA, 05_entrada.js e base.html: "Destino do que não é de obra" passou para baixo do quadro da repartição; `.afet>*{min-width:0}` para o valor caber na janela.
Por testar: leitura do SAF-T na PROCESSO K (precisa de um ficheiro verdadeiro; o código dessa parte não mudou).
