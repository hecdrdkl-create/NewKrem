import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1520, height: 920 }, reducedMotion: 'reduce' });
const errors = [];
const badResponses = [];
const external = [];
const report = [];
page.setDefaultTimeout(10000);
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => {
  // Las rutas `/notes/*.webp` son ranuras opcionales donde el usuario colocará sus imágenes
  if (r.status() >= 400 && !r.url().includes('/notes/')) badResponses.push(`${r.status()} ${r.url()}`);
  if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:5173')) external.push(r.url());
});
const check = (n) => { console.log('OK:', n); report.push(n); };
const dismiss = async () => { await page.keyboard.press('Escape'); await expect(page.locator('dialog[open]')).toHaveCount(0); };

try {
  await page.goto('http://localhost:5173/?temporada=off', { waitUntil: 'networkidle' });
  await expect(page.locator('h1')).toHaveText('Krem · Essentía');
  await expect(page.locator('body')).not.toContainText('WhatsApp');
  await expect(page.locator('body')).not.toContainText('La ovación del público');
  check('Portada limpia: sin WhatsApp ni ovación del público');

  // Publicidad distribuida: arriba, intermedio, flancos laterales, centro de vitrina y álbum inferior
  await expect(page.locator('.top-campaign-ribbon .ad-placement')).toHaveCount(2);
  await expect(page.locator('.mid-campaign-interlude .ad-placement')).toHaveCount(2);
  await expect(page.locator('.side-campaign-rail.rail-left .ad-placement')).toHaveCount(2);
  await expect(page.locator('.side-campaign-rail.rail-right .ad-placement')).toHaveCount(2);
  await expect(page.locator('.catalog-mid-banner')).toHaveCount(1);
  await expect(page.locator('.campaign-story')).toHaveCount(4);
  await page.locator('.top-campaign-ribbon').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '.checks/top-ads-desktop.png' });
  await page.locator('#vitrina').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '.checks/side-rails-desktop.png' });
  check('Publicidad distribuida arriba, a los costados, intermedia, en vitrina y abajo');

  // Abrir expediente y verificar Pirámide Olfativa Animada + sin duración/proyección/rastro/ritual/WhatsApp
  await page.locator('.product-picture-button').first().click();
  await expect(page.locator('.product-dialog')).toBeVisible();
  const dialogText = await page.locator('.product-dialog').innerText();
  expect(dialogText).not.toMatch(/WhatsApp|El ritual|Duración|Proyección|Rastro/);
  await expect(page.locator('.dossier-tabs button')).toHaveCount(3);
  await expect(page.locator('.pyramid-stage')).toBeVisible();
  await expect(page.locator('.pyramid-tier')).toHaveCount(3);
  await expect(page.locator('.note-medallion')).not.toHaveCount(0);
  const firstSlotSrc = await page.locator('.note-medallion').first().getAttribute('data-note-src');
  expect(firstSlotSrc).toMatch(/^\/notes\/.+\.webp$/);
  await page.locator('.note-medallion').nth(2).click();
  await expect(page.locator('.pyramid-spotlight h4')).not.toBeEmpty();
  await expect(page.locator('.note-slot-path')).toContainText('public/notes/');
  await page.evaluate(() => { const d = document.querySelector('dialog[open]'); if (d) d.scrollTop = 360; });
  await page.waitForTimeout(250);
  await page.screenshot({ path: '.checks/pyramid-dossier.png' });
  check('Pirámide olfativa animada con medallones listos para imágenes y visor de glosario');

  // Revisar pestañas Evolución y Acordes y carácter
  await page.getByRole('tab', { name: 'La evolución' }).click();
  await expect(page.locator('.phase-narrative')).not.toBeEmpty();
  await page.getByRole('tab', { name: 'Acordes y carácter' }).click();
  await expect(page.locator('.accord-line')).not.toHaveCount(0);
  await expect(page.locator('.sillage-dial')).toHaveCount(0);
  await expect(page.locator('.performance-disclaimer')).toContainText('pH');
  check('Sin duración, proyección, rastro ni ritual; nota honesta de pH');

  // Presentaciones exclusivas 50 ml y 100 ml
  const sizeButtons = await page.locator('.dossier-sizes button').allInnerTexts();
  expect(sizeButtons.length).toBe(2);
  expect(sizeButtons[0]).toContain('50 ml');
  expect(sizeButtons[1]).toContain('100 ml');
  await page.locator('.dossier-sizes button').filter({ hasText: '100 ml' }).click();
  await page.locator('.detail-buy .button').click();
  await expect(page.locator('.bag-total')).toContainText('L 350');
  await page.getByRole('combobox', { name: /Cambiar presentación/ }).selectOption('50ml');
  await expect(page.locator('.bag-total')).toContainText('L 250');
  await page.getByRole('button', { name: 'Revisar mi selección' }).click();
  await expect(page.locator('.bag-panel')).not.toContainText('WhatsApp');
  await expect(page.locator('.message-preview pre')).toContainText('50 ml');
  await dismiss();
  check('Tamaños exclusivos 50 ml y 100 ml, y boleto de selección sin WhatsApp');

  // Accesibilidad automática
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ tag: n.target, message: n.failureSummary })).slice(0, 8) })));
  console.log('AXE', JSON.stringify(axe));
  expect(axe).toEqual([]);
  check('Accesibilidad automática WCAG AA sin incidencias');

  // Responsive 320px a 1920px sin desbordamiento horizontal
  for (const width of [320, 375, 390, 600, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(160);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.product-picture-button').first().click();
  await expect(page.locator('.pyramid-stage')).toBeVisible();
  await page.evaluate(() => { const d = document.querySelector('dialog[open]'); if (d) d.scrollTop = 440; });
  await page.waitForTimeout(200);
  await page.screenshot({ path: '.checks/pyramid-mobile.png' });
  await dismiss();
  check('Responsive impecable de 320 a 1920 px y pirámide en móvil');

  expect(badResponses).toEqual([]);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
  console.log('RESULTADO:', report.length, 'bloques verificados; 0 errores.');
  fs.writeFileSync('.checks/report.json', JSON.stringify({ checks: report, errors, axe, badResponses, external }, null, 2));
} finally {
  await browser.close();
}
