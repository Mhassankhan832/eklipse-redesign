// EKLIPSE v2 QA — screen recording (motion proof).
// Headed Firefox under Xvfb, forced WebGL. Video saved to qa-recordings.
import { firefox } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:3107';
const REC = '/home/hatch/workspace/eklipse-redesign/qa-recordings';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots';
fs.mkdirSync(REC, { recursive: true });
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const log = (...a) => console.log(...a);

const browser = await firefox.launch({
  executablePath: FX, headless: false, args: ['--no-sandbox'],
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'webgl.enable-webgl2': true, 'layers.acceleration.force-enabled': true, 'gfx.webrender.software': true },
  env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
});

// ---------- Clip 1: homepage scroll 1440x900 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: REC, size: { width: 1440, height: 900 } } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2500); // hero + headline reveal settle
  // canvas pixel probe: sample the disc area before/after scroll
  const px = async () => page.evaluate(() => {
    const c = document.querySelector('canvas');
    if (!c) return null;
    const g = c.getContext('webgl2') || c.getContext('webgl');
    return c.width + 'x' + c.height;
  });
  log('CLIP1 canvas:', await px());
  // mouse over hero (pointer parallax): move across the hero slowly
  await page.mouse.move(400, 400);
  await page.waitForTimeout(400);
  await page.mouse.move(1000, 300, { steps: 20 });
  await page.waitForTimeout(600);
  await page.mouse.move(720, 500, { steps: 20 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/rec-hero-top.png` });
  // slow scroll top -> bottom in small steps (hero 150vh + sections)
  const total = await page.evaluate(() => document.body.scrollHeight);
  log('CLIP1 page height:', total);
  for (let y = 0; y <= total; y += 220) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
    await page.waitForTimeout(160);
  }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/rec-hero-bottom.png` });
  // scroll back to top slowly to show disc phase reversing
  for (let y = total; y >= 0; y -= 300) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
    await page.waitForTimeout(140);
  }
  await page.waitForTimeout(1000);
  log('CLIP1 console/page errors:', JSON.stringify(errors));
  await ctx.close();
  log('CLIP1 done');
}

// ---------- Clip 2: mobile menu 390px ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, recordVideo: { dir: REC, size: { width: 390, height: 844 } } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);
  await page.locator('header button[aria-expanded]').first().click({ timeout: 10000 });
  await page.waitForTimeout(1200);
  await page.locator('[role="dialog"] button[aria-label]').first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(800);
  await ctx.close();
  log('CLIP2 done');
}

await browser.close();
const files = fs.readdirSync(REC).map(f => ({ f, size: fs.statSync(`${REC}/${f}`).size }));
log('RECORDINGS:', JSON.stringify(files));
console.log('RECORD DONE');
