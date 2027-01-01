import { openBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
const { browser, context, errors } = await openBrowser();
try {
  await mkdir('.preview', { recursive: true });
  for (const width of [1440, 768, 390]) {
    for (const path of ['', 'shape/', 'elements/', 'app', 'privacy']) {
      const page = await context.newPage();
      await page.setViewportSize({ width, height: 900 });
      await page.goto('https://example.test/' + path);
      await page.waitForTimeout(180);
      const size = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]);
      console.log(
        width,
        path,
        ...size,
        ...(await page.evaluate(() =>
          Array.from(
            document.querySelectorAll('.privacy-main section,.scene-phone img,.app-lede,.app-notice'),
            (el) => {
              const { y, height } = el.getBoundingClientRect();
              return Math.round(y) + '/' + Math.round(height);
            },
          ),
        )),
      );
      await page.screenshot({
        path: '.preview/' + (path.split('/')[0] || 'home') + width + '.png',
        fullPage: true,
      });
      await page.close();
    }
  }
  console.log(errors);
} finally {
  await browser.close();
}
