/**
 * Estoque de materiais — back-end no Google Apps Script.
 * Guarda os dados na própria planilha, em duas abas criadas sozinhas:
 *   Itens          id | cat | mat | est | nome | qtd | min | at
 *   Movimentacoes  t | item | nomeItem | tipo | q | antes | depois | obs
 * A página (arquivo "index") é a mesma do repositório.
 */
const ABA_I = 'Itens', ABA_M = 'Movimentacoes';
const CI = ['id', 'cat', 'mat', 'est', 'nome', 'qtd', 'min', 'at'];
const CM = ['t', 'item', 'nomeItem', 'tipo', 'q', 'antes', 'depois', 'obs'];

function doGet(e) {
  // Chamado pelo GitHub Pages: ?fn=listar devolve os dados em JSON
  if (e && e.parameter && e.parameter.fn === 'listar') return json_({ ok: true, data: estado_() });
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Estoque de materiais')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Chamado pelo GitHub Pages para gravar: corpo {fn, args}
function doPost(e) {
  const permitidas = { listar: listar, movimentar: movimentar, salvarItem: salvarItem, criarVarios: criarVarios, excluirItem: excluirItem };
  try {
    const req = JSON.parse(e.postData.contents);
    const f = permitidas[req.fn];
    if (!f) throw new Error('Função desconhecida');
    return json_({ ok: true, data: f.apply(null, req.args || []) });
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

/* ---- funções chamadas pela página ---- */

function listar() { return estado_(); }

function movimentar(id, tipo, q, obs, nome) {
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    const r = linhaDo_(sh, id);
    const antes = Number(sh.getRange(r, 6).getValue()) || 0;
    q = inteiro_(q);
    let depois = tipo === 'entrada' ? antes + q : tipo === 'saida' ? antes - q : q;
    if (depois < 0) depois = 0;
    sh.getRange(r, 6).setValue(depois);
    sh.getRange(r, 8).setValue(new Date());
    registrar_(id, nome, tipo, tipo === 'ajuste' ? Math.abs(depois - antes) : q, antes, depois, obs);
  });
}

function salvarItem(id, d) {
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    if (id) {
      const r = linhaDo_(sh, id);
      sh.getRange(r, 2, 1, 4).setValues([[d.cat, d.mat, d.est, d.nome]]);
      sh.getRange(r, 7, 1, 2).setValues([[inteiro_(d.min), new Date()]]);
    } else {
      const nid = Utilities.getUuid();
      const q = inteiro_(d.qtd);
      sh.appendRow([nid, d.cat, d.mat, d.est, d.nome, q, inteiro_(d.min), new Date()]);
      if (q > 0) registrar_(nid, d.nomeItem, 'ajuste', q, 0, q, 'Cadastro');
    }
  });
}

function criarVarios(lista) {
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    const rows = lista.map(d => [Utilities.getUuid(), d.cat, d.mat, d.est, d.nome || '', 0, inteiro_(d.min), new Date()]);
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, CI.length).setValues(rows);
  });
}

function excluirItem(id) {
  return comLock_(() => {
    const sh = aba_(ABA_I, CI);
    sh.deleteRow(linhaDo_(sh, id));
  });
}
