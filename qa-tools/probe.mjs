// Probe: can ANY cached browser render the homepage WebGL hero?
import { firefox, webkit } from 'playwright-core';

const BASE = 'http://localhost:3107';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const WK = '/home/hatch/.cache/ms-playwright/webkit-2388/minibrowser-gtk/MiniBrowser';

async function probe(label, browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message.slice(0, 200)));
  try {
    await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(4000);
    const info = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      let gl = null;
      try { gl = !!document.createElement('canvas').getContext('webgl2') || !!document.createElement('canvas').getContext('webgl'); } catch { gl = false; }
      return {
        bodyTextLen: document.body.innerText.length,
        bodyStart: document.body.innerText.slice(0, 150),
        canvas: !!c, canvasW: c?.width, canvasH: c?.height,
        webglSupported: gl,
        imgs: document.querySelectorAll('img').length,
        navText: (document.querySelector('header nav')?.innerText || '').replace(/\s+/g, ' '),
        htmlLang: document.documentElement.lang,
      };
    });
    console.log(label, JSON.stringify(info, null, 1));
    console.log(label, 'CONSOLE ERRORS:', errors.length, JSON.stringify(errors.slice(0, 4)));
    await page.screenshot({ path: `/home/hatch/workspace/eklipse-redesign/qa-screenshots/probe-${label}-1440-top.png` });
  } catch (e) {
    console.log(label, 'PROBE FAILED:', e.message.slice(0, 300));
  } finally { await ctx.close(); }
}

// 1. WebKit headless
try {
  const wk = await webkit.launch({ executablePath: WK, args: ['--no-sandbox'] });
  await probe('webkit', wk);
  await wk.close();
} catch (e) { console.log('WEBKIT LAUNCH FAILED:', e.message.slice(0, 300)); }

// 2. Firefox headed under Xvfb with forced WebGL
try {
  const ff = await firefox.launch({
    executablePath: FX,
    headless: false,
    args: ['--no-sandbox'],
    firefoxUserPrefs: {
      'webgl.force-enabled': true,
      'webgl.disabled': false,
      'webgl.enable-webgl2': true,
      'layers.acceleration.force-enabled': true,
      'gfx.webrender.software': true,
    },
    env: { ...process.env, DISPLAY: ':99', MOZ_ENABLE_WAYLAND: '0', LIBGL_ALWAYS_SOFTWARE: '1' },
  });
  await probe('firefox-xvfb', ff);
  await ff.close();
} catch (e) { console.log('FIREFOX-XVFB LAUNCH FAILED:', e.message.slice(0, 300)); }
console.log('PROBE DONE');
