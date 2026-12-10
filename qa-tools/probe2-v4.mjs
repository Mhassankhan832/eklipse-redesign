import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 768, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2000);
const offenders = await page.evaluate(() => {
  const vw = window.innerWidth;
  const out = [];
  const isClipped = (el) => {
    let p = el.parentElement;
    while (p) {
      const o = getComputedStyle(p);
      if (o.overflowX === 'hidden' || o.overflowX === 'clip' || o.overflow === 'hidden') return true;
      p = p.parentElement;
    }
    return false;
  };
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 0.5 && !isClipped(el)) {
      out.push({ tag: el.tagName, cls: (el.className?.toString() || '').slice(0, 140), right: Math.round(r.right), w: Math.round(r.width) });
    }
  });
  return out.slice(0, 20);
});
console.log('RIGHT OFFENDERS @768:', JSON.stringify(offenders, null, 1));
console.log('scrollW:', await page.evaluate(() => document.documentElement.scrollWidth));
await browser.close();
