// KREM · ESSENTÍA — VERIFICACIÓN DEL RIEL DE PROGRESO (rediseño R5)
// El riel es información: siete folios-ancla y una marca que baja con el
// scroll. Se retira bajo 1100 px. Requiere Chromium de Playwright.
import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(10000);
const report = [];
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  const riel = page.locator('nav.riel');
  await expect(riel).toBeVisible();
  await expect(riel.locator('a')).toHaveCount(7);
  check('riel visible en escritorio con siete folios');

  // Objetivo táctil de los folios: 44 px de alto medidos de verdad.
  const caja = await riel.locator('a').first().boundingBox();
  if (!caja || caja.height < 44 || caja.width < 44) {
    throw new Error(`folia del riel de ${caja?.width}×${caja?.height}, menor que 44×44`);
  }
  check('folias del riel con objetivo táctil ≥ 44×44');

  const antes = await page.locator('.riel-marca').evaluate((n) => n.style.top);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(250);
  const despues = await page.locator('.riel-marca').evaluate((n) => n.style.top);
  if (antes === despues) throw new Error('la marca del riel no bajó con el scroll');
  check('la marca del riel sigue al scroll');

  await page.locator('.riel a[href="#gabinete"]').click();
  await expect(page).toHaveURL(/#gabinete/);
  check('los folios del riel son anclas reales');

  await page.setViewportSize({ width: 900, height: 800 });
  await expect(riel).toBeHidden();
  check('el riel se retira bajo 1100 px');

  console.log(`\n${report.length} comprobaciones en verde.`);
} catch (e) {
  console.error('\nFALLO:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
