import { openBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { browser, context, errors } = await openBrowser();
const page = await context.newPage();
page.setDefaultTimeout(3500);
const goto = (path) => page.goto('https://example.test/' + path);
const click = (selector) => page.locator(selector).first().click();
const read = (selector) => page.locator(selector).first().innerText();
const shot = async (name) => {
  await page.waitForTimeout(460);
  await page.screenshot({ path: '.preview/' + name + '.png' });
};
// Synchronize canvas checks to completed browser frames, including on slow software renderers.
const afterPaint = () =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
try {
  await mkdir('.preview', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await goto('');
  await click('[data-lang="pt-BR"]');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.pt-cell').count(), 118);
  await shot('table');
  await page.fill('#element-search-input', 'Fe');
  await page.keyboard.press('Enter');
  assert.equal(await read('.dl-name'), 'Ferro');
  await shot('iron');
  await click('[data-motion]');
  assert.equal(await read('[data-motion]'), 'Iniciar');
  await afterPaint();
  const readAtom = () => page.locator('canvas.atom').evaluate((el) => el.toDataURL());
  const still = await readAtom();
  await afterPaint();
  assert.ok((await readAtom()) === still, 'The paused projection should stay still across frames');
  await click('[data-dim]');
  await afterPaint();
  assert.ok((await readAtom()) !== still, 'The 2D control should redraw the paused atom');
  await page.selectOption('.dl-side select', '4');
  assert.equal(await page.locator('[data-dim]').isVisible(), false);
  await page.selectOption('.dl-side select', '-1');
  assert.equal(await page.locator('[data-dim]').isVisible(), true);
  await click('[data-charge="3"]');
  assert.equal(await read('.dl-particle:last-child b'), '23');
  await click('.dl-nav.next');
  assert.equal(await read('.dl-name'), 'Cobalto');
  await page.keyboard.press('Escape');
  await click('[data-page="ions"]');
  await click('.pt-cell');
  await click('.dl-close');
  await click('[data-page="tools"]');
  await click('[data-tool="0"]');
  assert.match(await read('dialog output'), /4Fe/);
  await click('.dismiss');
  await click('[data-tool="1"]');
  assert.match(await read('dialog output'), /18.015/);
  await click('.dismiss');
  await click('[data-tool="2"]');
  await click('.sol button');
  assert.match(await read('dialog output'), /Na/);
  await click('.dismiss');
  await click('[data-tool="3"]');
  await click('.dismiss');
  await click('[data-tool="4"]');
  await page.selectOption('dialog select', '15');
  await click('.dismiss');
  await click('[data-page="worksheet"]');
  await click('.worksheet .action');
  await click('#answers');
  assert.equal(await page.locator('.worksheet li').count(), 5);
  await click('[data-page="settings"]');
  await click('#suggest');
  await page.fill('textarea', 'Local test');
  await click('dialog .action');
  assert.match(await read('dialog output'), /salvo/);
  await click('.dismiss');
  await goto('elements/hydrogen/?lang=pt-BR');
  await page.waitForSelector('.dl-modal');
  assert.equal(await read('.dl-name'), 'Hidrogênio');
  await goto('shape/');
  await page.waitForSelector('#shCount');
  assert.equal(await read('#shCount'), '2 / 6');
  await page.mouse.move(705, 446);
  await page.mouse.down();
  await page.mouse.move(844, 562, { steps: 8 });
  await page.mouse.up();
  const rotation = await page.locator('#shMol').evaluate((el) => el.toDataURL());
  await page.mouse.move(705, 446);
  await page.mouse.down();
  await page.mouse.move(541, 352, { steps: 8 });
  await page.mouse.up();
  assert.notEqual(await page.locator('#shMol').evaluate((el) => el.toDataURL()), rotation);
  await click('[data-add="double"]');
  assert.equal(await read('#shAngle'), '120°');
  await click('[data-add="lone"]');
  assert.match(await read('.sh-ax-formula'), /AX₃E/);
  await click('[data-display="angles"]');
  await shot('angles');
  await click('#shRemove');
  assert.equal(await read('#shCount'), '0 / 6');
  await page.keyboard.press('1');
  assert.equal(await read('#shCount'), '1 / 6');
  await click('[data-view="real"]');
  await click('.extra [data-mol="H2O"]');
  assert.equal(await read('.sh-name-row:nth-child(4) .sh-name-value'), 'Bent');
  await click('[data-view="learn"]');
  await click('[data-lesson="6"]');
  assert.equal(await read('.sh-name-value'), 'Octahedral');
  await click('[data-view="practice"]');
  assert.equal(await page.locator('[data-answer]').count(), 4);
  await click('[title="Theme"]');
  await click('[title="Settings"]');
  await click('[data-close]');
  await goto('shape/#model/b1b1b1b1b1b1');
  await page.waitForFunction(() => document.querySelector('#shCount')?.textContent === '6 / 6');
  await click('[data-add="single"]');
  assert.equal(await read('#shCount'), '6 / 6');
  await click('[data-remove="1"]');
  assert.equal(await read('#shCount'), '5 / 6');
  await goto('flame/');
  await click('nav button:nth-child(3)');
  assert.match(await read('h1'), /Identify/);
  for (const width of [320, 390, 768, 900, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    for (const url of [
      '?lang=pt-BR',
      '?element=Na&lang=pt-BR',
      'elements/iron/?lang=pt-BR&page=1',
      'app',
      'privacy',
      'shape/',
      'elements/',
      'flame/',
    ]) {
      await goto(url);
      assert.ok(await fits(), url + ' overflow ' + width);
      if (width === 390 && url.includes('element=Na')) await shot('mobile-atom');
    }
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await goto('elements/');
  await click('a[href="/elements/hydrogen/"]');
  await page.waitForSelector('.facts');
  await click('.cta');
  assert.equal(await read('.dl-name'), 'Hidrogênio');
  await click('.dl-close');
  await click('#choose-language');
  await click('[data-lang="en"]');
  await page.waitForTimeout(500);
  assert.equal(await read('.table-options h2'), 'Periodic table');
  await click('[data-page="tools"]');
  await click('a[href="/shape/"]');
  await click('[data-add="lone"]');
  assert.equal(await read('#shCount'), '3 / 6');
  await goto('app');
  await page.locator('.app-scene').nth(4).scrollIntoViewIfNeeded();
  await page.waitForSelector('.app-scene.on');
  assert.equal(
    await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
    true,
  );
  await click('.app-promise a');
  await page.waitForSelector('.privacy-main');
  assert.deepEqual(errors, []);
  console.log('All desktop flows and 40 responsive route checks passed.');
} catch (e) {
  console.error(errors);
  await shot('error');
  throw e;
} finally {
  await browser.close();
}
