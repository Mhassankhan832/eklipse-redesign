// EKLIPSE v2 QA (full) — headed Firefox under Xvfb, forced WebGL (software GL).
// Server must be up on http://localhost:3107
import { firefox } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots';
fs.mkdirSync(SHOTS, { recursive: true });
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const log = (...a) => console.log(...a);
const results = {};
const safe = async (label, fn) => { try { await fn(); } catch (e) { log(`!! ${label} FAILED:`, e.message.slice(0, 300)); results[label] = { error: e.message.slice(0, 300) }; } };

const browser = await firefox.launch({
  executablePath: FX, headless: false, args: ['--no-sandbox'],
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'webgl.enable-webgl2': true, 'layers.acceleration.force-enabled': true, 'gfx.webrender.software': true },
  env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
});

async function newPage(width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('requestfailed', (r) => failed.push(r.url() + ' :: ' + (r.failure()?.errorText || '')));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url() + ' :: HTTP ' + r.status()); });
  return { ctx, page, errors, failed };
}
async function goto(page, path, wait = 2000) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(wait);
}
async function shot(page, name) { await page.screenshot({ path: `${SHOTS}/${name}.png` }); log('SHOT', name); }

// ---------- DOM checks + screenshots at 3 widths ----------
for (const w of [1440, 768, 390]) {
  await safe(`dom-${w}`, async () => {
    const { ctx, page, errors, failed } = await newPage(w);
    try {
      await goto(page, '/');
      const audit = await page.evaluate(() => {
        const out = { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          imgs: 0, noAlt: [], emptyAlt: 0, gradients: [], gold: [],
          canvas: !!document.querySelector('canvas'),
          canvasInHero: !!document.querySelector('section canvas'),
          navText: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '),
          htmlLang: document.documentElement.lang,
          bodyTextLen: document.body.innerText.length,
          h1: (document.querySelector('main h1')?.innerText || '').slice(0, 120) };
        document.querySelectorAll('img').forEach((im) => {
          out.imgs++;
          if (!im.hasAttribute('alt')) out.noAlt.push(im.src.slice(-70));
          else if (im.getAttribute('alt') === '') out.emptyAlt++;
        });
        document.querySelectorAll('*').forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.backgroundImage && cs.backgroundImage.includes('gradient'))
            out.gradients.push(el.tagName + ' :: ' + String(el.className || '').slice(0, 90));
          const col = (cs.color + ' ' + cs.backgroundColor + ' ' + cs.borderColor).toLowerCase();
          if (col.includes('c9a227') || col.includes('rgb(201, 162, 39)'))
            out.gold.push(el.tagName + ' :: ' + String(el.className || '').slice(0, 90));
        });
        return out;
      });
      log(`DOM home-${w}: overflow=${audit.overflow} scrollW=${audit.scrollW} imgs=${audit.imgs} noAlt=${audit.noAlt.length} emptyAlt=${audit.emptyAlt} gradients=${audit.gradients.length} gold=${audit.gold.length} canvas=${audit.canvas} heroCanvas=${audit.canvasInHero} lang=${audit.htmlLang} textLen=${audit.bodyTextLen}`);
      log(`  NAV: ${JSON.stringify(audit.navText)} | H1: ${JSON.stringify(audit.h1)}`);
      if (audit.noAlt.length) log('  NO ALT:', JSON.stringify(audit.noAlt.slice(0, 8)));
      if (audit.gradients.length) log('  GRADIENTS:', JSON.stringify(audit.gradients.slice(0, 8)));
      if (w === 1440) {
        const perf = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const lcp = performance.getEntriesByType('largest-contentful-paint');
          const paints = performance.getEntriesByType('paint');
          return {
            domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
            loadMs: nav ? Math.round(nav.loadEventEnd) : null,
            lcpMs: lcp.length ? Math.round(lcp[lcp.length - 1].startTime) : null,
            firstPaintMs: paints.find(p => p.name === 'first-paint') ? Math.round(paints.find(p => p.name === 'first-paint').startTime) : null,
            fcpMs: paints.find(p => p.name === 'first-contentful-paint') ? Math.round(paints.find(p => p.name === 'first-contentful-paint').startTime) : null,
          };
        });
        log('PERF home-1440:', JSON.stringify(perf));
        results.perf = perf;
      }
      await shot(page, `home-${w}-top`);
      await page.evaluate(() => window.scrollTo(0, 1400));
      await page.waitForTimeout(1000);
      await shot(page, `home-${w}-mid`);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(1000);
      await shot(page, `home-${w}-footer`);
      results[`home-${w}`] = { overflow: audit.overflow, scrollW: audit.scrollW, imgs: audit.imgs, noAlt: audit.noAlt.length, emptyAlt: audit.emptyAlt, gradients: audit.gradients.length, gold: audit.gold.length, canvas: audit.canvas, lang: audit.htmlLang, consoleErrors: errors, failedRequests: failed };
      log(`CONSOLE home-${w}: ${errors.length}`, errors.slice(0, 5));
      log(`FAILED-REQ home-${w}: ${failed.length}`, failed.slice(0, 5));
      await goto(page, '/category/beaute/');
      await shot(page, `category-beaute-${w}-top`);
      const catAudit = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, overflow: document.documentElement.scrollWidth > window.innerWidth }));
      log(`DOM category-${w}: overflow=${catAudit.overflow} scrollW=${catAudit.scrollW}`);
      await goto(page, '/dior-fall-2027-trinity-college/');
      await shot(page, `article-dior-${w}-top`);
      const artAudit = await page.evaluate(() => {
        const bodyEl = [...document.querySelectorAll('main *')].find(e => /article-body/i.test(String(e.className || '')));
        const rect = bodyEl ? bodyEl.getBoundingClientRect() : null;
        return { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          bodyWidthPx: rect ? Math.round(rect.width) : null };
      });
      log(`DOM article-${w}: overflow=${artAudit.overflow} bodyWidthPx=${artAudit.bodyWidthPx}`);
      if (w === 1440) results.articleBodyWidth1440 = artAudit.bodyWidthPx;
      if (w === 390) results.articleBodyWidth390 = artAudit.bodyWidthPx;
      await page.evaluate(() => window.scrollTo(0, 1800));
      await page.waitForTimeout(1000);
      await shot(page, `article-dior-${w}-mid`);
      const resp = await page.goto(BASE + '/this-slug-does-not-exist-xyz/', { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(1200);
      const nf = await page.evaluate(() => document.body.innerText.slice(0, 200));
      log(`UNKNOWN SLUG: httpStatus=${resp.status()} text=${JSON.stringify(nf.slice(0, 120))}`);
      results.unknownSlug = { status: resp.status() };
    } finally { await ctx.close(); }
  });
}

// ---------- Dior nits ----------
await safe('dior-nits', async () => {
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/dior-fall-2027-trinity-college/');
    const txt = await page.evaluate(() => document.body.innerText);
    const webpLines = txt.split('\n').filter(l => /\.webp/i.test(l));
    const credits = (txt.match(/Crédits\s*:\s*Getty Images/g) || []).length;
    const gettyTotal = (txt.match(/Getty Images/g) || []).length;
    // where does the 2nd credits line appear?
    const idxs = [...txt.matchAll(/Crédits\s*:\s*Getty Images/g)].map(m => txt.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\n/g, ' | '));
    log(`DIOR NITS: .webp lines=${webpLines.length} creditsExact=${credits} gettyTotal=${gettyTotal}`);
    log('  credits contexts:', JSON.stringify(idxs));
    results.diorNits = { webpLines: webpLines.length, credits, gettyTotal, idxs };
  } finally { await ctx.close(); }
});

// ---------- EN/FR toggle ----------
await safe('i18n', async () => {
  const { ctx, page, errors } = await newPage(1440);
  try {
    await goto(page, '/');
    const before = await page.evaluate(() => ({ lang: document.documentElement.lang,
      h1: (document.querySelector('main h1')?.innerText || '').slice(0, 80),
      nav: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' ') }));
    log('I18N before:', JSON.stringify(before));
    log('I18N EN buttons:', await page.locator('header button', { hasText: 'EN' }).count());
    await page.locator('header button', { hasText: 'EN' }).first().click({ timeout: 10000 });
    await page.waitForTimeout(1500);
    const afterEN = await page.evaluate(() => ({ lang: document.documentElement.lang,
      h1: (document.querySelector('main h1')?.innerText || '').slice(0, 80),
      nav: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' ') }));
    log('I18N after EN:', JSON.stringify(afterEN));
    await shot(page, 'home-en-1440-top');
    await page.locator('header button', { hasText: 'FR' }).first().click({ timeout: 10000 });
    await page.waitForTimeout(1500);
    const afterFR = await page.evaluate(() => document.documentElement.lang);
    log('I18N after FR back: lang =', afterFR);
    results.i18n = { before, afterEN, afterFR, consoleErrors: errors };
  } finally { await ctx.close(); }
});

// ---------- Mobile menu ----------
await safe('mobile-menu', async () => {
  const { ctx, page, errors } = await newPage(390);
  try {
    await goto(page, '/');
    const burgerCount = await page.locator('header button[aria-expanded]').count();
    log('MENU burger count:', burgerCount);
    await page.locator('header button[aria-expanded]').first().click({ timeout: 10000 });
    await page.waitForTimeout(900);
    const expanded = await page.locator('header button[aria-expanded]').first().getAttribute('aria-expanded');
    const dialogVisible = await page.locator('[role="dialog"]').isVisible().catch(() => false);
    const menuText = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); return d ? d.innerText.slice(0, 300) : ''; });
    log(`MENU open: aria-expanded=${expanded} dialogVisible=${dialogVisible} text=${JSON.stringify(menuText)}`);
    await shot(page, 'mobile-menu-open-390');
    const closeBtn = page.locator('[role="dialog"] button[aria-label]').first();
    if (await closeBtn.count()) { await closeBtn.click({ timeout: 5000 }).catch(() => {}); await page.waitForTimeout(700); }
    const afterClose = await page.locator('[role="dialog"]').count();
    log('MENU close: dialog count =', afterClose);
    results.mobileMenu = { burgerCount, expanded, dialogVisible, afterClose, consoleErrors: errors };
  } finally { await ctx.close(); }
});

// ---------- Search ----------
await safe('search', async () => {
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/search/?q=Dior');
    const diorLinks = await page.locator('main a[href^="/"]').count();
    const diorText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 300) || '');
    log(`SEARCH "Dior": links=${diorLinks} text=${JSON.stringify(diorText.slice(0, 200))}`);
    await shot(page, 'search-dior-1440');
    await goto(page, '/search/?q=zzzzznomatch');
    const emptyText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 400) || '');
    log(`SEARCH nonsense: ${JSON.stringify(emptyText)}`);
    await shot(page, 'search-empty-1440');
    results.search = { diorLinks, diorText: diorText.slice(0, 200), emptyText };
  } finally { await ctx.close(); }
});

// ---------- Newsletter ----------
await safe('newsletter', async () => {
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/');
    await page.evaluate(() => { const el = [...document.querySelectorAll('form')].find(f => /newsletter|email/i.test(f.innerHTML)); if (el) el.scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(800);
    const formCount = await page.locator('form:has(input[type="email"])').count();
    log('NEWSLETTER email forms:', formCount);
    const form = page.locator('form:has(input[type="email"])').first();
    const input = form.locator('input[type="email"]').first();
    await input.fill('not-an-email');
    await form.locator('button[type="submit"]').first().click({ timeout: 5000 });
    await page.waitForTimeout(1200);
    const afterInvalid = await page.evaluate(() => document.body.innerText.match(/[^.\n]{0,60}(invalid|valide|erreur|error|incorrect)[^.\n]{0,60}/gi)?.slice(0, 4) || []);
    log('NEWSLETTER invalid feedback:', JSON.stringify(afterInvalid));
    await shot(page, 'newsletter-invalid-1440');
    await input.fill('qa-test-eklipse@example.com');
    await form.locator('button[type="submit"]').first().click({ timeout: 5000 });
    await page.waitForTimeout(1500);
    const afterValid = await page.evaluate(() => document.body.innerText.match(/[^.\n]{0,60}(merci|thank|subscribed|inscrit|welcome|bienvenue|success)[^.\n]{0,60}/gi)?.slice(0, 4) || []);
    log('NEWSLETTER valid feedback:', JSON.stringify(afterValid));
    await shot(page, 'newsletter-valid-1440');
    results.newsletter = { formCount, afterInvalid, afterValid };
  } finally { await ctx.close(); }
});

await browser.close();
log('DONE-FULL');
log(JSON.stringify(results, null, 1));
