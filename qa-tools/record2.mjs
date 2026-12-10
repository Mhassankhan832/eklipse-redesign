// EKLIPSE v2 QA — screen recording TAKE 2 (wheel scrolling so Lenis + ScrollTrigger respond).
import { firefox } from 'playwright-core';
import fs from 'node:fs';
const BASE = 'http://localhost:3107';
const REC = '/home/hatch/workspace/eklipse-redesign/qa-recordings';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({
  executablePath: FX, headless: false, args: ['--no-sandbox'],
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'webgl.enable-webgl2': true, 'layers.acceleration.force-enabled': true, 'gfx.webrender.software': true },
  env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: REC, size: { width: 1440, height: 900 } } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(3000); // hero + headline reveal
// pointer parallax: slow mouse sweep across the hero
await page.mouse.move(300, 400, { steps: 15 });
await page.waitForTimeout(500);
await page.mouse.move(1100, 300, { steps: 25 });
await page.waitForTimeout(700);
await page.mouse.move(720, 500, { steps: 15 });
await page.waitForTimeout(700);
// slow wheel scroll through the hero (eclipse phase 0 -> totality -> out), pausing
for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 130); await page.waitForTimeout(900); }
// continue through the rest of the page in gentle wheel steps
const total = await page.evaluate(() => document.body.scrollHeight);
console.log('page height:', total);
for (let done = 0; done < 26; done++) {
  await page.mouse.wheel(0, 420);
  await page.waitForTimeout(450);
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y > total - 1000) break;
}
await page.waitForTimeout(1500); // footer / newsletter in view
// scroll back to top to show the disc reversing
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
console.log('RECORD TAKE2 DONE');
