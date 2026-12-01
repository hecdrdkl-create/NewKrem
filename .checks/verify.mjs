// KREM · ESSENTÍA — VERIFICACIÓN DE RECORRIDO Y COMPRA (rediseño R5)
// Requiere Chromium de Playwright: `npx playwright install chromium` y luego
// `npm run dev` en otra terminal. En entornos sin acceso a cdn.playwright.dev
// no se puede instalar; el equivalente ejecutable aquí es `npm run smoke`.
//
// Selectores del DOM rehecho (R1–R4): shell (.site-header, .site-nav, .riel),
// actos (#inicio…#gabinete), producto (dialog.expediente / .bolsa / .busca).
import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'reduce' });
const errors = [];
const badResponses = [];
const external = [];
const report = [];
page.setDefaultTimeout(10000);
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => {
  if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
  if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:5173')) external.push(r.url());
});
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // ── Shell y recorrido ──
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Krem · Essentía');
  check('un único h1 con el wordmark');
  await expect(page.locator('.site-nav a')).toHaveCount(7);
  check('siete actos en la navegación');
  const skip = page.locator('#root > a.skip-link');
  await expect(skip).toHaveAttribute('href', '#contenido');
  check('salto de contenido como primer hijo del contenedor');
  const hero = page.locator('img.hero-img');
  await expect(hero).toHaveAttribute('width', '2560');
  await expect(hero).toHaveAttribute('height', '1429');
  check('héroe con caja reservada (sin CLS)');
  await expect(page.locator('.hero picture source')).toHaveCount(4);
  check('héroe con AVIF y WebP en dos franjas');

  // ── Sin movimiento, todo visible ──
  const opacas = await page.locator('.reveal').evaluateAll((ns) =>
    ns.filter((n) => getComputedStyle(n).opacity !== '1').length,
  );
  if (opacas !== 0) throw new Error(`${opacas} revelados ocultos con movimiento reducido`);
  check('revelados visibles con prefers-reduced-motion: reduce');

  // ── Expediente y compra ──
  await page.locator('.ficha-nombre').first().click();
  await expect(page.locator('dialog.expediente[open]')).toHaveCount(1);
  await expect(page.locator('dialog.expediente .estrato')).toHaveCount(3);
  await expect(page.locator("dialog.expediente input[name='presentacion']")).toHaveCount(2);
  await expect(page.locator('dialog.expediente')).toContainText('L 250');
  await expect(page.locator('dialog.expediente')).toContainText('L 350');
  check('expediente: tres estratos, dos presentaciones, precios oficiales');
  await page.locator('form.compra button[type="submit"]').click();
  await expect(page.locator('.toast')).toContainText('se añadió a tu bolsa');
  await expect(page.locator('.header-bolsa .badge')).toHaveText('1');
  check('añadir avisa y la insignia cuenta');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  check('Escape cierra el expediente');

  await page.locator('.header-bolsa').click();
  await expect(page.locator('dialog.bolsa[open]')).toHaveCount(1);
  await page.locator('.fila-mas').click();
  await expect(page.locator('.bolsa-total')).toContainText('L 500');
  await page.locator('.pres-cambio-100').click();
  await expect(page.locator('.bolsa-total')).toContainText('L 700');
  check('bolsa: stepper y cambio de presentación con total oficial');
  await page.locator('.boleto-abrir').click();
  await expect(page.locator('.boleto-pre')).toContainText('TOTAL DE FRAGANCIAS: L 700');
  await expect(page.locator('.boleto-pre')).not.toContainText('WhatsApp');
  check('boleto correcto y sin WhatsApp');
  await page.keyboard.press('Escape');

  // ── Favoritas y buscador ──
  await page.locator('.ficha-corazon').first().click();
  await page.locator('.header-bolsa').click();
  await page.locator('.lengjeta-favoritas').click();
  await expect(page.locator('.fav-fila')).toHaveCount(1);
  check('favoritas persisten en su lengüeta');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await expect(page.locator('dialog.busca[open]')).toHaveCount(1);
  await page.locator('dialog.busca input').fill('ke-01');
  await expect(page.locator('.busca-fila').first()).toBeVisible();
  check('Ctrl+K abre el buscador y el motor difuso responde');
  await page.keyboard.press('Escape');

  // ── Tema y temporada ──
  await page.locator('button[aria-label*="tema"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('button[aria-label*="tema"]').click();
  await page.locator('button[aria-label*="temporada"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-season', 'navidad');
  check('tema y temporada conmutan en <html>');

  // ── Riel ──
  await expect(page.locator('.riel a')).toHaveCount(7);
  check('riel con los siete folios');

  if (errors.length) throw new Error(`errores de página: ${errors.join(' | ')}`);
  if (badResponses.length) throw new Error(`respuestas fallidas: ${badResponses.join(' | ')}`);
  if (external.length) throw new Error(`peticiones externas: ${external.join(' | ')}`);
  check('sin errores de página, sin 4xx y sin peticiones externas');
  console.log(`\n${report.length} comprobaciones en verde.`);
} catch (e) {
  console.error('\nFALLO:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
