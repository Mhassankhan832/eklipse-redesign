// Disc-phase probe 2: fine wheel steps through the pinned hero (progress over scrollY 0..450).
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
for (let i = 0; i <= 4; i++) {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  await page.screenshot({ path: `${SHOTS}/disc2-${i}-y${y}.png` });
  console.log(`DISC2 ${i}: scrollY=${y}`);
  if (i < 4) { await page.mouse.wheel(0, 120); await page.waitForTimeout(1100); }
}
// marquee motion: two shots 1.5s apart at same scroll pos
await page.mouse.wheel(0, 400);
await page.waitForTimeout(1200);
await page.screenshot({ path: `${SHOTS}/marquee-a.png` });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${SHOTS}/marquee-b.png` });
console.log('MARQUEE shots done');
await browser.close();
console.log('PHASE2 DONE');
