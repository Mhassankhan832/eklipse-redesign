import { firefox } from 'playwright-core';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto('http://localhost:3107/', { waitUntil: 'networkidle', timeout: 45000 });
const op = () => page.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find(x => x.textContent.includes('Gastronomie'));
  let el = h; while (el && getComputedStyle(el).opacity === '1') el = el.parentElement;
  return el ? { cls: String(el.className).slice(0,60), op: getComputedStyle(el).opacity, tf: getComputedStyle(el).transform.slice(0,40), top: Math.round(h.getBoundingClientRect().top) } : { op: '1-all', top: Math.round(h.getBoundingClientRect().top) };
});
console.log('Gastronomie wrapper at scroll 0:', JSON.stringify(await op()));
await page.evaluate(() => window.scrollTo(0, 4300));
await page.waitForTimeout(1500);
console.log('Gastronomie wrapper scrolled into view:', JSON.stringify(await op()));
await browser.close();
