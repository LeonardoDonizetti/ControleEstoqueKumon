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

## Versão Google Planilhas (fora do Claude)

A mesma `index.html` também roda como app do Google Apps Script, guardando tudo numa planilha do Google. A página detecta sozinha onde está rodando.

### Instalação (uma vez só, uns 5 minutos)
1. Crie uma planilha nova no Google Planilhas (ex.: "Estoque Kumon").
2. Menu **Extensões → Apps Script**.
3. No arquivo `Código.gs` que abre, apague tudo e cole o conteúdo de [`apps-script/Code.gs`](apps-script/Code.gs).
4. Clique no **+** ao lado de "Arquivos" → **HTML**, dê o nome `index` (sem `.html`), apague o que vier e cole o conteúdo de [`index.html`](index.html).
5. Salve (ícone do disquete).
6. Clique em **Implantar → Nova implantação** → engrenagem → **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (quem tiver o link usa sem login) ou **Qualquer pessoa com Conta do Google**.
7. Clique em **Implantar**, autorize o acesso à planilha (em "Avançado → Acessar", porque o app é seu) e copie o **URL do app da Web**. Esse é o link do sistema: salve nos favoritos ou na tela inicial do celular.

As abas **Itens** e **Movimentacoes** aparecem sozinhas na planilha no primeiro uso. Dá pra olhar e filtrar por lá, mas mude as quantidades pelo app, pra ficar registrado no histórico.

### Atualizar depois
Cole os arquivos novos no Apps Script e vá em **Implantar → Gerenciar implantações → editar (lápis) → Versão: Nova versão → Implantar**. O link continua o mesmo.

A página atualiza sozinha a cada 30 segundos, então duas pessoas podem usar ao mesmo tempo. Cada movimentação é gravada com trava, então os números não se perdem.
