import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
// empty-src imgs on home
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  const bad = await page.evaluate(() => [...document.images].filter(i => !i.currentSrc || !i.complete || i.naturalWidth === 0).map(i => ({ src: i.getAttribute('src'), currentSrc: i.currentSrc, cls: i.className.slice(0,80), parent: i.parentElement?.outerHTML.slice(0,200) })));
  console.log('BAD IMGS HOME:', JSON.stringify(bad, null, 1));
  await ctx.close();
}
// 768 overflow: find elements wider than viewport
{
  const ctx = await browser.newContext({ viewport: { width: 768, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  const wide = await page.evaluate(() => {
    const vw = window.innerWidth; const out = [];
    document.querySelectorAll('*').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 || r.left < -1) {
        out.push({ tag: el.tagName, cls: (el.className?.toString() || '').slice(0, 120), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) });
      }
    });
    return out.slice(0, 25);
  });
  console.log('WIDE @768:', JSON.stringify(wide, null, 1));
  await ctx.close();
}
await browser.close();
