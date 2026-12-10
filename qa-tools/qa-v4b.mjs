import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots/v4';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2200);
await page.evaluate(() => window.scrollTo(0, 1400));
await page.waitForTimeout(1200);
await page.screenshot({ path: `${SHOTS}/home-1440-bento.png` });
console.log('SHOT bento re-check');
// drop cap check on dior
await page.goto(BASE + '/dior-fall-2027-trinity-college/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1500);
const dc = await page.evaluate(() => {
  const el = document.querySelector('.article-body > div > p:first-of-type, .article-body > p:first-of-type');
  if (!el) return 'no first p found';
  const cs = getComputedStyle(el, '::first-letter');
  return { fontSize: cs.fontSize, fontFamily: cs.fontFamily.slice(0, 40), color: cs.color, float: cs.cssFloat };
});
console.log('DROP CAP:', JSON.stringify(dc));
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(800);
await page.screenshot({ path: `${SHOTS}/article-dior-1440-top.png` });
console.log('SHOT article top re-check');
await browser.close();
console.log('DONE');
