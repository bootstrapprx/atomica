import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
export async function openBrowser() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || '/usr/bin/chromium-browser',
    args: ['--disable-dev-shm-usage'],
    timeout: 12000,
  });
  const context = await browser.newContext();
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (e) => errors.push(String(e))));
  const base = resolve('dist');
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://example.test') return route.abort();
    let file = resolve(base, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(base + sep) && file !== base) return route.abort();
    if (existsSync(file + '/index.html')) file += '/index.html';
    if (!existsSync(file)) {
      errors.push(file);
      return route.abort();
    }
    return route.fulfill({ path: file });
  });
  return { browser, context, errors };
}
