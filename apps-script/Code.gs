/**
 * Estoque de materiais — back-end no Google Apps Script.
 * Guarda os dados na própria planilha, em duas abas criadas sozinhas:
 *   Itens          id | cat | mat | est | nome | qtd | min | at
 *   Movimentacoes  t | item | nomeItem | tipo | q | antes | depois | obs
 * A tela fica no GitHub Pages e conversa com este script por POST, com senha.
 */
const ABA_I = 'Itens', ABA_M = 'Movimentacoes';
const CI = ['id', 'cat', 'mat', 'est', 'nome', 'qtd', 'min', 'at'];
const CM = ['t', 'item', 'nomeItem', 'tipo', 'q', 'antes', 'depois', 'obs'];

/* ---- Segurança ----
 * Toda chamada precisa da senha guardada em Propriedades do script (chave SENHA).
 * Configure em: Apps Script → Configurações do projeto (engrenagem) → Propriedades do script.
 * Sem a senha certa ninguém lê nem altera nada. Depois de 10 senhas erradas
 * em 15 minutos, o acesso fica bloqueado por 15 minutos.
 */
function conferirSenha_(senha) {
  const certa = PropertiesService.getScriptProperties().getProperty('SENHA');
  if (!certa) throw new Error('A senha ainda não foi configurada no Apps Script.');
  const cache = CacheService.getScriptCache();
  const falhas = Number(cache.get('falhas') || 0);
  if (falhas >= 10) throw new Error('Muitas tentativas erradas. Espere 15 minutos.');
  if (String(senha || '') !== certa) {
    cache.put('falhas', String(falhas + 1), 900);
    throw new Error('SENHA_ERRADA');
  }
}

function doGet() {
  return ContentService.createTextOutput('Estoque de materiais: use o site do GitHub Pages.');
}

// Única porta de entrada: corpo {senha, fn, args}
function doPost(e) {
  const permitidas = { listar: listar_, movimentar: movimentar_, salvarItem: salvarItem_, criarVarios: criarVarios_, excluirItem: excluirItem_ };
  try {
    const req = JSON.parse(e.postData.contents);
    conferirSenha_(req.senha);
    const f = permitidas[req.fn];
    if (!f) throw new Error('Função desconhecida');
    return json_({ ok: true, data: f.apply(null, Array.isArray(req.args) ? req.args : []) });
  } catch (err) {
    return json_({ ok: false, erro: String(err && err.message || err) });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function aba_(nome, cols) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cols.length).setFontWeight('bold');
    if (nome === ABA_I) sh.getRange('A:E').setNumberFormat('@'); // estágios como texto (ex.: 2A)
  }
  return sh;
}

function estado_() {
  const shI = aba_(ABA_I, CI);
  const nI = shI.getLastRow();
  const itens = nI < 2 ? [] : shI.getRange(2, 1, nI - 1, CI.length).getValues()
    .filter(r => r[0] !== '')
    .map(r => ({ id: String(r[0]), cat: String(r[1]), mat: String(r[2]), est: String(r[3]),
                 nome: String(r[4]), qtd: Number(r[5]) || 0, min: Number(r[6]) || 0 }));
  const shM = aba_(ABA_M, CM);
  const nM = shM.getLastRow();
  let movs = [];
  if (nM >= 2) {
    const ini = Math.max(2, nM - 299);
    movs = shM.getRange(ini, 1, nM - ini + 1, CM.length).getValues().map(r => {
      const o = {};
      CM.forEach((c, j) => o[c] = r[j] instanceof Date ? r[j].toISOString() : r[j]);
      return o;
    }).reverse();
  }
  return { itens: itens, movs: movs };
}

function comLock_(f) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { f(); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  return estado_();
}

function linhaDo_(sh, id) {
  const n = sh.getLastRow();
  if (n >= 2) {
    const ids = sh.getRange(2, 1, n - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  }
  throw new Error('Item não encontrado. Atualize a página.');
}

function registrar_(item, nome, tipo, q, antes, depois, obs) {
  aba_(ABA_M, CM).appendRow([new Date(), item, nome, tipo, q, antes, depois, obs || '']);
}

const inteiro_ = v => Math.max(0, Math.floor(Number(v) || 0));

/* ---- validação: só aceita valores esperados ---- */
const CATS_ = ['diag', 'assim', 'textbook', 'livro', 'outro'];
const MATS_ = ['mat', 'port', 'ing', ''];
const TIPOS_ = ['entrada', 'saida', 'ajuste'];
// texto curto e sem fórmula de planilha (=, +, -, @ no começo)
const txt_ = (v, max) => String(v == null ? '' : v).slice(0, max || 80).replace(/^[=+\-@\t\r]+/, '');
const qtdOk_ = v => Math.min(100000, inteiro_(v));
function item_(d) {
  d = d || {};
  if (CATS_.indexOf(d.cat) < 0) throw new Error('Categoria inválida');
  if (MATS_.indexOf(d.mat || '') < 0) throw new Error('Matéria inválida');
  return { cat: d.cat, mat: d.mat || '', est: txt_(d.est, 10).toUpperCase(), nome: txt_(d.nome, 80), min: qtdOk_(d.min), qtd: qtdOk_(d.qtd), nomeItem: txt_(d.nomeItem, 120) };
}

/* ---- funções da página (privadas: só o doPost chama) ---- */

function listar_() { return estado_(); }

function movimentar_(id, tipo, q, obs, nome) {
  if (TIPOS_.indexOf(tipo) < 0) throw new Error('Tipo inválido');
  q = qtdOk_(q); obs = txt_(obs, 120); nome = txt_(nome, 120);
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    const r = linhaDo_(sh, id);
    const antes = Number(sh.getRange(r, 6).getValue()) || 0;
    let depois = tipo === 'entrada' ? antes + q : tipo === 'saida' ? antes - q : q;
    if (depois < 0) depois = 0;
    sh.getRange(r, 6).setValue(depois);
    sh.getRange(r, 8).setValue(new Date());
    registrar_(id, nome, tipo, tipo === 'ajuste' ? Math.abs(depois - antes) : q, antes, depois, obs);
  });
}

function salvarItem_(id, d) {
  d = item_(d);
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    if (id) {
      const r = linhaDo_(sh, id);
      sh.getRange(r, 2, 1, 4).setValues([[d.cat, d.mat, d.est, d.nome]]);
      sh.getRange(r, 7, 1, 2).setValues([[d.min, new Date()]]);
    } else {
      const nid = Utilities.getUuid();
      sh.appendRow([nid, d.cat, d.mat, d.est, d.nome, d.qtd, d.min, new Date()]);
      if (d.qtd > 0) registrar_(nid, d.nomeItem, 'ajuste', d.qtd, 0, d.qtd, 'Cadastro');
    }
  });
}

function criarVarios_(lista) {
  if (!Array.isArray(lista) || lista.length > 300) throw new Error('Lista inválida');
  const itens = lista.map(item_);
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    const rows = itens.map(d => [Utilities.getUuid(), d.cat, d.mat, d.est, d.nome, 0, d.min, new Date()]);
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, CI.length).setValues(rows);
  });
}

function excluirItem_(id) {
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    sh.deleteRow(linhaDo_(sh, id));
  });
}
