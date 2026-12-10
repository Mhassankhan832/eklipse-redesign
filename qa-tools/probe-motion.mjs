import { firefox } from 'playwright-core';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto('http://localhost:3107/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const out = {};
  // ticker: find element whose text contains a marquee item twice (duplicated content)
  const all = [...document.querySelectorAll('div')];
  const ticker = all.find(d => d.textContent.includes('Golden Globes 2027') && d.querySelectorAll('*').length < 40 && d.children.length <= 2);
  out.ticker = ticker ? { cls: ticker.className.slice(0, 200), html: ticker.outerHTML.slice(0, 600) } : null;
  // animated elements: any element with a CSS animation running
  const animated = all.filter(d => { const a = getComputedStyle(d).animationName; return a && a !== 'none'; }).slice(0, 8)
    .map(d => ({ tag: d.tagName, cls: String(d.className).slice(0, 120), anim: getComputedStyle(d).animationName, transform: getComputedStyle(d).transform }));
  out.animated = animated;
  // fixed divs (progress bar candidate)
  out.fixed = all.filter(d => getComputedStyle(d).position === 'fixed').map(d => ({ cls: String(d.className).slice(0, 120), h: d.getBoundingClientRect().height, w: Math.round(d.getBoundingClientRect().width), top: Math.round(d.getBoundingClientRect().top), transform: getComputedStyle(d).transform.slice(0, 60) }));
  // h1 inner spans (TextAnimate splits words)
  const h1 = document.querySelector('h1');
  out.h1spans = h1 ? [...h1.querySelectorAll('span')].slice(0, 6).map(s => ({ opacity: getComputedStyle(s).opacity, transform: getComputedStyle(s).transform.slice(0, 50), text: s.textContent })) : null;
  return out;
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
