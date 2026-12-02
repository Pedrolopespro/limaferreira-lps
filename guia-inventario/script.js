/**
 * LP Guia do Inventário — captura de lead.
 * Fluxo: valida nome + WhatsApp -> envia para o Google Apps Script
 * (que grava na planilha) -> libera o botão de download do PDF.
 */
(function () {
  'use strict';

  var CONFIG = window.LP_CONFIG || {};
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  var TIMEOUT_MS = 12000;

  var form = document.getElementById('lead-form');
  var formView = document.getElementById('form-view');
  var successView = document.getElementById('success-view');
  var nameInput = document.getElementById('name');
  var phoneInput = document.getElementById('whatsapp');
  var consentInput = document.getElementById('consent');
  var honeypot = document.getElementById('website');
  var submitBtn = document.getElementById('submit-btn');
  var formError = document.getElementById('form-error');
  var downloadBtn = document.getElementById('download-btn');
  var whatsappBtn = document.getElementById('whatsapp-btn');

  // ---------- Utilidades ----------

  function onlyDigits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  /** Remove 0 à esquerda e o DDI 55 quando o número vem colado com +55. */
  function normalizeDigits(value) {
    var d = onlyDigits(value).replace(/^0+/, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    return d.slice(0, 11);
  }

  /** Celular BR: DDD + 9 + 8 dígitos. Fixo: DDD + 8 dígitos. */
  function isValidPhone(d) {
    if (!/^[1-9][1-9]\d{8,9}$/.test(d)) return false;
    return d.length === 10 || d.charAt(2) === '9';
  }

  function formatPhone(d) {
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    var rest = d.slice(2);
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + rest;
    var cut = d.length > 10 ? 5 : 4;
    return '(' + d.slice(0, 2) + ') ' + rest.slice(0, cut) + '-' + rest.slice(cut);
  }

  function newId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function isLocalEnv() {
    return location.protocol === 'file:' ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1';
  }

  function readUtms() {
    var out = {};
    var params;
    try { params = new URLSearchParams(location.search); } catch (e) { return out; }
    UTM_KEYS.forEach(function (key) {
      var v = params.get(key);
      if (v) out[key] = v.slice(0, 120);
    });
    return out;
  }

  // ---------- Erros de campo ----------

  function setFieldError(input, message) {
    var box = document.getElementById(input.id + '-error');
    if (!box) return;
    if (message) {
      box.textContent = message;
      box.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      box.textContent = '';
      box.hidden = true;
      input.removeAttribute('aria-invalid');
    }
  }

  function setFormError(message) {
    formError.textContent = message || '';
    formError.hidden = !message;
  }

  function validate() {
    var name = nameInput.value.trim().replace(/\s+/g, ' ');
    var digits = normalizeDigits(phoneInput.value);
    var firstInvalid = null;

    if (name.length < 2 || !/\p{L}{2,}/u.test(name)) {
      setFieldError(nameInput, 'Informe seu nome.');
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, '');
    }

    if (!isValidPhone(digits)) {
      setFieldError(phoneInput, 'Informe um WhatsApp válido, com DDD. Ex.: (11) 91234-5678');
      firstInvalid = firstInvalid || phoneInput;
    } else {
      setFieldError(phoneInput, '');
    }

    if (!consentInput.checked) {
      setFieldError(consentInput, 'Para receber o guia, é preciso concordar com o contato.');
      firstInvalid = firstInvalid || consentInput;
    } else {
      setFieldError(consentInput, '');
    }

    return { name: name, digits: digits, firstInvalid: firstInvalid };
  }

  // ---------- Máscara do WhatsApp ----------

  var lastDigits = '';
  phoneInput.addEventListener('input', function (e) {
    var d = normalizeDigits(phoneInput.value);
    // Apagar só a pontuação (ex.: "-") não muda os dígitos: remove o último.
    if (e.inputType && e.inputType.indexOf('delete') === 0 && d === lastDigits) {
      d = d.slice(0, -1);
    }
    lastDigits = d;
    phoneInput.value = formatPhone(d);
    if (phoneInput.getAttribute('aria-invalid')) setFieldError(phoneInput, '');
  });

  nameInput.addEventListener('input', function () {
    if (nameInput.getAttribute('aria-invalid')) setFieldError(nameInput, '');
  });
  consentInput.addEventListener('change', function () {
    if (consentInput.checked) setFieldError(consentInput, '');
  });

  // ---------- Envio ----------

  function fetchWithTimeout(url, options) {
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT_MS) : null;
    if (controller) options.signal = controller.signal;
    return fetch(url, options).finally(function () { if (timer) clearTimeout(timer); });
  }

  function ServerRejected(message) {
    this.name = 'ServerRejected';
    this.message = message;
  }
  ServerRejected.prototype = Object.create(Error.prototype);

  /**
   * Envia o lead ao Apps Script.
   * 1) Tenta ler a resposta (text/plain evita o preflight de CORS).
   * 2) Se a resposta não puder ser lida (CORS/rede), reenvia em modo no-cors.
   *    O mesmo "id" no payload impede linhas duplicadas na planilha.
   */
  async function sendLead(payload) {
    var url = CONFIG.APPS_SCRIPT_URL;

    if (!url) {
      if (isLocalEnv()) {
        console.info('[LP] APPS_SCRIPT_URL vazia: envio simulado (só em ambiente local).', payload);
        return;
      }
      throw new Error('APPS_SCRIPT_URL não configurada em config.js');
    }

    var body = JSON.stringify(payload);
    var headers = { 'Content-Type': 'text/plain;charset=utf-8' };

    try {
      var res = await fetchWithTimeout(url, { method: 'POST', headers: headers, body: body });
      var data = await res.json();
      if (data && data.ok) return;
      throw new ServerRejected((data && data.error) || 'Resposta inválida do servidor');
    } catch (err) {
      if (err instanceof ServerRejected) throw err;
      await fetchWithTimeout(url, { method: 'POST', mode: 'no-cors', headers: headers, body: body });
    }
  }

  // ---------- Medição (sem dados pessoais) ----------

  function track() {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', lp: CONFIG.LP_ID });
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { lp: CONFIG.LP_ID });
    } catch (e) { /* medição nunca pode quebrar o fluxo */ }
  }

  // ---------- Estados da tela ----------

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('is-loading', loading);
    submitBtn.querySelector('.btn__label').textContent = loading ? 'Enviando' : 'Liberar meu guia';
  }

  function showSuccess(name) {
    document.getElementById('success-name').textContent = name.split(' ')[0];
    formView.hidden = true;
    successView.hidden = false;

    var title = document.getElementById('success-title');
    title.scrollIntoView({ block: 'center' });
    title.focus({ preventScroll: true });
  }

  function setupDownloads() {
    downloadBtn.setAttribute('href', CONFIG.PDF_PATH || 'assets/guia-inventario.pdf');
    if (CONFIG.PDF_FILENAME) downloadBtn.setAttribute('download', CONFIG.PDF_FILENAME);

    var number = onlyDigits(CONFIG.WHATSAPP_NUMBER);
    if (number) {
      var text = encodeURIComponent(CONFIG.WHATSAPP_MESSAGE || '');
      whatsappBtn.setAttribute('href', 'https://wa.me/' + number + (text ? '?text=' + text : ''));
      whatsappBtn.hidden = false;
    }
  }

  // ---------- Submit ----------

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    setFormError('');

    var result = validate();
    if (result.firstInvalid) {
      result.firstInvalid.focus();
      return;
    }

    // Robô preencheu o campo-isca: finge sucesso e não envia nada.
    if (honeypot.value) {
      showSuccess(result.name);
      return;
    }

    var payload = {
      id: newId(),
      lp: CONFIG.LP_ID || 'lp',
      name: result.name,
      whatsapp: result.digits
    };
    var utms = readUtms();
    Object.keys(utms).forEach(function (k) { payload[k] = utms[k]; });

    setLoading(true);
    try {
      await sendLead(payload);
      track();
      showSuccess(result.name);
    } catch (err) {
      console.error('[LP] Falha ao enviar o lead:', err);
      setFormError('Não foi possível enviar agora. Confira sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  });

  // ---------- Links "Quero receber o guia" ----------

  Array.prototype.forEach.call(document.querySelectorAll('[data-scroll-to-form]'), function (link) {
    link.addEventListener('click', function () {
      // O navegador rola até #formulario; depois levamos o foco ao primeiro campo.
      setTimeout(function () {
        if (!formView.hidden) nameInput.focus({ preventScroll: true });
      }, 450);
    });
  });

  setupDownloads();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
