// EKLIPSE v2 QA — Firefox via playwright-core, cached browser.
// Server must be up on http://localhost:3107
import { firefox } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots';
const REC = '/home/hatch/workspace/eklipse-redesign/qa-recordings';
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(REC, { recursive: true });

const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const log = (...a) => console.log(...a);
const results = {};

const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });

async function newPage(width, height = 900, videoDir = null) {
  const opts = { viewport: { width, height }, deviceScaleFactor: 1 };
  if (videoDir) opts.recordVideo = { dir: videoDir, size: { width, height } };
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('requestfailed', (r) => failed.push(r.url() + ' :: ' + (r.failure()?.errorText || '')));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url() + ' :: HTTP ' + r.status()); });
  return { ctx, page, errors, failed };
}
async function goto(page, path, wait = 1500) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(wait);
}
async function shot(page, name) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  log('SHOT', name);
}

// ---------- 3. DOM checks at 3 widths ----------
for (const w of [1440, 768, 390]) {
  const { ctx, page, errors, failed } = await newPage(w);
  try {
    await goto(page, '/');
    const audit = await page.evaluate(() => {
      const out = { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        imgs: 0, noAlt: [], emptyAlt: 0, gradients: [], gold: [],
        heroCanvas: !!document.querySelector('canvas'),
        heroSectionCanvas: !!document.querySelector('section canvas, header canvas, [class*=hero] canvas, main canvas'),
        navText: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '),
        htmlLang: document.documentElement.lang,
        canvasCount: document.querySelectorAll('canvas').length };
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
        if (col.includes('c9a227') || col.includes('rgb(201, 162, 39)') || /\bgold\b/.test(String(el.className || '').toLowerCase()))
          out.gold.push(el.tagName + ' :: ' + String(el.className || '').slice(0, 90));
      });
      return out;
    });
    log(`DOM home-${w}: overflow=${audit.overflow} scrollW=${audit.scrollW} innerW=${audit.innerW} imgs=${audit.imgs} noAlt=${audit.noAlt.length} emptyAlt=${audit.emptyAlt} gradients=${audit.gradients.length} goldHits=${audit.gold.length} canvas=${audit.heroCanvas} canvasCount=${audit.canvasCount} lang=${audit.htmlLang}`);
    log(`  NAV: ${JSON.stringify(audit.navText)}`);
    if (audit.noAlt.length) log('  NO ALT:', JSON.stringify(audit.noAlt.slice(0, 8)));
    if (audit.gradients.length) log('  GRADIENTS:', JSON.stringify(audit.gradients.slice(0, 8)));
    if (audit.gold.length) log('  GOLD:', JSON.stringify(audit.gold.slice(0, 8)));
    // LCP-ish perf on homepage (1440 only)
    if (w === 1440) {
      const perf = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const lcp = performance.getEntriesByType('largest-contentful-paint');
        const paints = performance.getEntriesByType('paint');
        const res = performance.getEntriesByType('resource').filter(r => r.name.includes('three') || r.name.includes('eclipse') || r.name.includes('hero'));
        return {
          domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          load: nav ? Math.round(nav.loadEventEnd) : null,
          lcpMs: lcp.length ? Math.round(lcp[lcp.length - 1].startTime) : null,
          firstPaint: paints.find(p => p.name === 'first-paint')?.startTime ?? null,
          firstContentfulPaint: paints.find(p => p.name === 'first-contentful-paint')?.startTime ?? null,
          heroResources: res.map(r => r.name.split('/').pop() + ' @' + Math.round(r.startTime) + 'ms'),
        };
      });
      log('PERF home-1440:', JSON.stringify(perf));
      results.perf = perf;
      // canvas lazy-load: does canvas exist at first paint? check timing of canvas appearance
      const canvasTiming = await page.evaluate(async () => {
        const t0 = performance.now();
        const has = !!document.querySelector('canvas');
        return { hasCanvasAtAudit: has, nowMs: Math.round(t0) };
      });
      log('CANVAS timing:', JSON.stringify(canvasTiming));
    }
    await shot(page, `home-${w}-top`);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(1000);
    await shot(page, `home-${w}-mid`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    await shot(page, `home-${w}-footer`);
    results[`home-${w}`] = { audit: { overflow: audit.overflow, scrollW: audit.scrollW, innerW: audit.innerW, imgs: audit.imgs, noAlt: audit.noAlt.length, emptyAlt: audit.emptyAlt, gradients: audit.gradients.length, gold: audit.gold.length, canvas: audit.heroCanvas }, consoleErrors: errors, failedRequests: failed };
    log(`CONSOLE home-${w}: ${errors.length}`, errors.slice(0, 5));
    log(`FAILED-REQ home-${w}: ${failed.length}`, failed.slice(0, 5));
    // category page
    await goto(page, '/category/beaute/');
    await shot(page, `category-beaute-${w}-top`);
    const catAudit = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, overflow: document.documentElement.scrollWidth > window.innerWidth }));
    log(`DOM category-${w}: overflow=${catAudit.overflow} scrollW=${catAudit.scrollW}`);
    // article page
    await goto(page, '/dior-fall-2027-trinity-college/');
    await shot(page, `article-dior-${w}-top`);
    const artAudit = await page.evaluate(() => {
      const body = document.querySelector('article') || document.querySelector('main');
      const bodyEl = [...document.querySelectorAll('main *')].find(e => /prose|article-body|articleBody/i.test(String(e.className || '')));
      const rect = bodyEl ? bodyEl.getBoundingClientRect() : null;
      return { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        bodyWidthPx: rect ? Math.round(rect.width) : null,
        bodyClass: bodyEl ? String(bodyEl.className).slice(0, 120) : null };
    });
    log(`DOM article-${w}: overflow=${artAudit.overflow} bodyWidthPx=${artAudit.bodyWidthPx} bodyClass=${artAudit.bodyClass}`);
    if (w === 1440) results.articleBodyWidth1440 = artAudit;
    await page.evaluate(() => window.scrollTo(0, 1800));
    await page.waitForTimeout(1000);
    await shot(page, `article-dior-${w}-mid`);
    // unknown slug
    const resp = await page.goto(BASE + '/this-slug-does-not-exist-xyz/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1200);
    const notFoundText = await page.evaluate(() => document.body.innerText.slice(0, 600));
    log(`UNKNOWN SLUG: httpStatus=${resp.status()} visibleText=${JSON.stringify(notFoundText)}`);
    results.unknownSlug = { status: resp.status(), text: notFoundText };
  } finally { await ctx.close(); }
}

// ---------- 4. Dior content nits (rendered text) ----------
{
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/dior-fall-2027-trinity-college/');
    const txt = await page.evaluate(() => document.body.innerText);
    const webpLines = txt.split('\n').filter(l => /\.webp/i.test(l));
    const credits = (txt.match(/Crédits\s*:\s*Getty Images/g) || []).length;
    const creditsLoose = (txt.match(/Getty Images/g) || []).length;
    log(`DIOR NITS: bare .webp lines=${webpLines.length} ${JSON.stringify(webpLines.slice(0, 5))}`);
    log(`DIOR NITS: "Crédits : Getty Images" count=${credits} | "Getty Images" total=${creditsLoose}`);
    results.diorNits = { webpLines, credits, creditsLoose };
  } finally { await ctx.close(); }
}

// ---------- 5a. EN/FR toggle ----------
{
  const { ctx, page, errors } = await newPage(1440);
  try {
    await goto(page, '/');
    const lang0 = await page.evaluate(() => document.documentElement.lang);
    const h0 = await page.evaluate(() => (document.querySelector('main h1, main h2')?.textContent || '').trim());
    const nav0 = await page.evaluate(() => (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '));
    log(`I18N before: lang=${lang0} firstHeading=${JSON.stringify(h0)} nav=${JSON.stringify(nav0)}`);
    const enBtn = page.locator('header button', { hasText: 'EN' }).first();
    log('I18N EN button count:', await page.locator('header button', { hasText: 'EN' }).count());
    await enBtn.click();
    await page.waitForTimeout(1200);
    const lang1 = await page.evaluate(() => document.documentElement.lang);
    const h1 = await page.evaluate(() => (document.querySelector('main h1, main h2')?.textContent || '').trim());
    const nav1 = await page.evaluate(() => (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '));
    log(`I18N after EN: lang=${lang1} firstHeading=${JSON.stringify(h1)} nav=${JSON.stringify(nav1)}`);
    await shot(page, 'home-en-1440-top');
    const frBtn = page.locator('header button', { hasText: 'FR' }).first();
    await frBtn.click();
    await page.waitForTimeout(1200);
    const lang2 = await page.evaluate(() => document.documentElement.lang);
    log(`I18N after FR back: lang=${lang2}`);
    results.i18n = { before: { lang: lang0, h: h0, nav: nav0 }, afterEN: { lang: lang1, h: h1, nav: nav1 }, afterFR: lang2, consoleErrors: errors };
  } finally { await ctx.close(); }
}

// ---------- 5b. Mobile menu 390 ----------
{
  const { ctx, page, errors } = await newPage(390);
  try {
    await goto(page, '/');
    const burgerCount = await page.locator('header button[aria-expanded]').count();
    log('MENU burger count:', burgerCount);
    await page.locator('header button[aria-expanded]').first().click();
    await page.waitForTimeout(900);
    const expanded = await page.locator('header button[aria-expanded]').first().getAttribute('aria-expanded');
    const dialogVisible = await page.locator('[role="dialog"]').isVisible().catch(() => false);
    const menuText = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      return d ? d.innerText.slice(0, 400) : document.body.innerText.slice(0, 200);
    });
    log(`MENU open: aria-expanded=${expanded} dialogVisible=${dialogVisible} text=${JSON.stringify(menuText)}`);
    await shot(page, 'mobile-menu-open-390');
    // close
    const closeBtn = page.locator('[role="dialog"] button[aria-label]').first();
    if (await closeBtn.count()) { await closeBtn.click(); await page.waitForTimeout(700); }
    const afterClose = await page.locator('[role="dialog"]').count();
    log('MENU close: dialog count after close =', afterClose, '| aria-expanded =', await page.locator('header button[aria-expanded]').first().getAttribute('aria-expanded'));
    results.mobileMenu = { burgerCount, expanded, dialogVisible, afterClose, consoleErrors: errors };
  } finally { await ctx.close(); }
}

// ---------- 5c. Search ----------
{
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/search/?q=Dior');
    const diorText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 600) || '');
    const diorLinks = await page.locator('main a[href^="/"]').count();
    log(`SEARCH "Dior": resultLinks=${diorLinks} text=${JSON.stringify(diorText.slice(0, 300))}`);
    await shot(page, 'search-dior-1440');
    await goto(page, '/search/?q=zzzzznomatch');
    const emptyText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 500) || '');
    log(`SEARCH nonsense: text=${JSON.stringify(emptyText)}`);
    await shot(page, 'search-empty-1440');
    results.search = { diorLinks, diorText: diorText.slice(0, 300), emptyText };
  } finally { await ctx.close(); }
}

// ---------- 5d. Newsletter ----------
{
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/');
    // scroll to newsletter
    await page.evaluate(() => {
      const el = [...document.querySelectorAll('form')].find(f => /newsletter|email/i.test(f.innerHTML));
      if (el) el.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(800);
    const form = page.locator('form', { has: page.locator('input[type="email"]') }).first();
    const formCount = await page.locator('form:has(input[type="email"])').count();
    log('NEWSLETTER email forms:', formCount);
    const input = form.locator('input[type="email"]').first();
    await input.fill('not-an-email');
    await form.locator('button[type="submit"], button').last().click();
    await page.waitForTimeout(1000);
    const afterInvalid = await page.evaluate(() => document.body.innerText.match(/[^.\n]{0,80}(invalid|valide|erreur|error|incorrect)[^.\n]{0,80}/gi)?.slice(0, 4) || []);
    log('NEWSLETTER invalid email feedback:', JSON.stringify(afterInvalid));
    await shot(page, 'newsletter-invalid-1440');
    await input.fill('qa-test-eklipse@example.com');
    await form.locator('button[type="submit"], button').last().click();
    await page.waitForTimeout(1500);
    const afterValid = await page.evaluate(() => document.body.innerText.match(/[^.\n]{0,80}(merci|thank|subscribed|inscrit|welcome|bienvenue|success)[^.\n]{0,80}/gi)?.slice(0, 4) || []);
    log('NEWSLETTER valid email feedback:', JSON.stringify(afterValid));
    await shot(page, 'newsletter-valid-1440');
    results.newsletter = { formCount, afterInvalid, afterValid };
  } finally { await ctx.close(); }
}

await browser.close();
log('DONE-MAIN');
log(JSON.stringify(results, null, 1));
