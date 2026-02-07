import { chromium } from 'playwright';

const BASE = 'http://localhost:3002';
const pages = [
  ['/', 'home'],
  ['/dashboard', 'dashboard'],
  ['/scanner', 'scanner'],
  ['/picker', 'picker'],
  ['/competitors', 'competitors'],
  ['/explorer', 'explorer'],
  ['/tools', 'tools'],
  ['/login', 'login'],
  ['/register', 'register'],
  ['/pricing', 'pricing'],
  ['/settings', 'settings'],
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

for (const [path, name] of pages) {
  const page = await context.newPage();
  try {
    await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 15000 });
    await page.screenshot({ path: `/tmp/rp-${name}.png`, fullPage: true });
    console.log(`✓ ${name} (${path})`);
  } catch (e) {
    console.error(`✗ ${name}: ${e.message}`);
  }
  await page.close();
}

await browser.close();
