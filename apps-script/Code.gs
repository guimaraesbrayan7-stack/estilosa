/**
 * Estilosa · Aluguéis — servidor do app (Google Apps Script, grátis)
 *
 * Como instalar (uma vez só):
 *  1. Abra script.google.com > Novo projeto (ou Extensões > Apps Script dentro de uma planilha).
 *  2. Apague o que estiver lá e cole este arquivo inteiro. Salve.
 *  3. Escolha a função "configurar" no topo e clique em Executar. Autorize
 *     (Avançado > Acessar projeto). No "Registro de execução" aparece a SENHA do app.
 *  4. Implantar > Nova implantação > tipo "App da Web".
 *     Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar.
 *     Copie o endereço que termina em /exec.
 *  5. Abra o app no celular e cole o endereço e a senha (ou use o link do LEIA-ME).
 *
 * Quando mudar este código: Implantar > Gerenciar implantações > lápis > Versão: Nova versão.
 * A senha fica em Configurações do projeto > Propriedades do script (SENHA).
 */

const CAMPOS = {
  pecas: ['id', 'codigo', 'categoria', 'nome', 'tamanho', 'valor', 'custo', 'obs', 'foto', 'criadoEm', 'atualizadoEm'],
  alugueis: ['id', 'cliente', 'telefone', 'pecaId', 'codigo', 'pecaNome', 'categoria', 'retirada', 'devolucao', 'situacao',
    'valor', 'pago', 'pagamento', 'obs', 'pagamentos', 'criadoEm', 'atualizadoEm'],
  despesas: ['id', 'data', 'descricao', 'categoria', 'valor', 'obs', 'criadoEm', 'atualizadoEm']
};
const ABAS = { pecas: 'Peças', alugueis: 'Aluguéis', despesas: 'Despesas' };
const ABA_CONFIG = 'Config';
const NUMEROS = ['valor', 'custo', 'pago'];
const JSONS = ['pagamentos'];
const DATAS = ['retirada', 'devolucao', 'data'];
const PASTA = 'Estilosa - Fotos';
const FMT_DINHEIRO = '#,##0.00';

/* ---------- instalação ---------- */
// Funciona dos dois jeitos: colado em Extensões > Apps Script de uma planilha,
// ou num projeto avulso em script.google.com (aí ele cria a planilha sozinho).
function ss_() {
  const ativa = SpreadsheetApp.getActiveSpreadsheet();
  if (ativa) return ativa;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PLANILHA');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (err) { /* cria outra abaixo */ } }
  const nova = SpreadsheetApp.create('Estilosa - Dados');
  props.setProperty('PLANILHA', nova.getId());
  return nova;
}

function configurar() {
  const ss = ss_();
  Object.keys(CAMPOS).forEach(function (c) { prepararAba_(ss, ABAS[c], CAMPOS[c]); });
  let cfg = ss.getSheetByName(ABA_CONFIG);
  if (!cfg) {
    cfg = ss.insertSheet(ABA_CONFIG);
    const r = cfg.getRange(1, 1, 4, 2);
    r.setNumberFormat('@');
    r.setValues([['chave', 'valor'], ['nome', 'Estilosa'], ['whatsapp', '27997333789'], ['pix', '']]);
    cfg.setFrozenRows(1);
    cfg.getRange(1, 1, 1, 2).setFontWeight('bold');
  }
  ['Página1', 'Planilha1', 'Sheet1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
  const pecas = ss.getSheetByName(ABAS.pecas);
  if (pecas.getLastRow() < 2) {
    const agora = new Date().toISOString();
    gravarLinha_(pecas, CAMPOS.pecas, 'fu01', { codigo: 'FU01', categoria: 'Fúcsia', nome: 'Vestido Ana', tamanho: 'G-GG', valor: 300, custo: 0,
      obs: 'Ajuste+Lavagem(30 cada)', foto: '', criadoEm: agora, atualizadoEm: agora }, 0);
  }
  pasta_();
  const props = PropertiesService.getScriptProperties();
  let senha = props.getProperty('SENHA');
  if (!senha) {
    senha = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
    props.setProperty('SENHA', senha);
  }
  Logger.log('Tudo pronto! Senha do app: ' + senha);
  Logger.log('Planilha com os dados: ' + ss.getUrl());
  return senha;
}

function prepararAba_(ss, nome, campos) {
  let sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  sh.getRange(1, 1, 1, campos.length).setValues([campos]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const linhas = Math.max(1, sh.getMaxRows() - 1);
  campos.forEach(function (c, i) {
    sh.getRange(2, i + 1, linhas, 1).setNumberFormat(NUMEROS.indexOf(c) >= 0 ? FMT_DINHEIRO : '@');
  });
}

/* ---------- web app ---------- */
function doGet() {
  return resp_({ ok: true, app: 'Estilosa', msg: 'Servidor funcionando. Os dados só saem pelo app, com a senha.' });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return resp_({ ok: false, erro: 'pedido' }); }
  const senha = PropertiesService.getScriptProperties().getProperty('SENHA');
  if (!senha || !b || b.k !== senha) return resp_({ ok: false, erro: 'senha' });
  if (b.a === 'tudo') return resp_({ ok: true, dados: tudo_() });
  if (b.a === 'foto') return resp_(foto_(b));
  if (b.a === 'gravar') {
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    const erros = [];
    try {
      (b.ops || []).slice(0, 100).forEach(function (op, i) {
        try { aplicar_(op); } catch (err) { erros.push(i + ': ' + err); }
      });
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    return resp_({ ok: true, erros: erros, dados: tudo_() });
  }
  return resp_({ ok: false, erro: 'acao' });
}

function resp_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- leitura ---------- */
function tudo_() {
  const ss = ss_();
  const d = {};
  Object.keys(CAMPOS).forEach(function (c) {
    const sh = ss.getSheetByName(ABAS[c]);
    d[c] = sh ? lerAba_(sh, CAMPOS[c]) : [];
  });
  const cfg = {};
  const sh = ss.getSheetByName(ABA_CONFIG);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
      if (r[0] !== '' && r[0] != null) cfg[String(r[0]).trim()] = String(r[1] == null ? '' : r[1]);
    });
  }
  d.config = cfg;
  d.planilha = ss.getUrl();
  return d;
}

function lerAba_(sh, campos) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const vals = sh.getRange(2, 1, n, campos.length).getValues();
  const tz = Session.getScriptTimeZone() || 'America/Sao_Paulo';
  const out = [];
  vals.forEach(function (row) {
    if (row[0] === '' || row[0] == null) return;
    const o = {};
    campos.forEach(function (c, i) {
      let v = row[i];
      if (v instanceof Date) v = DATAS.indexOf(c) >= 0 ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : v.toISOString();
      if (NUMEROS.indexOf(c) >= 0) {
        v = typeof v === 'number' ? v : Number(String(v).replace(/\./g, '').replace(',', '.')) || 0;
      } else if (JSONS.indexOf(c) >= 0) {
        try { v = v ? JSON.parse(v) : []; } catch (err) { v = []; }
      } else {
        v = v == null ? '' : String(v);
        if (DATAS.indexOf(c) >= 0) {
          const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
          if (m) v = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
        }
      }
      o[c] = v;
    });
    out.push(o);
  });
  return out;
}

/* ---------- gravação ---------- */
function aplicar_(op) {
  const ss = ss_();
  if (op.op === 'cfg') {
    const sh = ss.getSheetByName(ABA_CONFIG) || ss.insertSheet(ABA_CONFIG);
    const d = op.data || {};
    const rows = [['chave', 'valor']].concat(['nome', 'whatsapp', 'pix'].map(function (k) { return [k, String(d[k] == null ? '' : d[k]).slice(0, 300)]; }));
    sh.clearContents();
    const r = sh.getRange(1, 1, rows.length, 2);
    r.setNumberFormat('@');
    r.setValues(rows);
    return;
  }
  if (op.op === 'delfoto') { apagarFoto_(op.id); return; }
  const campos = CAMPOS[op.col];
  if (!campos) throw 'coleção inválida';
  const id = String(op.id || '');
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw 'id inválido';
  const sh = ss.getSheetByName(ABAS[op.col]);
  if (!sh) throw 'aba não encontrada: ' + ABAS[op.col];
  const linha = acharLinha_(sh, id);
  if (op.op === 'set') gravarLinha_(sh, campos, id, op.data || {}, linha);
  else if (op.op === 'del') { if (linha) sh.deleteRow(linha); }
  else throw 'operação inválida';
}

function acharLinha_(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const ids = sh.getRange(2, 1, n, 1).getDisplayValues();
  for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}

function gravarLinha_(sh, campos, id, data, linha) {
  const vals = campos.map(function (c) { return c === 'id' ? String(id) : paraCelula_(c, data[c]); });
  const fmts = campos.map(function (c) { return NUMEROS.indexOf(c) >= 0 ? FMT_DINHEIRO : '@'; });
  const r = linha || (sh.getLastRow() + 1);
  const rg = sh.getRange(r, 1, 1, campos.length);
  rg.setNumberFormats([fmts]);
  rg.setValues([vals]);
}

function paraCelula_(c, v) {
  if (v === undefined || v === null) return NUMEROS.indexOf(c) >= 0 ? 0 : '';
  if (NUMEROS.indexOf(c) >= 0) { const n = Number(v); return isFinite(n) ? n : 0; }
  if (JSONS.indexOf(c) >= 0) return JSON.stringify(Array.isArray(v) ? v.slice(-60) : []);
  return String(v).slice(0, 5000);
}

/* ---------- fotos (Google Drive) ---------- */
function foto_(b) {
  if (!b.b64 || typeof b.b64 !== 'string' || b.b64.length > 15000000) return { ok: false, erro: 'foto' };
  const blob = Utilities.newBlob(Utilities.base64Decode(b.b64), 'image/jpeg', 'peca_' + Date.now() + '.jpg');
  const f = pasta_().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: f.getId() };
}

function pasta_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PASTA');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* recria abaixo */ } }
  const p = DriveApp.createFolder(PASTA);
  props.setProperty('PASTA', p.getId());
  return p;
}

function apagarFoto_(id) {
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(String(id))) return;
  try {
    const f = DriveApp.getFileById(id);
    const pid = pasta_().getId();
    const ps = f.getParents();
    while (ps.hasNext()) { if (ps.next().getId() === pid) { f.setTrashed(true); return; } }
  } catch (err) { /* já apagada */ }
}
