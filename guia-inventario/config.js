/**
 * Configuração da LP "Guia do Inventário".
 * É o único arquivo que você precisa editar para colocar a página no ar.
 */
window.LP_CONFIG = {
  // URL do Web App do Google Apps Script (termina em /exec).
  // Veja o passo a passo no README.md. Enquanto estiver vazia, o envio só
  // é simulado quando a página é aberta em localhost / arquivo local.
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbyr4-OthZTUkJ8zN0UMxr3Dz5JyxOCyoL5QGzjwDiJ15lWH6NI99_QXQgLR5EnWLPLQEA/exec',

  // PDF entregue depois do cadastro (caminho relativo a esta pasta).
  PDF_PATH: 'assets/guia-inventario.pdf',
  PDF_FILENAME: 'Guia-do-Inventario-Lima-Ferreira-Advogados.pdf',

  // WhatsApp do escritório: DDI + DDD + número, só dígitos (ex.: 5511999998888).
  // Deixe vazio para esconder o botão "Falar no WhatsApp" da tela final.
  WHATSAPP_NUMBER: '5561998344706',
  WHATSAPP_MESSAGE: 'Olá! Baixei o guia do inventário e gostaria de tirar uma dúvida.',

  // Identificador desta LP (vai para a coluna "Página" da planilha).
  LP_ID: 'guia-inventario'
};
