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

O site **https://leonardodonizetti.github.io/ControleEstoqueKumon/** é só a tela. Os dados ficam numa planilha do Google, que responde por um app do Apps Script protegido por senha.

### Instalação (uma vez só)
1. Crie uma planilha no Google Planilhas e vá em **Extensões → Apps Script**.
2. No arquivo `Código.gs`, apague tudo e cole o conteúdo de [`apps-script/Code.gs`](apps-script/Code.gs). Salve.
3. **Senha:** engrenagem (**Configurações do projeto**) → **Propriedades do script** → **Adicionar propriedade**. Nome: `SENHA`. Valor: a senha que a equipe vai usar (de preferência 6 números ou mais). Salve.
4. **Implantar → Nova implantação** → **App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Autorize e copie o URL que termina com `/exec`.
5. Abra o site. Ele pede só a senha (o URL da planilha da unidade já está no código, em `URL_PADRAO`). Cada aparelho pede uma vez só.

### Segurança
- Toda leitura e gravação passa pelo `doPost` e exige a senha, que fica só nas Propriedades do script (nunca no repositório).
- As funções internas terminam com `_`, então não podem ser chamadas de fora.
- Depois de 10 senhas erradas em 15 minutos, o acesso fica bloqueado por 15 minutos.
- O servidor só aceita categorias, matérias e tipos conhecidos, limita tamanhos e números e tira `=`, `+`, `-`, `@` do começo dos textos (evita fórmula na planilha).
- O URL `/exec` sozinho não dá acesso a nada; sem a senha a resposta é `SENHA_ERRADA`.
- Para trocar a senha, mude a propriedade `SENHA`. Os aparelhos vão pedir a senha nova.

### Atualizar depois
- Mudou só o `index.html`: o GitHub Pages atualiza sozinho.
- Mudou o `Code.gs`: cole o novo e vá em **Implantar → Gerenciar implantações → lápis → Versão: Nova versão → Implantar**. O URL continua o mesmo.

## Onde a página guarda os dados
A mesma `index.html` detecta onde está rodando:
- **GitHub Pages ou qualquer site:** na planilha, pelo URL do app da Web, com senha.
- **Link do Claude:** no banco do artifact (dados separados da planilha).

## Instalar como app
O site é um PWA (`manifest.webmanifest`, `sw.js`, `icons/`). No menu **Mais → Instalar como app** aparece o botão de instalar (Chrome/Edge/Android) ou as instruções do iPhone (Compartilhar → Adicionar à Tela de Início). O service worker sempre busca a versão nova primeiro e só usa a cópia guardada sem internet; as chamadas à planilha não passam por ele.
