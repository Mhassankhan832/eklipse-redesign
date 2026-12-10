// EKLIPSE v3 QA — Firefox via playwright-core, cached browser.
// Server must be up on http://localhost:3107 (v3 build).
// Checks: routes, DOM audits at 1440/768/390, search popup, mobile header
// geometry, article image-below-body, /blog 404, newsletter/contact writes.
import { firefox } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots';
fs.mkdirSync(SHOTS, { recursive: true });

const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const log = (...a) => console.log(...a);
const results = {};

const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });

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
async function goto(page, path, wait = 1800) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(wait);
}
async function shot(page, name) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  log('SHOT', name);
}

async function homeAudit(w) {
  const { ctx, page, errors, failed } = await newPage(w);
  try {
    await goto(page, '/');
    const audit = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')];
      return {
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        imgCount: imgs.length,
        noAlt: imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.src.split('/').pop()),
        emptyAlt: imgs.filter((i) => i.getAttribute('alt') === '').map((i) => i.src.split('/').pop()),
        canvas: !!document.querySelector('canvas'),
        navText: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '),
        bodyTextHasBlog: /blog/i.test(document.querySelector('header')?.innerText || ''),
        h1: document.querySelector('h1')?.innerText || '',
        heroImg: document.querySelector('figure img')?.getAttribute('src') || '',
      };
    });
    results[`home-${w}`] = { ...audit, consoleErrors: errors, failedRequests: failed };
    log(`home-${w}`, JSON.stringify(results[`home-${w}`]));
    await shot(page, `v3-home-${w}`);
  } finally { await ctx.close(); }
}

for (const w of [1440, 768, 390]) await homeAudit(w);

// Category + article at 1440 and 390
for (const [path, name] of [['/category/beaute/', 'v3-category-beaute'], ['/dior-fall-2027-trinity-college/', 'v3-article-dior']]) {
  for (const w of [1440, 390]) {
    const { ctx, page, errors, failed } = await newPage(w);
    try {
      await goto(page, path);
      const audit = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        h1: document.querySelector('h1')?.innerText || '',
      }));
      results[`${name}-${w}`] = { ...audit, consoleErrors: errors, failedRequests: failed };
      log(`${name}-${w}`, JSON.stringify(results[`${name}-${w}`]));
      await shot(page, `${name}-${w}`);
    } finally { await ctx.close(); }
  }
}

// Article order check: body text must end above the featured figure
{
  const { ctx, page, errors, failed } = await newPage(1440);
  try {
    await goto(page, '/dior-fall-2027-trinity-college/');
    const order = await page.evaluate(() => {
      const body = document.querySelector('.article-body');
      // Featured figure = DIRECT child of <article> (in-body <figure>s live
      // inside .article-body and must not be picked up here).
      const fig = document.querySelector('article > figure');
      const header = document.querySelector('article header');
      if (!body || !fig || !header) return { body: !!body, fig: !!fig, header: !!header };
      const br = body.getBoundingClientRect(), fr = fig.getBoundingClientRect(), hr = header.getBoundingClientRect();
      return {
        headerTop: Math.round(hr.top + window.scrollY),
        bodyTop: Math.round(br.top + window.scrollY),
        bodyBottom: Math.round(br.bottom + window.scrollY),
        figTop: Math.round(fr.top + window.scrollY),
        imageBelowBody: fr.top > br.bottom,
        figAlt: fig.querySelector('img')?.getAttribute('alt') || '',
      };
    });
    results['article-order'] = { ...order, consoleErrors: errors, failedRequests: failed };
    log('article-order', JSON.stringify(results['article-order']));
  } finally { await ctx.close(); }
}

// Waldorf: new tower image + new alt
{
  const { ctx, page, errors, failed } = await newPage(1440);
  try {
    await goto(page, '/waldorf-astoria-rabat/');
    const w = await page.evaluate(() => {
      const img = document.querySelector('article > figure img');
      const inBodyPool = [...document.querySelectorAll('.article-body img')].some((i) =>
        (i.getAttribute('src') || '').includes('20453463'),
      );
      return {
        src: img?.getAttribute('src') || '',
        alt: img?.getAttribute('alt') || '',
        isPexels: (img?.getAttribute('src') || '').includes('pexels'),
        isPool: /20453463/.test(img?.getAttribute('src') || ''),
        inBodyPoolStillPresent: inBodyPool,
      };
    });
    results['waldorf'] = { ...w, consoleErrors: errors, failedRequests: failed };
    log('waldorf', JSON.stringify(results['waldorf']));
    await shot(page, 'v3-article-waldorf-1440');
  } finally { await ctx.close(); }
}

// Search popup: click header search icon, type, check results; screenshot open
{
  const { ctx, page, errors, failed } = await newPage(1440);
  try {
    await goto(page, '/');
    await page.locator('header button[aria-label="Rechercher"]:visible, header button[aria-label="Search"]:visible').first().click();
    await page.waitForTimeout(600);
    const modalVisible = await page.evaluate(() => !!document.querySelector('[role="dialog"][aria-label="Recherche"], [role="dialog"][aria-label="Search"]'));
    await page.fill('#search-modal-input', 'dior');
    await page.waitForTimeout(500);
    const res = await page.evaluate(() => ({
      count: document.querySelectorAll('[role="listbox"] a').length,
      firstText: document.querySelector('[role="listbox"] a')?.innerText || '',
      stillOnHome: window.location.pathname === '/',
    }));
    results['search-popup'] = { modalVisible, ...res, consoleErrors: errors, failedRequests: failed };
    log('search-popup', JSON.stringify(results['search-popup']));
    await shot(page, 'v3-search-popup-1440');
    // Esc closes
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    results['search-popup-esc'] = await page.evaluate(() => !document.querySelector('[role="dialog"]'));
    log('search-popup-esc closed:', results['search-popup-esc']);
  } finally { await ctx.close(); }
}

// Mobile header geometry at 390: hamburger left, logo centre, search right
{
  const { ctx, page, errors, failed } = await newPage(390);
  try {
    await goto(page, '/');
    const geo = await page.evaluate(() => {
      const header = document.querySelector('header');
      const btns = [...header.querySelectorAll('button')];
      const logo = header.querySelector('a[aria-label*="Eklipse"]');
      const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width) }; };
      const hamburger = btns.find((b) => b.getAttribute('aria-label') === 'Menu');
      const search = btns.find((b) => /Rechercher|Search/.test(b.getAttribute('aria-label') || ''));
      const headerText = header.innerText || '';
      return {
        hamburger: hamburger ? r(hamburger) : null,
        logo: logo ? r(logo) : null,
        search: search ? r(search) : null,
        viewportW: window.innerWidth,
        headerHasFR_EN: /\bFR\b/.test(headerText) && /\bEN\b/.test(headerText),
      };
    });
    results['mobile-header-390'] = { ...geo, consoleErrors: errors, failedRequests: failed };
    log('mobile-header-390', JSON.stringify(results['mobile-header-390']));
    await shot(page, 'v3-mobile-header-390');
    // Open menu: EN/FR must appear inside it
    await page.click('header button[aria-label="Menu"]');
    await page.waitForTimeout(700);
    const menuLang = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      return dlg ? { hasFR: /\bFR\b/.test(dlg.innerText), hasEN: /\bEN\b/.test(dlg.innerText), links: [...dlg.querySelectorAll('a')].map((a) => a.innerText.trim()).slice(0, 6) } : null;
    });
    results['mobile-menu-390'] = menuLang;
    log('mobile-menu-390', JSON.stringify(menuLang));
    await shot(page, 'v3-mobile-menu-390');
  } finally { await ctx.close(); }
}

// /blog must be a 404 page in the browser
{
  const { ctx, page, errors, failed } = await newPage(1440);
  try {
    await page.goto(BASE + '/blog/', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(1200);
    const t = await page.evaluate(() => document.body.innerText.slice(0, 200));
    results['blog-404'] = { bodyStart: t.replace(/\s+/g, ' '), url: page.url() };
    log('blog-404', JSON.stringify(results['blog-404']));
    await shot(page, 'v3-blog-404-1440');
  } finally { await ctx.close(); }
}

await browser.close();
fs.writeFileSync('/home/hatch/workspace/eklipse-redesign/qa-screenshots/v3-qa-results.json', JSON.stringify(results, null, 2));
log('DONE');
