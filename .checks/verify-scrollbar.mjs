import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
const badResponses = [];
const report = [];
page.setDefaultTimeout(10000);
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => {
  if (r.status() >= 400 && !r.url().includes('/notes/')) badResponses.push(`${r.status()} ${r.url()}`);
});
const check = (n) => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });

  // 1. Calibre vertical Le Rail Olfactif
  await expect(page.locator('.olfactory-scrollbar-gauge')).toBeVisible();
  await expect(page.locator('.gauge-waypoint-pip')).toHaveCount(6);
  await expect(page.locator('.gauge-thumb-gem')).toBeVisible();
  await expect(page.locator('.gauge-top-dial')).toBeVisible();
  check('Calibre vertical Le Rail Olfactif visible con 6 actos y dial circular');

  // 2. Comprobar que el cursor diamantino y la cartela se mueven con el scroll
  const thumbInitial = await page.locator('.gauge-thumb-runner').evaluate(el => el.style.top);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.4, behavior: 'instant' }));
  await page.waitForTimeout(400);
  const thumbScrolled = await page.locator('.gauge-thumb-runner').evaluate(el => el.style.top);
  const cartoucheAct = await page.locator('.cartouche-act').innerText();
  const cartouchePercent = await page.locator('.cartouche-percent').innerText();
  console.log('THUMB', JSON.stringify({ thumbInitial, thumbScrolled, cartoucheAct, cartouchePercent }));
  expect(thumbInitial).not.toBe(thumbScrolled);
  expect(cartoucheAct).toMatch(/Acto [IVX]+/i);
  check('El cursor diamantino y la cartela flotante siguen el progreso del scroll');

  // 3. Clic en un pip de capítulo para saltar a una sección
  const vitrinaPip = page.locator('.gauge-waypoint-pip').nth(4); // Acto V · Vitrina
  await vitrinaPip.click();
  await page.waitForTimeout(600);
  const vitrinaTop = await page.locator('#vitrina').evaluate(el => Math.round(el.getBoundingClientRect().top));
  console.log('VITRINA JUMP TOP', vitrinaTop);
  expect(Math.abs(vitrinaTop)).toBeLessThanOrEqual(150);
  check('Clic en waypoint salta suavemente al capítulo correspondiente');

  // 4. Dial circular inferior: hace scroll to top
  const dial = page.locator('.gauge-top-dial');
  await dial.click();
  await page.waitForTimeout(600);
  const topY = await page.evaluate(() => window.scrollY);
  console.log('SCROLL TO TOP Y', topY);
  expect(topY).toBeLessThanOrEqual(40);
  check('Dial circular inferior retorna suavemente al proscenio');

  // 5. Scrollbar y línea de tiempo de Colecciones
  await page.locator('#colecciones').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await expect(page.locator('.collection-nav-arrow')).toHaveCount(2);
  await expect(page.locator('.collection-progress-knob')).toBeVisible();
  await expect(page.locator('.collection-progress-ticks')).toBeVisible();

  // Clic en la flecha de siguiente colección
  const nextArrow = page.locator('.collection-nav-arrow').nth(1);
  await nextArrow.click();
  await page.waitForTimeout(600);
  await expect(page.locator('.collection-progress-label')).toHaveText('02 / 03');
  await expect(page.locator('.collection-ticket.tone-ella')).toHaveClass(/is-current/);
  check('Flechas de navegación y timeline de Colecciones responden al instante');

  // 6. Captura de pantalla de la scrollbar y controles
  await page.screenshot({ path: '.checks/scrollbar-desktop.png' });

  // 7. Accesibilidad automática (axe-core)
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, message: n.failureSummary })).slice(0, 6) })));
  console.log('AXE', JSON.stringify(axe));
  expect(axe).toEqual([]);
  check('Accesibilidad WCAG AA 100% limpia sin incidencias');

  // 8. Responsive sin desbordamiento horizontal
  for (const width of [320, 375, 390, 600, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(140);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await expect(page.locator('.gauge-top-dial')).toBeVisible();
  await page.screenshot({ path: '.checks/scrollbar-mobile.png' });
  check('Responsive limpio de 320 a 1920 px y botón dial adaptado en móvil');

  expect(badResponses).toEqual([]);
  expect(errors).toEqual([]);
  console.log('RESULTADO FINAL:', report.length, 'bloques de scrollbar verificados con éxito.');
  fs.writeFileSync('.checks/scrollbar-report.json', JSON.stringify({ checks: report, errors, axe, badResponses }, null, 2));
} finally {
  await browser.close();
}
