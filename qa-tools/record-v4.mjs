// EKLIPSE v4 QA — motion proof: screen recording + quantitative animation checks.
// Records ~40s of homepage scrolling to video, and measures in-page motion:
//  - TextAnimate headline: opacity/transform changes shortly after load
//  - Marquee ticker: track translateX changes over 3s while page is idle
//  - ScrollProgress bar: width/scaleX grows with scroll
//  - BlurFade sections: opacity 0 -> 1 as they enter the viewport
import { firefox } from 'playwright-core';
import fs from 'node:fs';
const BASE = 'http://localhost:3107';
const REC = '/home/hatch/workspace/eklipse-redesign/qa-recordings/v4';
const FRAMES = '/home/hatch/workspace/eklipse-redesign/qa-screenshots/v4/motion';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
fs.mkdirSync(REC, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: REC, size: { width: 1440, height: 900 } },
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

// 1. Headline reveal: sample the hero h1 opacity/transform right after load, then 2s later.
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
const h1a = await page.evaluate(() => {
  const h = document.querySelector('h1');
  if (!h) return null;
  const cs = getComputedStyle(h);
  return { opacity: cs.opacity, transform: cs.transform, text: h.textContent.slice(0, 40) };
});
await page.waitForTimeout(2500);
const h1b = await page.evaluate(() => {
  const h = document.querySelector('h1');
  const cs = getComputedStyle(h);
  return { opacity: cs.opacity, transform: cs.transform };
});
console.log('HEADLINE at load:', JSON.stringify(h1a));
console.log('HEADLINE after 2.5s:', JSON.stringify(h1b));

// 2. Marquee: the ticker track translateX at t0 and t+3s (page idle, no scrolling).
const mq = async () => page.evaluate(() => {
  const el = document.querySelector('[data-slot="marquee"], .marquee, [class*="marquee"]');
  if (!el) return null;
  // Magic UI Marquee renders an inner flex div that animates via CSS keyframes.
  const inner = el.querySelector('div');
  const cs = inner ? getComputedStyle(inner) : null;
  return { transform: cs ? cs.transform : null, animationName: cs ? cs.animationName : null };
});
const m0 = await mq();
await page.waitForTimeout(3000);
const m1 = await mq();
console.log('MARQUEE t0:', JSON.stringify(m0));
console.log('MARQUEE t+3s:', JSON.stringify(m1));

// 3. ScrollProgress: bar width at top vs mid-page.
const prog = async () => page.evaluate(() => {
  const bars = [...document.querySelectorAll('div')].filter(d => {
    const cs = getComputedStyle(d);
    return d.getBoundingClientRect().height <= 4 && d.getBoundingClientRect().top <= 1 && d.getBoundingClientRect().width > 0 && cs.position === 'fixed';
  });
  return bars.map(b => Math.round(b.getBoundingClientRect().width));
});
console.log('PROGRESS at top:', JSON.stringify(await prog()));
await page.evaluate(() => window.scrollTo(0, 1400));
await page.waitForTimeout(1200);
console.log('PROGRESS at y=1400:', JSON.stringify(await prog()));
await page.screenshot({ path: `${FRAMES}/motion-mid-1400.png` });

// 4. BlurFade: pick a below-fold section heading, check opacity before/after reveal.
const bf = async () => page.evaluate(() => {
  const els = [...document.querySelectorAll('h2')].map(h => {
    const r = h.getBoundingClientRect();
    return { text: h.textContent.slice(0, 30), top: Math.round(r.top), opacity: getComputedStyle(h).opacity };
  });
  return els;
});
console.log('H2 states mid-page:', JSON.stringify(await bf()));

// 5. Video: slow wheel scroll top -> bottom -> top (~40s total).
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(1500);
const total = await page.evaluate(() => document.body.scrollHeight);
console.log('page height:', total);
for (let done = 0; done < 30; done++) {
  await page.mouse.wheel(0, 420);
  await page.waitForTimeout(450);
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y > total - 1000) break;
}
await page.waitForTimeout(1500);
await page.screenshot({ path: `${FRAMES}/motion-bottom.png` });
for (let done = 0; done < 30; done++) {
  await page.mouse.wheel(0, -500);
  await page.waitForTimeout(400);
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y <= 0) break;
}
await page.waitForTimeout(1000);
console.log('ERRORS:', JSON.stringify(errors));
await ctx.close();
await browser.close();
console.log('RECORD DONE');
