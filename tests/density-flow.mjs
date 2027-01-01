import { openBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { browser, context, errors } = await openBrowser();
const page = await context.newPage();
page.setDefaultTimeout(4800);
const go = (path) => page.goto('https://example.test/?lang=pt-BR&' + path);
const click = (selector) => page.locator(selector).click();
const action = (name) => click(`[data-cloud-action="${name}"]`);
const mode = (name) => click(`[data-cloud-mode="${name}"]`);
const shot = async (name) => {
  await page.waitForTimeout(110);
  await page.screenshot({ path: '.preview/' + name + '.png' });
};
const paint = () =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
const field = () => page.locator('canvas.cloud-canvas').evaluate((el) => el.toDataURL());
try {
  await mkdir('.preview', { recursive: true });
  await page.setViewportSize({ width: 1111, height: 953 });
  await go('element=H');
  await page.waitForTimeout(550);
  await shot('entry');
  await click('[data-density]');
  await page.waitForSelector('.cloud-canvas');
  await shot('hydrogen');
  assert.equal(await page.locator('.cloud-config').innerText(), '1s¹');
  assert.equal(await page.locator('.cloud-radius').innerText(), 'r = 53 pm');
  const initial = await field();
  await page.waitForTimeout(220);
  assert.ok((await field()) !== initial, 'The field should animate');
  await action('motion');
  await paint();
  const held = await field();
  await page.waitForTimeout(160);
  assert.ok(held === (await field()), 'Pause must stop the projection');
  await action('trails');
  await paint();
  assert.ok(held !== (await field()), 'Light streaks can be disabled');
  await action('in');
  await action('reset');
  await paint();
  const beforeDrag = await field();
  await page.mouse.move(744, 512);
  await page.mouse.down();
  await page.mouse.move(885, 571, { steps: 4 });
  await page.mouse.up();
  await paint();
  assert.ok(beforeDrag !== (await field()), 'Dragging rotates the field while paused');
  await action('help');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.cloud-help', { state: 'hidden' });
  await action('next');
  assert.equal(await page.locator('.cloud-config').innerText(), '1s²');
  await action('return');
  await page.waitForSelector('.dl-modal');
  assert.equal(await page.locator('.dl-name').innerText(), 'Hélio');
  await page.selectOption('.dl-side select', '4');
  await click('[data-density]');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.dl-side select').inputValue(), '4');
  await page.selectOption('.dl-side select', 'density');
  await action('close');
  assert.equal(await page.locator('dialog').count(), 0);
  await go('element=Fe&charge=3&view=density');
  await page.waitForSelector('.cloud-canvas');
  await shot('iron-density');
  assert.equal(await page.locator('.cloud-count b').innerText(), '23 e⁻');
  await mode('orbitals');
  await click('[data-level="3d"]');
  await click('[data-shape="8"]');
  await shot('iron-orbital');
  await mode('shells');
  await click('[data-shell="2"]');
  await shot('iron-shells');
  assert.match(await page.locator('.cloud-canvas').getAttribute('aria-label'), /2s² 2p⁶$/);
  await go('element=H&charge=1&view=density');
  await page.waitForSelector('.cloud-empty');
  assert.equal(await page.locator('.cloud-count b').innerText(), '0 e⁻');
  for (const [width, height] of [
    [390, 844],
    [768, 900],
    [320, 650],
    [844, 390],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await go('element=' + (width === 320 ? 'Rg' : 'H') + '&view=density');
    await page.waitForSelector('.cloud-canvas');
    await shot('density' + width);
    const overflow = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          'html,dialog,.cloud-view,.cloud-tools,.cloud-info header,.cloud-card,.cloud-scroll',
        ),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className || el.tagName),
    );
    assert.deepEqual(overflow, [], 'Overflow at ' + width + ' ' + overflow.join(', '));
    await mode('orbitals');
    await mode('shells');
    await mode('density');
    await action('return');
    await page.waitForSelector('.dl-modal');
    if (width === 320) {
      await page.waitForTimeout(470);
      await shot('entry320');
    }
  }
  assert.deepEqual(errors, []);
  console.log('Electron density, shells, orbitals, motion, ions, navigation and 5 viewport sizes passed.');
} catch (e) {
  console.error(errors);
  await shot('density-error');
  throw e;
} finally {
  await browser.close();
}
