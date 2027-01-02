import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('PWA manifest, service worker and registration ship in dist', () => {
  for (const file of ['dist/manifest.webmanifest', 'dist/sw.js', 'dist/register-sw.js']) {
    assert.ok(existsSync(file), file);
  }
  const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/tabela/');
  const sw = readFileSync('dist/sw.js', 'utf8');
  assert.match(sw, /atomica-v1/);
  assert.match(sw, /\/tabela\//);
  for (const route of ['tabela', 'ferramentas', 'compostos']) {
    const html = readFileSync(`dist/${route}/index.html`, 'utf8');
    assert.match(html, /\.webmanifest/, route);
    assert.match(html, /register-sw\.js/, route);
  }
});
