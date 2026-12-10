// Probe 2: search by typing, empty-alt inventory, spotlight gradient detail.
import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({
  executablePath: FX, headless: false, args: ['--no-sandbox'],
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'webgl.enable-webgl2': true, 'layers.acceleration.force-enabled': true, 'gfx.webrender.software': true },
  env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

// empty-alt inventory + spotlight gradient on homepage
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2500);
const inv = await page.evaluate(() => {
  const empty = [...document.querySelectorAll('img')].filter(im => im.getAttribute('alt') === '')
    .map(im => ({ src: im.src.split('/').slice(-2).join('/'), cls: String(im.className).slice(0, 60), parent: im.parentElement?.tagName + '.' + String(im.parentElement?.className || '').slice(0, 60) }));
  const spot = [...document.querySelectorAll('.spotlight')].slice(0, 2).map(el => getComputedStyle(el).backgroundImage.slice(0, 160));
  const spotCount = document.querySelectorAll('.spotlight').length;
  return { empty, emptyCount: empty.length, spot, spotCount };
});
console.log('EMPTY-ALT:', JSON.stringify(inv, null, 1));

// search by typing
await page.goto(BASE + '/search/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1500);
await page.locator('#search-input').fill('Dior');
await page.waitForTimeout(1200);
const dior = await page.evaluate(() => ({
  status: document.querySelector('[role="status"]')?.innerText || '',
  cards: document.querySelectorAll('main a[href^="/"], main article').length,
  cardLinks: [...document.querySelectorAll('main a')].map(a => a.getAttribute('href')).filter(h => h && h.startsWith('/') && h.length > 2).slice(0, 8),
  bodyHasDior: document.querySelector('main')?.innerText.includes('Dior'),
}));
console.log('SEARCH type "Dior":', JSON.stringify(dior, null, 1));
await page.screenshot({ path: '/home/hatch/workspace/eklipse-redesign/qa-screenshots/search-dior-typed-1440.png' });
await page.locator('#search-input').fill('zzzzznomatch');
await page.waitForTimeout(1200);
const empty = await page.evaluate(() => ({
  status: document.querySelector('[role="status"]')?.innerText || '',
  cards: document.querySelectorAll('main article').length,
}));
console.log('SEARCH type nonsense:', JSON.stringify(empty));
await page.screenshot({ path: '/home/hatch/workspace/eklipse-redesign/qa-screenshots/search-empty-typed-1440.png' });
console.log('PAGEERRORS:', JSON.stringify(errors));
await browser.close();
console.log('PROBE2 DONE');
