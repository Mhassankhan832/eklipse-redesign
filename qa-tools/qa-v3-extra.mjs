import { firefox } from 'playwright-core';

const base = 'http://localhost:3107';
const browser = await firefox.launch({ executablePath: '/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(15000);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

try {
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  console.log('step1 loaded');

  // EN toggle: two small text buttons FR / EN in the desktop header
  await page.locator('header button', { hasText: 'EN' }).first().click();
  await page.waitForTimeout(600);
  const en = await page.evaluate(() => ({
    nav: document.querySelector('header nav')?.innerText || '',
    hasReadStory: document.body.innerText.includes('Read the story'),
    htmlLang: document.documentElement.lang,
  }));
  console.log('EN toggle:', JSON.stringify(en));
  await page.locator('header button', { hasText: 'FR' }).first().click();
  await page.waitForTimeout(400);
  console.log('step2 back to FR');

  // Accented search in popup
  await page.locator('header button[aria-label="Rechercher"]:visible').first().click();
  await page.waitForTimeout(500);
  await page.fill('#search-modal-input', 'beauté');
  await page.waitForTimeout(500);
  const acc = await page.evaluate(() => ({
    count: document.querySelectorAll('[role="listbox"] a').length,
    first: document.querySelector('[role="listbox"] a')?.innerText?.slice(0, 80) || '',
  }));
  console.log('accented search beauté:', JSON.stringify(acc));
  await page.screenshot({ path: '../qa-screenshots/v3-search-accent-1440.png' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  console.log('step3 search done');

  // Visible Getty count + in-body images on Dior article
  await page.goto(base + '/dior-fall-2027-trinity-college/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  const dior = await page.evaluate(() => ({
    gettyVisible: (document.body.innerText.match(/Getty Images/g) || []).length,
    inBody: [...document.querySelectorAll('.article-body img')].map((i) => i.getAttribute('src') || ''),
  }));
  console.log('dior:', JSON.stringify(dior));
  console.log('pageerrors:', JSON.stringify(errors));
} finally {
  await browser.close();
}
