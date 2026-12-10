import { firefox } from 'playwright-core';
import fs from 'node:fs';
const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots/v4';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
async function newPage(width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url() + ' :: HTTP ' + r.status()); });
  return { ctx, page, errors, failed };
}
async function shot(page, name) { await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false }); console.log('SHOT', name); }

// Desktop home (full page, 2 shots: top + scrolled)
{
  const { ctx, page, errors, failed } = await newPage(1440, 900);
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2500);
  await shot(page, 'home-1440-top');
  await page.evaluate(() => window.scrollTo(0, 1400));
  await page.waitForTimeout(1200);
  await shot(page, 'home-1440-bento');
  await page.evaluate(() => window.scrollTo(0, 3200));
  await page.waitForTimeout(1200);
  await shot(page, 'home-1440-mid');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await shot(page, 'home-1440-bottom');
  const audit = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    imgs: [...document.images].map(i => ({ src: i.currentSrc.slice(-60), ok: i.complete && i.naturalWidth > 0 })),
  }));
  console.log('HOME audit overflow:', audit.overflow, 'scrollW:', audit.scrollW, 'innerW:', audit.innerW);
  console.log('HOME broken imgs:', audit.imgs.filter(i => !i.ok));
  console.log('HOME console errors:', errors, 'failed reqs:', failed);
  await ctx.close();
}
// Category in-out + article dior at 1440
{
  const { ctx, page, errors, failed } = await newPage(1440, 900);
  await page.goto(BASE + '/category/in-out/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  await shot(page, 'category-in-out-1440');
  await page.goto(BASE + '/dior-fall-2027-trinity-college/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  await shot(page, 'article-dior-1440-top');
  await page.evaluate(() => window.scrollTo(0, 2400));
  await page.waitForTimeout(1200);
  await shot(page, 'article-dior-1440-mid');
  console.log('ARTICLE errors:', errors, 'failed:', failed);
  await ctx.close();
}
// Tablet home
{
  const { ctx, page, errors, failed } = await newPage(768, 900);
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  await shot(page, 'home-768-top');
  const audit = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > window.innerWidth, scrollW: document.documentElement.scrollWidth }));
  console.log('768 overflow:', JSON.stringify(audit), 'errors:', errors, 'failed:', failed);
  await ctx.close();
}
// Mobile: header, open menu, search popup
{
  const { ctx, page, errors, failed } = await newPage(390, 844);
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  await shot(page, 'home-390-top');
  const audit = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > window.innerWidth, scrollW: document.documentElement.scrollWidth }));
  console.log('390 overflow:', JSON.stringify(audit));
  // open mobile menu
  await page.click('button[aria-label="Menu"]');
  await page.waitForTimeout(900);
  await shot(page, 'mobile-menu-390');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  // open search popup
  await page.locator('header button[aria-label="Rechercher"]').last().click();
  await page.waitForTimeout(600);
  await page.fill('input[type="search"]', 'dior');
  await page.waitForTimeout(800);
  await shot(page, 'search-popup-390');
  console.log('MOBILE errors:', errors, 'failed:', failed);
  await ctx.close();
}
// Desktop search popup
{
  const { ctx, page, errors, failed } = await newPage(1440, 900);
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(1500);
  await page.locator('header button[aria-label="Rechercher"]').first().click();
  await page.waitForTimeout(600);
  await page.fill('input[type="search"]', 'beaute');
  await page.waitForTimeout(800);
  await shot(page, 'search-popup-1440');
  console.log('SEARCH errors:', errors, 'failed:', failed);
  await ctx.close();
}
await browser.close();
console.log('DONE');
