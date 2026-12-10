// FIX verification — EKLIPSE v2 QA fixes 1-5.
// Part A: headless Firefox, WebGL forced OFF (the ship-blocker repro).
// Part B: headed Firefox under Xvfb, forced software GL (normal path).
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

// ---------- PART A: no WebGL ----------
await safe('no-webgl-home', async () => {
  const browser = await firefox.launch({
    executablePath: FX, headless: true, args: ['--no-sandbox'],
    firefoxUserPrefs: { 'webgl.disabled': true, 'webgl.force-enabled': false, 'webgl.enable-webgl2': false },
  });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    const webgl = await page.evaluate(() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch { return false; }
    });
    log('NOWEBGL probe: page-level WebGL available =', webgl);
    await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(4000);
    const audit = await page.evaluate(() => {
      const txt = document.body.innerText || '';
      const h1 = document.querySelector('main h1')?.innerText || '';
      const header = !!document.querySelector('header');
      const cssDisc = (() => {
        const els = [...document.querySelectorAll('section [aria-hidden="true"] div')];
        const d = els.find((e) => getComputedStyle(e).borderRadius === '50%' || getComputedStyle(e).borderRadius.startsWith('50%'));
        if (!d) return null;
        const r = d.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) };
      })();
      return {
        header, h1: h1.slice(0, 100), bodyTextLen: txt.length,
        couldntLoad: /couldn't load/i.test(txt),
        canvas: !!document.querySelector('section canvas'),
        cssDisc,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        imgs: document.querySelectorAll('img').length,
        emptyAlt: [...document.querySelectorAll('img')].filter((im) => im.getAttribute('alt') === '').length,
      };
    });
    log('NOWEBGL home-1440:', JSON.stringify(audit));
    log('NOWEBGL console errors:', errors.length, JSON.stringify(errors.slice(0, 5)));
    await page.screenshot({ path: `${SHOTS}/fix-nowe bgl-home-1440.png`.replace(' ', '-') });
    results.noWebgl = { ...audit, consoleErrors: errors };
    await ctx.close();
  } finally { await browser.close(); }
});

// ---------- PART B: headed, software GL ----------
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
async function goto(page, path, wait = 2500) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(wait);
}

for (const w of [1440, 768, 390]) {
  await safe(`dom-${w}`, async () => {
    const { ctx, page, errors, failed } = await newPage(w);
    try {
      await goto(page, '/');
      const audit = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
        imgs: document.querySelectorAll('img').length,
        emptyAlt: [...document.querySelectorAll('img')].filter((im) => im.getAttribute('alt') === '').length,
        noAlt: [...document.querySelectorAll('img')].filter((im) => !im.hasAttribute('alt')).length,
        canvas: !!document.querySelector('section canvas'),
        h1: (document.querySelector('main h1')?.innerText || '').slice(0, 90),
        bodyTextLen: (document.body.innerText || '').length,
      }));
      log(`DOM home-${w}:`, JSON.stringify(audit));
      log(`CONSOLE home-${w}: ${errors.length}`, JSON.stringify(errors.slice(0, 5)));
      log(`FAILED-REQ home-${w}: ${failed.length}`, JSON.stringify(failed.slice(0, 5)));
      await page.screenshot({ path: `${SHOTS}/fix-home-${w}-top.png` });
      results[`home-${w}`] = { ...audit, consoleErrors: errors, failedRequests: failed };
    } finally { await ctx.close(); }
  });
}

// EN mode 1440 hero screenshot (fix 4 check in EN)
await safe('en-1440', async () => {
  const { ctx, page, errors } = await newPage(1440);
  try {
    await goto(page, '/');
    await page.locator('header button', { hasText: 'EN' }).first().click({ timeout: 10000 });
    await page.waitForTimeout(2000);
    const h1 = await page.evaluate(() => (document.querySelector('main h1')?.innerText || '').slice(0, 90));
    log('EN-1440 H1:', JSON.stringify(h1), '| lang =', await page.evaluate(() => document.documentElement.lang));
    await page.screenshot({ path: `${SHOTS}/fix-home-en-1440-top.png` });
    log('CONSOLE en-1440:', errors.length, JSON.stringify(errors.slice(0, 3)));
    results.en1440 = { h1, consoleErrors: errors };
  } finally { await ctx.close(); }
});

// Dior nits on rendered text (fix 2)
await safe('dior-nits', async () => {
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/dior-fall-2027-trinity-college/');
    const txt = await page.evaluate(() => document.body.innerText);
    const webpLines = txt.split('\n').filter((l) => /\.webp/i.test(l));
    const credits = (txt.match(/Crédits\s*:\s*Getty Images/g) || []).length;
    const idxs = [...txt.matchAll(/Crédits\s*:\s*Getty Images/g)].map((m) => txt.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\n/g, ' | '));
    log(`DIOR NITS: .webp lines=${webpLines.length} creditsExact=${credits}`);
    log('  credits contexts:', JSON.stringify(idxs));
    results.diorNits = { webpLines: webpLines.length, credits, idxs };
  } finally { await ctx.close(); }
});

// Search ?q= on load (fix 5)
await safe('search-q', async () => {
  const { ctx, page } = await newPage(1440);
  try {
    await goto(page, '/search/?q=Dior');
    const res = await page.evaluate(() => {
      const main = document.querySelector('main')?.innerText || '';
      const input = document.querySelector('#search-input');
      return { inputValue: input ? input.value : null, statusLine: (main.match(/\d+ résultat.*/) || [null])[0], cards: document.querySelectorAll('main article').length, snippet: main.slice(0, 200) };
    });
    log('SEARCH ?q=Dior on load:', JSON.stringify(res));
    await page.screenshot({ path: `${SHOTS}/fix-search-dior-1440.png` });
    await goto(page, '/search/?q=zzzzznomatch');
    const empty = await page.evaluate(() => (document.querySelector('main')?.innerText || '').slice(0, 200));
    log('SEARCH nonsense:', JSON.stringify(empty));
    results.searchQ = res;
  } finally { await ctx.close(); }
});

await browser.close();
fs.writeFileSync('/home/hatch/workspace/eklipse-redesign/qa-tools/fix-verify-results.json', JSON.stringify(results, null, 2));
log('DONE — results in qa-tools/fix-verify-results.json');
