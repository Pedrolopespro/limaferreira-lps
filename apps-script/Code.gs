/**
 * Recebe os leads das LPs do Lima Ferreira Advogados e grava na planilha.
 *
 * COMO USAR (resumo — passo a passo completo no README.md):
 *  1. Abra a planilha > Extensões > Apps Script e cole este arquivo inteiro.
 *  2. Implantar > Nova implantação > App da Web
 *       Executar como: Eu  |  Quem pode acessar: Qualquer pessoa
 *  3. Copie a URL terminada em /exec para guia-inventario/config.js.
 *
 * O script grava sempre na PRIMEIRA aba da planilha e cria o cabeçalho sozinho.
 * Funciona para várias LPs: a coluna "Página" diz de qual LP veio cada lead.
 */

var HEADERS = [
  'Data/Hora', 'Nome', 'WhatsApp', 'Abrir conversa', 'Página',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'
];

var MAX_BODY = 5000;     // bytes aceitos por envio
var DEDUPE_SECONDS = 600; // janela para ignorar reenvios do mesmo id

/** Teste rápido: abrir a URL /exec no navegador deve mostrar {"ok":true,...}. */
function doGet() {
  return json_({ ok: true, service: 'leads-lima-ferreira' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // evita duas linhas gravadas na mesma posição

    var raw = (e && e.postData && e.postData.contents) || '';
    if (!raw || raw.length > MAX_BODY) throw new Error('Requisição inválida');

    var data = JSON.parse(raw);
    var lead = validate_(data);

    // Reenvio do mesmo formulário (ex.: retry do navegador): não duplica.
    var cache = CacheService.getScriptCache();
    var cacheKey = 'lead:' + lead.id;
    if (lead.id && cache.get(cacheKey)) return json_({ ok: true, duplicate: true });

    appendLead_(lead);
    if (lead.id) cache.put(cacheKey, '1', DEDUPE_SECONDS);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------

function validate_(data) {
  if (!data || typeof data !== 'object') throw new Error('Dados inválidos');

  var name = clean_(data.name, 100);
  if (name.length < 2) throw new Error('Nome inválido');

  var digits = normalizePhone_(data.whatsapp);
  if (!digits) throw new Error('WhatsApp inválido');

  var id = String(data.id || '');
  if (id && !/^[A-Za-z0-9_-]{8,64}$/.test(id)) id = '';

  return {
    id: id,
    name: name,
    digits: digits,
    page: clean_(data.lp, 60),
    utm_source: clean_(data.utm_source, 120),
    utm_medium: clean_(data.utm_medium, 120),
    utm_campaign: clean_(data.utm_campaign, 120),
    utm_content: clean_(data.utm_content, 120)
  };
}

/** Texto simples: sem quebras de linha, com tamanho máximo. */
function clean_(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Devolve só dígitos (DDD + número) ou '' se não for um telefone brasileiro válido. */
function normalizePhone_(value) {
  var d = String(value == null ? '' : value).replace(/\D/g, '').replace(/^0+/, '');
  if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
  if (!/^[1-9][1-9]\d{8,9}$/.test(d)) return '';
  if (d.length === 11 && d.charAt(2) !== '9') return '';
  return d;
}

function formatPhone_(d) {
  var cut = d.length === 11 ? 7 : 6;
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, cut) + '-' + d.slice(cut);
}

function appendLead_(lead) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setValues([HEADERS])
      .setFontWeight('bold')
      .setBackground('#1E5C7F')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }

  var row = sheet.getLastRow() + 1;

  sheet.getRange(row, 1).setValue(new Date()).setNumberFormat('dd/MM/yyyy HH:mm:ss');

  // Formato "texto simples" ANTES de gravar: impede que um nome como
  // "=IMPORTXML(...)" seja executado como fórmula (injeção de fórmula).
  sheet.getRange(row, 2, 1, 2).setNumberFormat('@').setValues([[lead.name, formatPhone_(lead.digits)]]);

  // Link clicável (texto formatado, não fórmula): funciona em qualquer idioma
  // da planilha. A URL é montada só com dígitos já validados.
  var link = SpreadsheetApp.newRichTextValue()
    .setText('Abrir conversa')
    .setLinkUrl('https://wa.me/55' + lead.digits)
    .build();
  sheet.getRange(row, 4).setRichTextValue(link);

  sheet.getRange(row, 5, 1, 5).setNumberFormat('@').setValues([[
    lead.page, lead.utm_source, lead.utm_medium, lead.utm_campaign, lead.utm_content
  ]]);
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
