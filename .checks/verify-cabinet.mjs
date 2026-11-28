import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'no-preference' });
const errors = [];
const badResponses = [];
const external = [];
const report = [];
page.setDefaultTimeout(12000);
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => {
  if (r.status() >= 400 && !r.url().includes('/notes/')) badResponses.push(`${r.status()} ${r.url()}`);
  if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:5173')) external.push(r.url());
});
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });

  // --- 1. Catálogo expandido a 500 fragancias ---
  const total = await page.evaluate(() => (document.querySelector('.cabinet-counter b')?.textContent || '').trim());
  console.log('TOTAL CATÁLOGO', total);
  expect(total).toBe('500');
  check('Catálogo ampliado a 500 fragancias con contadores en vivo');

  // --- 2. El Gabinete de las 500 Esencias ---
  await page.locator('#gabinete').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator('.cabinet-section')).toBeVisible();
  const medallions = await page.locator('.cabinet-medallion').count();
  console.log('MEDALLONES', medallions);
  expect(medallions).toBe(500);
  await expect(page.locator('.cabinet-divider')).toHaveCount(4);
  await expect(page.locator('.cabinet-roman')).toHaveCount(4);
  check(`Gabinete monumental con ${medallions} medallones en 4 armarios temáticos`);

  // --- 3. Recorrido horizontal guiado por scroll vertical ---
  const trackBefore = await page.locator('.cabinet-track').evaluate(el => getComputedStyle(el).transform);
  const counterBefore = await page.locator('.cabinet-counter .rolling-number').innerText();
  await page.evaluate(() => {
    const sec = document.querySelector('#gabinete');
    if (!sec) return;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + sec.offsetHeight * 0.5, behavior: 'instant' });
  });
  await page.waitForTimeout(900);
  const trackAfter = await page.locator('.cabinet-track').evaluate(el => getComputedStyle(el).transform);
  const counterAfter = await page.locator('.cabinet-counter .rolling-number').innerText();
  console.log('TRACK', JSON.stringify({ trackBefore, trackAfter, counterBefore, counterAfter }));
  expect(trackBefore).not.toBe(trackAfter);
  expect(Number(counterAfter)).toBeGreaterThan(Number(counterBefore));
  check('El armario se desplaza en horizontal mientras el scroll avanza');

  await page.screenshot({ path: '.checks/cabinet-desktop.png' });

  // --- 4. Tipografía cinética + contador + banda de scroll ---
  await expect(page.locator('.kinetic-heading').first()).toBeVisible();
  await expect(page.locator('.kinetic-word').first()).toBeVisible();
  await expect(page.locator('.kinetic-band-track')).toHaveCount(1);
  await expect(page.locator('.kinetic-band-item').first()).toContainText('Quinientas esencias');
  await expect(page.locator('.rolling-number').first()).toBeVisible();
  check('Tipografía cinética, banda de scroll y contadores animados integrados');

  // --- 5. Cursor de atelier (solo con puntero fino) ---
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.mouse.move(700, 450);
  await page.waitForTimeout(300);
  await expect(page.locator('.atelier-cursor-ring')).toHaveCount(1);
  await expect(page.locator('.atelier-cursor-dot')).toHaveCount(1);
  check('Cursor de atelier activo con anillo y punto diamantino');

  // --- 6. Cortinilla de escena al abrir un expediente ---
  await page.locator('#vitrina').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.locator('.product-picture-button').first().click();
  await expect(page.locator('.product-dialog')).toBeVisible();
  const dialogText = await page.locator('.product-dialog').innerText();
  expect(dialogText).not.toMatch(/WhatsApp|El ritual|Duración|Proyección|Rastro/);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  check('Cortinilla de escena y expediente limpio de métricas retiradas');

  // --- 7. Vitrina con "desplegar más esencias" ---
  await page.locator('#vitrina').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const tilesBefore = await page.locator('.product-tile').count();
  console.log('TILES ANTES', tilesBefore);
  expect(tilesBefore).toBe(12);
  await page.getByRole('button', { name: /Desplegar más esencias/ }).click();
  await page.waitForTimeout(400);
  const tilesAfter = await page.locator('.product-tile').count();
  console.log('TILES DESPUÉS', tilesAfter);
  expect(tilesAfter).toBe(24);
  await expect(page.locator('.catalog-loadmore .tiny-label')).toContainText('24');
  check('Vitrina gestiona 500 esencias con carga progresiva');

  // --- 8. Accesibilidad AA ---
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, message: n.failureSummary })).slice(0, 5) })));
  console.log('AXE', JSON.stringify(axe));
  expect(axe).toEqual([]);
  check('Accesibilidad WCAG AA sin incidencias');

  // --- 9. Responsive 320–1920 sin desbordamiento ---
  for (const width of [320, 375, 390, 600, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(160);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  check('Responsive impecable de 320 a 1920 px');

  // --- 10. Gabinete en móvil (scroll horizontal nativo) ---
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#gabinete').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const mobileOverflow = await page.locator('.cabinet-viewport').evaluate(el => getComputedStyle(el).overflowX);
  expect(mobileOverflow).toBe('auto');
  await page.screenshot({ path: '.checks/cabinet-mobile.png' });
  check('Gabinete adaptado a scroll horizontal táctil en móvil');

  // --- 11. Movimiento reducido: el gabinete se vuelve scroll nativo ---
  const reduced = await browser.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
  await reduced.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  const reducedState = await reduced.evaluate(() => ({
    cabinetHeight: getComputedStyle(document.querySelector('.cabinet-section')).height,
    overflow: getComputedStyle(document.querySelector('.cabinet-viewport')).overflowX,
    cursor: document.querySelectorAll('.atelier-cursor-ring').length,
  }));
  console.log('REDUCED', JSON.stringify(reducedState));
  expect(reducedState.overflow).toBe('auto');
  expect(reducedState.cursor).toBe(0);
  await reduced.close();
  check('Preferencia de movimiento reducido respetada');

  expect(badResponses).toEqual([]);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
  console.log('RESULTADO:', report.length, 'bloques verificados · 0 errores.');
  fs.writeFileSync('.checks/cabinet-report.json', JSON.stringify({ checks: report, errors, axe, badResponses, external }, null, 2));
} finally { await browser.close(); }
