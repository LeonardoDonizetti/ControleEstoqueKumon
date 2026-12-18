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

## Usar pelo GitHub Pages (dados na planilha do Google)

O site **https://leonardodonizetti.github.io/ControleEstoqueKumon/** é só a tela. Os dados ficam numa planilha do Google, que responde por um app do Apps Script.

### Instalação (uma vez só, uns 5 minutos)
1. Crie uma planilha nova no Google Planilhas (ex.: "Estoque Kumon").
2. Menu **Extensões → Apps Script**.
3. No arquivo `Código.gs`, apague tudo e cole o conteúdo de [`apps-script/Code.gs`](apps-script/Code.gs).
4. Clique no **+** ao lado de "Arquivos" → **HTML**, dê o nome `index` e cole o conteúdo de [`index.html`](index.html). (Opcional: assim o próprio link do Apps Script também abre o app.)
5. Salve (ícone do disquete).
6. **Implantar → Nova implantação** → engrenagem → **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (obrigatório para o GitHub Pages conseguir ler e gravar)
7. **Implantar**, autorize o acesso à planilha (em "Avançado → Acessar", porque o app é seu) e copie o **URL do app da Web** (termina com `/exec`).
8. Abra o site do GitHub Pages. Na primeira vez ele pede esse URL: cole e clique em **Conectar**. Cada aparelho (computador, celular) pede uma vez só; dá pra trocar em **Trocar planilha**.

Não coloque o URL do `/exec` no repositório: ele é público, e quem tiver o link consegue alterar o estoque.

As abas **Itens** e **Movimentacoes** aparecem sozinhas na planilha no primeiro uso. Dá pra olhar e filtrar por lá, mas mude as quantidades pelo app, pra ficar registrado no histórico.

### Atualizar depois
- Mudou só o `index.html`: o GitHub Pages atualiza sozinho.
- Mudou o `Code.gs`: cole o novo no Apps Script e vá em **Implantar → Gerenciar implantações → lápis → Versão: Nova versão → Implantar**. O URL continua o mesmo.

A tela atualiza sozinha a cada 30 segundos, então duas pessoas podem usar ao mesmo tempo. Cada movimentação é gravada com trava, então os números não se perdem.

## Onde a página guarda os dados
A mesma `index.html` detecta onde está rodando:
- **GitHub Pages ou qualquer site:** na planilha, pelo URL do app da Web.
- **Dentro do Apps Script:** na planilha, direto.
- **Link do Claude:** no banco do artifact (dados separados da planilha).
