import { firefox } from 'playwright-core';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });

// --- A. TextAnimate headline: sample word spans DURING load ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3107/', { waitUntil: 'commit', timeout: 45000 });
  const samples = [];
  for (let i = 0; i < 10; i++) {
    const s = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      if (!h1) return 'no-h1';
      const spans = [...h1.querySelectorAll('span')].filter(s => s.textContent.trim());
      if (!spans.length) return 'no-spans';
      const first = spans[0], last = spans[spans.length - 1];
      return `first:${getComputedStyle(first).opacity}/${getComputedStyle(first).transform.slice(0,30)} last:${getComputedStyle(last).opacity}/${getComputedStyle(last).transform.slice(0,30)}`;
    });
    samples.push(s);
    await page.waitForTimeout(300);
  }
  console.log('HEADLINE reveal samples (300ms apart from commit):');
  samples.forEach((s, i) => console.log(' ', i * 300 + 'ms', s));
  // Marquee translateX twice, 3s apart, page idle at top
  const mq = () => page.evaluate(() => {
    const el = document.querySelector('.animate-marquee');
    return el ? getComputedStyle(el).transform : null;
  });
  const a = await mq(); await page.waitForTimeout(3000); const b = await mq();
  console.log('MARQUEE translateX t0:', a, ' t+3s:', b, ' MOVED:', a !== b);
  // BlurFade: below-fold h2 wrapper opacity at load (scroll 0) vs after scrolling it into view
  const bf = () => page.evaluate(() => {
    const h = [...document.querySelectorAll('h2')].find(x => x.textContent.includes('Gastronomie'));
    if (!h) return null;
    let el = h, chain = [];
    while (el && el !== document.body) { chain.push({ tag: el.tagName, cls: String(el.className).slice(0,80), op: getComputedStyle(el).opacity, tf: getComputedStyle(el).transform.slice(0,40) }); el = el.parentElement; }
    return chain.slice(0, 4);
  });
  console.log('BLURFADE Gastronomie h2 ancestors at scroll 0:', JSON.stringify(await bf(), null, 1));
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.waitForTimeout(1500);
  console.log('BLURFADE Gastronomie h2 ancestors after scroll into view:', JSON.stringify(await bf(), null, 1));
  await ctx.close();
}
// --- B. ScrollProgress on the Dior article ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3107/dior-fall-2027-trinity-college/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(1000);
  const bar = () => page.evaluate(() => {
    const els = [...document.querySelectorAll('div')].filter(d => {
      const r = d.getBoundingClientRect();
      return r.height <= 5 && r.top <= 2 && r.width > 50;
    }).map(d => ({ cls: String(d.className).slice(0,100), w: Math.round(d.getBoundingClientRect().width), tf: getComputedStyle(d).transform.slice(0,60) }));
    return els;
  });
  console.log('ARTICLE progress bar at top:', JSON.stringify(await bar()));
  await page.evaluate(() => window.scrollTo(0, 2400));
  await page.waitForTimeout(1000);
  console.log('ARTICLE progress bar at y=2400:', JSON.stringify(await bar()));
  await ctx.close();
}
await browser.close();
console.log('DONE');
