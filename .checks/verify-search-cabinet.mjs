// KREM · ESSENTÍA — VERIFICACIÓN DEL BUSCADOR Y EL ORÁCULO (rediseño R5)
// Buscador difuso (Ctrl/Cmd+K) y Oráculo del acto IV sobre las notas fichadas.
// Requiere Chromium de Playwright.
import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(10000);
const report = [];
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  await page.keyboard.press('Control+k');
  await expect(page.locator('dialog.busca[open]')).toHaveCount(1);
  await page.locator('dialog.busca input').fill('iris');
  await expect(page.locator('.busca-fila').first()).toBeVisible();
  check('el buscador responde por nota');
  await page.locator('.busca-fila').first().click();
  await expect(page.locator('dialog.expediente[open]')).toHaveCount(1);
  check('un resultado del buscador abre su expediente');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);

  await page.goto('http://localhost:5173/#oraculo', { waitUntil: 'networkidle' });
  await expect(page.locator('.recomendacion').first()).toBeVisible();
  check('el oráculo arranca con sus joyas predilectas');
  await page.locator('.oraculo-forma input').fill('algo dulce para la noche');
  await page.locator('.oraculo-forma button[type="submit"]').click();
  await expect(page.locator('.recomendacion').first()).toBeVisible();
  await expect(page.locator('.oraculo-rotulo')).not.toHaveText('');
  check('el oráculo lee un recuerdo en español');
  await page.locator('.recomendacion .btn').first().click();
  await expect(page.locator('dialog.expediente[open]')).toHaveCount(1);
  check('la recomendación abre su expediente');

  console.log(`\n${report.length} comprobaciones en verde.`);
} catch (e) {
  console.error('\nFALLO:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
