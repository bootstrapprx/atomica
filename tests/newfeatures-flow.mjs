import { openBrowser } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { browser, context, errors } = await openBrowser();
try {
  await mkdir('.preview', { recursive: true });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('https://example.test/?element=Fe&lang=pt-BR');
  await page.waitForSelector('.dl-modal');
  await page.waitForTimeout(600);
  const still1 = await page.locator('canvas.atom').evaluate((el) => el.toDataURL());
  // nucleus toggle redraws
  await page.click('[data-nucleus]');
  await page.waitForTimeout(400);
  const noNucleus = await page.locator('canvas.atom').evaluate((el) => el.toDataURL());
  assert.notEqual(still1, noNucleus, 'nucleus toggle should redraw');
  await page.click('[data-nucleus]');
  // temperature slider to max
  await page.locator('[data-temp]').fill('1000');
  await page.waitForTimeout(400);
  const hot = await page.locator('canvas.atom').evaluate((el) => el.toDataURL());
  assert.notEqual(hot, noNucleus, 'temperature should redraw');
  const meta = await page.locator('[data-tempmeta]').innerText();
  assert.match(meta, /Fe/);
  await page.locator('[data-temp]').fill('0');
  await page.screenshot({ path: '.preview/atomica-fe.png' });
  // zoom in button
  await page.click('[data-zoomin]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: '.preview/atomica-fe-zoom.png' });
  await page.click('[data-resetview]');
  await page.click('.dl-close');
  // tools: molecule builder (index 7) and protein studio (index 8)
  await page.goto('https://example.test/');
  await page.waitForTimeout(400);
  await page.click('[data-page="tools"]');
  await page.waitForSelector('[data-tool="7"]');
  await page.click('[data-tool="7"]');
  await page.waitForSelector('.mol-palette');
  await page.waitForTimeout(400);
  await page.click('[data-add="O"]');
  await page.waitForTimeout(300);
  const molStatus = await page.locator('.mol-status').innerText();
  assert.match(molStatus, /CH/);
  await page.screenshot({ path: '.preview/atomica-molbuilder.png' });
  await page.click('.dismiss');
  await page.click('[data-tool="8"]');
  await page.waitForSelector('.prot-seq');
  await page.waitForTimeout(400);
  const protStatus = await page.locator('.prot-status').innerText();
  assert.match(protStatus, /resíduos|residues/);
  await page.screenshot({ path: '.preview/atomica-protein.png' });
  await page.click('.dismiss');
  assert.deepEqual(errors, []);
  console.log('New-features browser flow passed.');
} finally {
  await browser.close();
}
