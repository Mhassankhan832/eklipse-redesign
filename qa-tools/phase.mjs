// Disc-phase probe: wheel-scroll through the 150vh hero, screenshot at each stop.
import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({
  executablePath: FX, headless: false, args: ['--no-sandbox'],
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'webgl.enable-webgl2': true, 'layers.acceleration.force-enabled': true, 'gfx.webrender.software': true },
  env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(3000);
await page.mouse.move(720, 450);
await page.waitForTimeout(500);
for (let i = 0; i <= 5; i++) {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  await page.screenshot({ path: `${SHOTS}/disc-phase-${i}-y${y}.png` });
  console.log(`PHASE ${i}: scrollY=${y}`);
  if (i < 5) { await page.mouse.wheel(0, 500); await page.waitForTimeout(1200); }
}
// pointer parallax: same scrollY, move mouse top vs bottom, compare moon y
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(1200);
await page.mouse.move(720, 200, { steps: 10 });
await page.waitForTimeout(900);
await page.screenshot({ path: `${SHOTS}/disc-parallax-top.png` });
await page.mouse.move(720, 800, { steps: 10 });
await page.waitForTimeout(900);
await page.screenshot({ path: `${SHOTS}/disc-parallax-bottom.png` });
console.log('PARALLAX shots done');
await browser.close();
console.log('PHASE PROBE DONE');
