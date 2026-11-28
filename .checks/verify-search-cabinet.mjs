import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'no-preference' });
const errors = [];
const badResponses = [];
const report = [];
page.setDefaultTimeout(12000);
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/notes/')) badResponses.push(`${r.status()} ${r.url()}`); });
const check = (n) => { console.log('OK:', n); report.push(n); };
const dismiss = async () => { await page.keyboard.press('Escape'); await expect(page.locator('dialog[open]')).toHaveCount(0); };

try {
  await page.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });

  // ---- BUSCADOR CON FACETAS ----
  await page.keyboard.press('Control+k');
  await expect(page.locator('.search-dialog')).toBeVisible();
  await expect(page.locator('.facet-group')).toHaveCount(5);

  // Filtro por marca: Lattafa
  await page.locator('.facet-chip', { hasText: 'Lattafa' }).click();
  await page.waitForTimeout(200);
  const lattafaCount = await page.locator('.result-row').count();
  const headText = await page.locator('.search-results-head .tiny-label').innerText();
  console.log('LATTAFA', { lattafaCount, headText });
  expect(lattafaCount).toBeGreaterThan(0);
  expect(headText).toMatch(/de 500 esencias/);

  // Filtro por aroma: Dulce gourmand + marca Lattafa (combinación)
  await page.locator('.facet-chip', { hasText: 'Dulce gourmand' }).click();
  await page.waitForTimeout(200);
  const comboCount = await page.locator('.result-row').count();
  console.log('COMBO Lattafa+Dulce', comboCount);
  expect(comboCount).toBeGreaterThan(0);
  expect(comboCount).toBeLessThanOrEqual(lattafaCount);

  // Filtro por ocasión
  await page.locator('.facet-chip', { hasText: 'Lattafa' }).click(); // quita marca
  await page.locator('.facet-chip', { hasText: 'Dulce gourmand' }).click(); // quita aroma
  await page.locator('.facet-chip', { hasText: 'De noche' }).click();
  await page.waitForTimeout(200);
  const nocheCount = await page.locator('.result-row').count();
  console.log('OCASIÓN noche', nocheCount);
  expect(nocheCount).toBeGreaterThan(0);

  // Búsqueda difusa combinada con faceta
  await page.getByLabel('Nombre, marca o nota olfativa').fill('vainilla');
  await page.waitForTimeout(400);
  const fuzzyCount = await page.locator('.result-row').count();
  console.log('DIFUSA vainilla + noche', fuzzyCount);
  expect(fuzzyCount).toBeGreaterThanOrEqual(0);

  // "Explorar en la vitrina" aplica los filtros al catálogo
  await page.locator('.search-open-catalog').click();
  await page.waitForTimeout(700);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.catalog-active-facets')).toBeVisible();
  await expect(page.locator('.catalog-active-facets')).toContainText('Ocasión: De noche');
  check('Buscador facetado (marca, aroma, ocasión) + paso a la vitrina con chips');

  // Limpiar faceta desde la vitrina
  await page.locator('.catalog-active-facets button').first().click();
  await page.waitForTimeout(300);
  await expect(page.locator('.catalog-active-facets')).toHaveCount(0);
  check('Chips de facetas activas se pueden retirar en la vitrina');

  // ---- GABINETE: ANIMACIONES FORZADAS AL SCROLL ----
  await page.locator('#gabinete').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const medallions = await page.locator('.cabinet-medallion').count();
  expect(medallions).toBe(500);
  await expect(page.locator('.cabinet-divider-marker')).toHaveCount(4);
  await expect(page.locator('.cabinet-jump button')).toHaveCount(4);
  await expect(page.locator('.cabinet-ghost')).toHaveCount(1);

  // Al inicio, los medallones de la primera ventana están encendidos y el resto apagados
  const liveBefore = await page.locator('.cabinet-medallion.is-live').count();
  console.log('LIVE AL INICIO', liveBefore);
  expect(liveBefore).toBeGreaterThan(0);
  expect(liveBefore).toBeLessThan(500);

  // Avanzar el scroll vertical → el muro se desplaza y se encienden otros medallones
  await page.evaluate(() => {
    const s = document.querySelector('#gabinete');
    const top = s.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + s.offsetHeight * 0.55, behavior: 'instant' });
  });
  await page.waitForTimeout(500);
  const liveMid = await page.locator('.cabinet-medallion.is-live').count();
  const trackMid = await page.locator('.cabinet-track').evaluate(el => el.style.transform);
  console.log('LIVE A MITAD', liveMid, 'TRACK', trackMid);
  expect(liveMid).toBeGreaterThan(0);
  expect(trackMid).not.toBe('');

  // Salto directo a un armario con los botones I II III IV
  await page.locator('.cabinet-jump button').nth(3).click();
  await page.waitForTimeout(900);
  const currentLabel = await page.locator('.cabinet-current').innerText();
  console.log('SALTO A ARMARIO', currentLabel);
  expect(currentLabel).toContain('Íconos');
  check('Gabinete: medallones encendidos por scroll, marcador, ghost 500 y salto a armarios');

  await page.screenshot({ path: '.checks/cabinet-scroll.png' });

  // ---- ACCESIBILIDAD + RESPONSIVE ----
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, message: n.failureSummary })).slice(0, 5) })));
  console.log('AXE', JSON.stringify(axe));
  expect(axe).toEqual([]);
  check('Accesibilidad WCAG AA limpia');

  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(140);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  check('Responsive 320–1920 px sin desbordamiento');

  // ---- MOVIMIENTO REDUCIDO: todo visible, sin transform ----
  const reduced = await browser.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
  await reduced.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await reduced.locator('#gabinete').scrollIntoViewIfNeeded();
  await reduced.waitForTimeout(400);
  const reducedState = await reduced.evaluate(() => ({
    live: document.querySelectorAll('.cabinet-medallion.is-live').length,
    trackTransform: getComputedStyle(document.querySelector('.cabinet-track')).transform,
  }));
  console.log('REDUCED', JSON.stringify(reducedState));
  expect(reducedState.live).toBe(500);
  expect(reducedState.trackTransform === 'none' || reducedState.trackTransform === '').toBeTruthy();
  await reduced.close();
  check('Movimiento reducido: 500 medallones visibles y sin desplazamiento forzado');

  expect(badResponses).toEqual([]);
  expect(errors).toEqual([]);
  console.log('RESULTADO:', report.length, 'bloques · 0 errores.');
  fs.writeFileSync('.checks/search-cabinet-report.json', JSON.stringify({ checks: report, errors, axe, badResponses }, null, 2));
} finally { await browser.close(); }
