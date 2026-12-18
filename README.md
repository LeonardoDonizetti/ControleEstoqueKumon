# Controle de Estoque Kumon

Sistema para controlar o estoque de materiais da unidade: testes diagnósticos, testes de assimilação, textbooks e livrinhos de português.

- **App em uso:** https://claude.ai/artifact/HCYKpmyD93fsLwX7V5m2KA
- **Código:** `index.html` (página única, sem build).

## Funções
- Itens por categoria, matéria e estágio, com quantidade e estoque mínimo.
- Botões − / + e registro de entrada, saída ou contagem com observação.
- Alerta de estoque baixo (amarelo) e zerado (vermelho).
- Lista de reposição com quantidade sugerida (completa até 2× o mínimo) e botão de copiar.
- Histórico das últimas 300 movimentações.
- Geração automática de itens por faixa de estágios (Mat, Port, Ing).

## Dados
A página guarda os dados no banco do artifact do Claude (`claude.use("db")`), em duas coleções:
- `itens`: `{cat, mat, est, nome, qtd, min, at}` — `cat` é `diag`, `assim`, `textbook`, `livro` ou `outro`; `mat` é `mat`, `port`, `ing` ou vazio.
- `movs`: `{item, nomeItem, tipo, q, antes, depois, obs, t}` — `tipo` é `entrada`, `saida` ou `ajuste`.

Fora do Claude a página abre, mas não salva nada (precisa do banco do artifact).
