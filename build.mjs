import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { atoms } from './site/data/chemistry.js';
import { article } from './tools/articles.mjs';
import { illustrate } from './tools/phones.mjs';

const routes = ['', 'app/', 'elements/', 'privacy/', 'shape/', 'flame/', 'compostos/', 'tabela/', 'ferramentas/', 'laboratorio/'];
await build({
  configFile: false,
  root: resolve('site'),
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'phone-drawings',
      resolveId(id) {
        if (id.startsWith('/illustrations/')) return { id, external: true };
      },
    },
  ],
  build: {
    outDir: resolve('dist'),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rolldownOptions: { input: routes.map((path) => resolve('site', path + 'index.html')) },
  },
});
await illustrate();
await copyFile('site/css/element.css', 'dist/element.css');
await copyFile('site/atom.svg', 'dist/atom.svg');
await copyFile('site/manifest.webmanifest', 'dist/manifest.webmanifest');
await copyFile('site/sw.js', 'dist/sw.js');
await copyFile('site/register-sw.js', 'dist/register-sw.js');
for (const e of atoms) {
  const path = 'elements/' + e.slug + '/';
  routes.push(path);
  await mkdir('dist/' + path, { recursive: true });
  await writeFile('dist/' + path + 'index.html', article(e));
}
for (const route of routes.slice(1))
  await copyFile('dist/' + route + 'index.html', 'dist/' + route.slice(0, -1) + '.html');
console.log('Built', routes.length, 'pages and clean URL aliases.');
