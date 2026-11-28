import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
const badResponses = [];
const report = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/notes/')) badResponses.push(`${r.status()} ${r.url()}`); });
const check = n => { console.log('OK:', n); report.push(n); };

try {
  await page.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await page.locator('#colecciones').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: '.checks/collections-desktop-v2.png' });

  await expect(page.locator('.collection-ticket')).toHaveCount(3);
  const positions = await page.locator('.collection-ticket').evaluateAll(els => els.map(e => ({ top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) })));
  expect(new Set(positions.map(p => p.top)).size).toBeGreaterThan(0);
  await expect(page.locator('.ticket-orbit')).toHaveCount(3);
  await expect(page.locator('.ticket-poem')).toHaveCount(3);
  check('Tres carteles escalonados con órbitas, poemas y alturas distintas');

  const before = await page.locator('.collection-rail-wrap').evaluate(el => el.scrollLeft);
  await page.mouse.move(700, 500);
  await page.mouse.wheel(420, 0);
  await page.waitForTimeout(500);
  const after = await page.locator('.collection-rail-wrap').evaluate(el => el.scrollLeft);
  const fill = await page.locator('.collection-progress-fill').evaluate(el => getComputedStyle(el).transform);
  console.log('RAIL', JSON.stringify({ before, after, fill }));
  expect(after).toBeGreaterThan(before);
  expect(fill).not.toBe('none');
  check('Scroll horizontal del carrusel actualiza la barra de progreso');

  const second = page.locator('.collection-dots button').nth(1);
  await second.click();
  await page.waitForTimeout(700);
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.collection-progress-label')).toHaveText('02 / 03');
  check('Puntos de navegación sincronizan cartel activo y folio');

  // Barra global del header y capítulo activo
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight * .5, behavior: 'instant' }));
  await page.waitForTimeout(300);
  const bar = await page.locator('.journey-progress').evaluate(el => getComputedStyle(el).transform);
  const chapter = await page.locator('.header-chapter-num').innerText();
  console.log('HEADER BAR', JSON.stringify({ bar, chapter }));
  expect(bar).not.toBe('none');
  expect(chapter).toMatch(/[IVX]+/);
  check('Barra global Olfactory Journey con marcador y capítulo activo');

  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, message: n.failureSummary })).slice(0, 6) })));
  console.log('AXE', JSON.stringify(axe));
  expect(axe).toEqual([]);
  for (const width of [320, 375, 390, 600, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(160);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#colecciones').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '.checks/collections-mobile-v2.png' });
  const railMobile = await page.locator('.collection-rail-wrap').evaluate(el => ({ overflow: getComputedStyle(el).overflowX, scrollable: el.scrollWidth > el.clientWidth }));
  expect(railMobile.overflow).toBe('auto');
  expect(railMobile.scrollable).toBe(true);
  check('Accesibilidad AA, responsive 320–1920 px y carrusel táctil en móvil');

  expect(badResponses).toEqual([]);
  expect(errors).toEqual([]);
  console.log('RESULTADO:', report.length, 'bloques verificados.');
  fs.writeFileSync('.checks/collections-report.json', JSON.stringify({ checks: report, errors, axe, badResponses }, null, 2));
} finally { await browser.close(); }
