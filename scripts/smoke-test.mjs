import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  await page.goto('http://127.0.0.1:4173/SUNDAYKALE-DIGITAL-INVITATION/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const heading = await page.locator('h1').first().textContent().catch(() => '');
  if (!heading || !await page.locator('#root').isVisible()) throw new Error('Homepage root or heading is not visible.');
  if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));

  await page.goto('http://127.0.0.1:4173/SUNDAYKALE-DIGITAL-INVITATION/templates', { waitUntil: 'networkidle' });
  if (!await page.locator('h1').first().isVisible()) throw new Error('Template catalog did not render.');

  for (const design of ['blue-floral', 'olive-green', 'pastel-garden']) {
    await page.goto('http://127.0.0.1:4173/SUNDAYKALE-DIGITAL-INVITATION/preview/' + design, { waitUntil: 'networkidle' });
    if (!await page.locator('.wedding-artwork').isVisible()) throw new Error('Artwork preview failed for ' + design);
    if (!await page.locator('.lux-cover-main h1').isVisible()) throw new Error('Invitation cover failed for ' + design);
  }

  await page.goto('http://127.0.0.1:4173/SUNDAYKALE-DIGITAL-INVITATION/studio', { waitUntil: 'networkidle' });
  if (!await page.locator('h1').first().isVisible()) throw new Error('Invitation studio did not render.');

  console.log('Browser smoke test passed: homepage, template catalog, studio. No uncaught browser errors.');
} finally {
  await browser.close();
}
