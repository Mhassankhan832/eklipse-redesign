import { firefox } from 'playwright-core';
const BASE = 'http://localhost:3107';
const SHOTS = '/home/hatch/workspace/eklipse-redesign/qa-screenshots/v4';
const FX = '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox';
const browser = await firefox.launch({ executablePath: FX, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2000);
// EN toggle
await page.locator('header button', { hasText: 'EN' }).first().click();
await page.waitForTimeout(800);
const navEN = await page.evaluate(() => document.querySelector('header nav')?.innerText);
console.log('NAV after EN toggle:', JSON.stringify(navEN));
await page.locator('header button', { hasText: 'FR' }).first().click();
await page.waitForTimeout(500);
// stats row + explore card (bottom of bento)
await page.evaluate(() => window.scrollTo(0, 2350));
await page.waitForTimeout(1200);
await page.screenshot({ path: `${SHOTS}/home-1440-stats-explore.png` });
console.log('SHOT stats+explore');
// about page
await page.goto(BASE + '/about/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1500);
const about = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText, paras: document.querySelectorAll('main p').length }));
console.log('ABOUT:', JSON.stringify(about));
await page.screenshot({ path: `${SHOTS}/about-1440.png` });
// search?q=
await page.goto(BASE + '/search/?q=dior', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1200);
const sq = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText, cards: document.querySelectorAll('main article').length }));
console.log('SEARCH q=dior:', JSON.stringify(sq));
console.log('ERRORS:', errors);
await browser.close();
console.log('DONE');
