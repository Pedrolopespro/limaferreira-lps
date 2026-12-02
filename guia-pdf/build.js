/**
 * Gera o PDF do guia "Inventário na prática" (formato celular, 390 × 844 px).
 *
 *   npm install        (uma vez: instala o Playwright)
 *   npx playwright install chromium   (uma vez)
 *   npm run build
 *
 * Saídas:
 *   ../guia-inventario/assets/guia-inventario.pdf   PDF entregue na LP
 *   ../guia-inventario/assets/capa-guia.jpg         imagem da capa usada na LP
 *
 * O script MEDE cada página e falha se algum texto ultrapassar a área útil,
 * para que não saia PDF com erro de diagramação.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { meta, pages, tocGroups } = require('./content');

const ROOT = __dirname;
const OUT_PDF = path.join(ROOT, '..', 'guia-inventario', 'assets', 'guia-inventario.pdf');
const OUT_COVER = path.join(ROOT, '..', 'guia-inventario', 'assets', 'capa-guia.jpg');
const BUILD_DIR = path.join(ROOT, 'build');
const HTML = path.join(BUILD_DIR, 'guia.html');
const BRAND = '../../brand';

/* ------------------------------ utilidades ------------------------------ */

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escapa, aplica **negrito** e evita quebras feias ("R$ 100", "a casa"). */
function rich(s) {
  let t = esc(s);
  t = t.replace(/R\$ /g, 'R$ ');
  t = t.replace(/(?<=^|[\s(])([aeoAEOé]) /g, '$1 '); // palavras de 1 letra não ficam sozinhas no fim da linha
  return t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

const pad = (n) => String(n).padStart(2, '0');
const TOTAL = pages.length;
const numberOf = (id) => {
  const i = pages.findIndex((p) => p.id === id);
  if (i < 0) throw new Error(`Página inexistente: ${id}`);
  return i + 1;
};
const rangeLabel = (ids) => {
  const nums = ids.map(numberOf);
  const a = Math.min(...nums), b = Math.max(...nums);
  return a === b ? pad(a) : `${pad(a)}–${pad(b)}`;
};

const ICON = {
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
};

/* ------------------------------ componentes ------------------------------ */

const band = (kicker, title) => `
  <header class="band">
    <span class="pill">${esc(kicker)}</span>
    <h1>${esc(title)}</h1>
    <img class="band__mark" src="${BRAND}/icone-branco.png" alt="">
  </header>`;

const help = (text) => `
  <aside class="help">
    <p class="help__label">Como o Lima Ferreira pode ajudar</p>
    <p class="help__text">${rich(text)}</p>
    <a class="btn" href="${meta.whatsappUrl}">${ICON.chat}<span>Falar pelo WhatsApp</span></a>
  </aside>`;

const foot = (n, dark = false) => `
  <footer class="foot">
    <img class="foot__logo" src="${BRAND}/${dark ? 'logo-horizontal-branco' : 'logo-horizontal'}.png" alt="Lima Ferreira Advogados">
    <span class="foot__pg"><b>${pad(n)}</b> / ${pad(TOTAL)}</span>
    <div class="foot__bar"><i style="width:${((n / TOTAL) * 100).toFixed(2)}%"></i></div>
  </footer>`;

const section = (id, cls, inner) => `<section class="page ${cls}" id="pg-${id}">${inner}</section>`;

const viz = {
  fracao: () => `
    <div class="viz">
      ${['Casa', 'Carro'].map((n) => `
        <div class="viz__row"><span>${n}</span><div class="bar"><i style="width:25%"></i></div><b>25%</b></div>`).join('')}
      <div class="legend"><span>Parte do menor em cada bem</span></div>
    </div>`,
  dividas: () => `
    <div class="viz viz--debt">
      <div class="viz__row"><span>Bens</span><div class="bar"><i style="width:66.67%"></i></div></div>
      <div class="viz__row"><span>Dívidas</span><div class="bar"><i style="width:66.67%"></i><i class="gap" style="width:33.33%"></i></div></div>
      <div class="legend"><span>R$ 100 mil: bens usados para pagar</span><span class="sem">R$ 50 mil sem pagamento</span></div>
    </div>`,
};

/* ------------------------------ tipos de página ------------------------------ */

const render = {
  cover(p, n) {
    return section(p.id, 'cover', `
      <img class="cover__mark" src="${BRAND}/icone-branco.png" alt="">
      <img class="cover__logo" src="${BRAND}/logo-vertical-branco.png" alt="Lima Ferreira Advogados">
      <div class="cover__main">
        <span class="pill">Guia gratuito</span>
        <h1>Inventário<br><span>na prática</span></h1>
        <p class="cover__sub">${esc(meta.subtitulo)}</p>
        <div class="chips">${meta.chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
      </div>
      <p class="cover__foot">Material informativo · ${TOTAL} páginas para ler no celular<br>${esc(meta.autor)}</p>`);
  },

  toc(p, n) {
    const rows = tocGroups.map((g) => `
      <a href="#pg-${g.ids[0]}">
        <span class="toc__pg">${rangeLabel(g.ids)}</span>
        <span><span class="toc__t">${esc(g.t)}</span><br><span class="toc__d">${esc(g.d)}</span></span>
      </a>`).join('');
    return section(p.id, '', `${band('Neste guia', 'Sumário')}<nav class="toc">${rows}</nav>${foot(n)}`);
  },

  chapter(p, n) {
    const cards = p.sections.map((s, i) => `
      <article class="card">
        <div class="card__head">
          <span class="badge">${p.numbered ? i + 1 : ICON.chevron}</span>
          <h2>${esc(s.h)}</h2>
        </div>
        <p>${rich(s.p)}</p>
        ${s.visual ? viz[s.visual]() : ''}
      </article>`).join('');
    const stat = p.destaque
      ? `<div class="stat"><span class="stat__big">${esc(p.destaque.grande)}</span><span class="stat__txt">${rich(p.destaque.texto)}</span></div>`
      : '';
    return section(p.id, '', `${band(p.kicker, p.title)}
      <div class="body"><div class="stack">${cards}${stat}</div>${help(p.help)}</div>${foot(n)}`);
  },

  map(p, n) {
    const nodes = p.nodes.map((nd, i) => `
      <a class="node" href="#pg-${nd.to[0]}">
        <span class="node__n">${i + 1}</span>
        <span><span class="node__t">${esc(nd.t)}</span><br><span class="node__d">${esc(nd.d)}</span></span>
        <span class="node__pg">p. ${rangeLabel(nd.to)}</span>
      </a>`).join('');
    return section(p.id, '', `${band(p.kicker, p.title)}
      <div class="body"><p class="lead">${esc(p.intro)}</p><div class="timeline">${nodes}</div>${help(p.help)}</div>${foot(n)}`);
  },

  mistakes(p, n) {
    const items = p.items.map((it) => `
      <article class="mistake">
        <span class="badge">${ICON.x}</span>
        <div><h2>${esc(it.t)}</h2><p>${rich(it.p)}</p></div>
      </article>`).join('');
    return section(p.id, '', `${band(p.kicker, p.title)}
      <div class="body"><div class="stack">${items}</div>${help(p.help)}</div>${foot(n)}`);
  },

  glossary(p, n) {
    const terms = p.terms.map((t) => `<div class="term"><dt>${esc(t.t)}</dt><dd>${rich(t.d)}</dd></div>`).join('');
    return section(p.id, '', `${band(p.kicker, p.title)}
      <div class="body"><dl class="gloss">${terms}</dl></div>${foot(n)}`);
  },

  checklist(p, n) {
    const groups = p.groups.map((g, i) => `
      <article class="card">
        <div class="card__head"><span class="badge">${i + 1}</span><h2>${esc(g.h)}</h2></div>
        <ul class="chk">${g.items.map((it) => `<li>${rich(it)}</li>`).join('')}</ul>
      </article>`).join('');
    return section(p.id, '', `${band(p.kicker, p.title)}
      <div class="body"><div class="stack">${groups}</div>${help(p.help)}</div>${foot(n)}`);
  },

  closing(p, n) {
    const cards = p.sections.map((s, i) => `
      <article class="card">
        <div class="card__head"><span class="badge">${i + 1}</span><h2>${esc(s.h)}</h2></div>
        <p>${rich(s.p)}</p>
      </article>`).join('');
    const refs = p.refs.map(([t, u]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('');
    return section(p.id, 'dark', `
      <img class="mark" src="${BRAND}/icone-branco.png" alt="">
      <div class="top">
        <img src="${BRAND}/logo-horizontal-branco.png" alt="Lima Ferreira Advogados">
        <span class="pill">${esc(p.kicker)}</span>
        <h1>${esc(p.title)}</h1>
      </div>
      <div class="body">
        <div class="stack">${cards}</div>
        <div style="margin-top:auto">
          <p class="cta__txt">${rich(p.help)}</p>
          <a class="btn btn--big" href="${meta.whatsappUrl}">${ICON.chat}<span>Falar pelo WhatsApp</span></a>
        </div>
        <div class="refs"><h3>Referências oficiais</h3><ul>${refs}</ul><p class="aviso">${esc(p.aviso)}</p></div>
      </div>${foot(n, true)}`);
  },
};

/* ------------------------------ montagem ------------------------------ */

function buildHtml() {
  const body = pages.map((p, i) => {
    if (!render[p.type]) throw new Error(`Tipo de página desconhecido: ${p.type}`);
    return render[p.type](p, i + 1);
  }).join('\n');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${esc(meta.titulo)} | ${esc(meta.autor)}</title>
<link rel="stylesheet" href="../guia.css">
</head>
<body>
${body}
</body>
</html>`;
}

/** Mede cada página no navegador. Devolve problemas e folga (px) por página. */
async function measure(page) {
  return page.evaluate(() => {
    const DECOR = '.band__mark, .cover__mark, .mark';
    return [...document.querySelectorAll('.page')].map((pg) => {
      const pr = pg.getBoundingClientRect();
      const issues = [];
      let slack = null;

      // 1) nada pode passar da borda da página (exceto marcas decorativas)
      pg.querySelectorAll('*').forEach((el) => {
        if (el.closest(DECOR)) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.bottom > pr.bottom + 0.5) issues.push(`vaza embaixo: <${el.tagName.toLowerCase()} class="${el.className}">`);
        if (r.right > pr.right + 0.5 || r.left < pr.left - 0.5) issues.push(`vaza na lateral: <${el.tagName.toLowerCase()} class="${el.className}">`);
      });

      // 2) texto cortado dentro do próprio elemento
      pg.querySelectorAll('h1,h2,p,dd,dt,span,a').forEach((el) => {
        if (el.closest(DECOR)) return;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') issues.push(`texto cortado: ${el.textContent.trim().slice(0, 30)}`);
      });

      // 3) folga do corpo: espaço disponível menos o necessário
      const body = pg.querySelector('.body');
      if (body) {
        const avail = body.getBoundingClientRect().height;
        const prev = body.getAttribute('style') || '';
        body.style.flex = 'none';
        body.style.height = 'auto';
        const need = body.getBoundingClientRect().height;
        body.setAttribute('style', prev);
        slack = Math.round(avail - need);
        if (slack < 6) issues.push(`corpo apertado: folga ${slack}px`);
      }
      return { id: pg.id.replace('pg-', ''), issues, slack, fs: pg.style.getPropertyValue('--fs') };
    });
  });
}

(async () => {
  fs.mkdirSync(BUILD_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
  fs.writeFileSync(HTML, buildHtml(), 'utf8');

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.4 });
  const page = await ctx.newPage();
  await page.goto('file://' + HTML, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  // as fontes da marca precisam ter carregado de verdade
  const fonts = await page.evaluate(() => ({
    raleway: document.fonts.check('800 20px Raleway'),
    inter: document.fonts.check('400 14px Inter'),
  }));
  if (!fonts.raleway || !fonts.inter) throw new Error('Fontes Raleway/Inter não carregaram: ' + JSON.stringify(fonts));

  // cada página usa o maior tamanho de letra que cabe, deixando uma folga mínima
  await page.evaluate(() => {
    const SIZES = [15.3, 14.8, 14.3, 13.8];
    const MIN_SLACK = 30;
    const slackOf = (body) => {
      const avail = body.getBoundingClientRect().height;
      const prev = body.getAttribute('style') || '';
      body.style.flex = 'none'; body.style.height = 'auto';
      const need = body.getBoundingClientRect().height;
      body.setAttribute('style', prev);
      return avail - need;
    };
    document.querySelectorAll('.page').forEach((pg) => {
      const body = pg.querySelector('.body');
      if (!body || !pg.querySelector('.card')) return;
      for (const fs of SIZES) {
        pg.style.setProperty('--fs', fs + 'px');
        if (fs === SIZES[SIZES.length - 1] || slackOf(body) >= MIN_SLACK) break;
      }
    });
  });

  const report = await measure(page);
  console.log('\nPágina  folga(px)  situação');
  report.forEach((r, i) => console.log(`  ${pad(i + 1)}  ${String(r.slack ?? '-').padStart(8)}   ${r.issues.length ? r.issues.join(' | ') : 'ok'}  (${r.id})  ${r.fs ? r.fs : ''}`));
  const bad = report.filter((r) => r.issues.length);
  if (process.env.SHOTS) {            // depuração: uma imagem por página
    fs.mkdirSync(process.env.SHOTS, { recursive: true });
    for (let i = 0; i < pages.length; i++) {
      await page.locator('.page').nth(i).screenshot({ path: path.join(process.env.SHOTS, `p${pad(i + 1)}.png`) });
    }
  }
  if (bad.length && !process.env.FORCE) {
    await browser.close();
    console.error(`\nERRO: ${bad.length} página(s) com problema de diagramação. PDF não gerado.`);
    process.exit(1);
  }

  await page.pdf({ path: OUT_PDF, width: '390px', height: '844px', printBackground: true, preferCSSPageSize: true });
  await page.locator('#pg-capa').screenshot({ path: OUT_COVER, type: 'jpeg', quality: 88 });
  await browser.close();

  // metadados do PDF (título/autor); opcional, só se o pypdf existir
  try {
    execFileSync('python3', ['-c', `
import sys
from pypdf import PdfReader, PdfWriter
src, title, author = sys.argv[1:4]
w = PdfWriter(clone_from=PdfReader(src))
w.add_metadata({"/Title": title, "/Author": author, "/Subject": "Guia gratuito sobre inventário", "/Creator": author})
w.write(src)`, OUT_PDF, `${meta.titulo} | ${meta.autor}`, meta.autor], { stdio: 'ignore' });
  } catch (_) { /* sem pypdf: segue com os metadados padrão */ }

  const kb = Math.round(fs.statSync(OUT_PDF).size / 1024);
  console.log(`\nOK: ${path.relative(process.cwd(), OUT_PDF)} (${TOTAL} páginas, ${kb} KB)`);
})().catch((e) => { console.error(e); process.exit(1); });
