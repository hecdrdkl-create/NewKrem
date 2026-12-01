// KREM · ESSENTÍA — VERIFICACIÓN DEL GABINETE (rediseño R5)
// Acto VII: cuatro armarios que suman las 500 esencias, apertura filtrada en
// la vitrina y regreso a la obertura. Requiere Chromium de Playwright.
import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(10000);
const report = [];
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/#gabinete', { waitUntil: 'networkidle' });
  await expect(page.locator('.armario')).toHaveCount(4);
  check('cuatro armarios en la banda nocturna');

  const suma = await page.locator('.armario-cuenta').evaluateAll((ns) =>
    ns.reduce((n, el) => n + Number(el.textContent ?? 0), 0),
  );
  if (suma !== 500) throw new Error(`los armarios suman ${suma}, no 500`);
  check('los cuatro armarios suman las 500 esencias');

  await page.locator('.armario .btn').first().click();
  await expect(page).toHaveURL(/#vitrina/);
  const selectArmario = page.locator('.filtros select').nth(1);
  await expect(selectArmario).toHaveValue('disenador');
  await expect(page.locator('.vitrina-cuenta')).toContainText('de 500 en el catálogo');
  check('abrir un armario filtra la vitrina por su categoría');

  const firmadas = page.locator('.armario').first().locator('.enlace');
  await expect(firmadas).toHaveCount(3);
  await firmadas.first().click();
  await expect(page.locator('dialog.expediente[open]')).toHaveCount(1);
  check('las firmadas de muestra abren su expediente');
  await page.keyboard.press('Escape');

  await page.locator('.gabinete-cierre a').click();
  await expect(page).toHaveURL(/#inicio/);
  check('el gabinete cierra con regreso a la obertura');

  console.log(`\n${report.length} comprobaciones en verde.`);
} catch (e) {
  console.error('\nFALLO:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
