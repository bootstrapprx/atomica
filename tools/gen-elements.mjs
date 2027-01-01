// One-off static generator: writes a detail article for every element that
// does not already have a hand-authored page in site/elements/<slug>/.
// Hydrogen is authored by hand with the full captured dataset; the remaining
// pages use the compact periodic-table data and share the same article design.
// Run: node tools/gen-elements.mjs
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ELEMENTS } from '../site/data/elements.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.join(root, '..', 'site', 'elements');

const CATEGORY = {
  alkali: 'Alkali metal', alkaline: 'Alkaline earth metal', transition: 'Transition metal',
  post: 'Post-transition metal', metalloid: 'Metalloid', nonmetal: 'Reactive nonmetal',
  halogen: 'Halogen', noble: 'Noble gas', lanth: 'Lanthanide', act: 'Actinide',
};
const BLOCK = {
  alkali: 's-block', alkaline: 's-block', transition: 'd-block', post: 'p-block',
  metalloid: 'p-block', nonmetal: 'p-block', halogen: 'p-block', noble: 'p-block',
  lanth: 'f-block', act: 'f-block',
};

function periodOf(e) {
  if (e.r <= 7) return e.r;
  return e.r === 9 ? 6 : 7; // f-block rows in the compact grid
}

function page(e, prev, next) {
  const cat = CATEGORY[e.cat] || 'Element';
  const block = e.n <= 2 ? 's-block' : BLOCK[e.cat] || '';
  const period = periodOf(e);
  const title = `${e.name} (${e.s}) – Element ${e.n}: Properties & Atomic Structure | Zperiod`;
  const desc = `${e.name} (${e.s}) is element ${e.n}, a ${cat.toLowerCase()}. Open ${e.name} in Zperiod's interactive periodic table for properties, isotopes, uses and a 3D atom model.`;
  const redirect = `(function(){try{var u=navigator.userAgent,q=new URLSearchParams(location.search);if(/iPhone|iPod/i.test(u)||(/Android/i.test(u)&&/Mobile/i.test(u))||innerWidth<768||q.has("page"))return;var l=q.get("lang");location.replace("/?element=${e.s}"+(l?"&lang="+encodeURIComponent(l):""))}catch(err){}})();`;
  const neighborNav = `<nav class="neighbours" aria-label="Neighbouring elements">
    <span>${prev ? `<a href="/elements/${prev.slug}/">← ${prev.name} (${prev.s})</a>` : ''}</span>
    <span>${next ? `<a href="/elements/${next.slug}/">${next.name} (${next.s}) →</a>` : ''}</span>
  </nav>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>${redirect}</script>
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://zperiod.app/elements/${e.slug}/">
<link rel="icon" type="image/svg+xml" href="/assets/brand/logo.svg">
<link rel="stylesheet" href="/css/element.css">
</head>
<body class="el-body">
<main class="el-main">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Zperiod</a><span class="sep" aria-hidden="true">›</span><a href="/elements/">Elements</a><span class="sep" aria-hidden="true">›</span>${e.name}</nav>
<header class="hero">
<div class="tile" aria-hidden="true"><small>${e.n}</small><b>${e.s}</b></div>
<div><h1>${e.name} (${e.s})</h1><p class="lede">${e.name} (${e.s}) is element ${e.n}, a ${cat.toLowerCase()} in period ${period}${block ? `, ${block}` : ''}. Explore its properties and 3D atom in the interactive periodic table.</p></div>
</header>
<a class="cta" href="/?element=${e.s}">Open ${e.name} in the interactive periodic table</a>
<section><h2>Key facts</h2><table class="facts"><tbody>
<tr><th scope="row">Atomic number</th><td>${e.n}</td></tr>
<tr><th scope="row">Symbol</th><td>${e.s}</td></tr>
<tr><th scope="row">Element category</th><td>${cat}</td></tr>
<tr><th scope="row">Period</th><td>${period}</td></tr>
<tr><th scope="row">Block</th><td>${block.replace('-block', '')}</td></tr>
</tbody></table></section>
<section><h2>Explore ${e.name}</h2><p>Atomic mass, electron configuration, oxidation states, isotopes, uses, hazards and the 3D atom model are available for ${e.name} inside the interactive periodic table.</p>
<p style="margin-top:12px"><a class="cta" style="margin:0" href="/?element=${e.s}">Launch the interactive table</a></p></section>
${neighborNav}
<footer class="el-footer"><span>© 2026 Zperiod</span><span class="flinks"><a href="/">Interactive periodic table</a> · <a href="/elements/">All elements</a> · <a href="/app">Zperiod for iPhone</a></span></footer>
</main>
</body>
</html>
`;
}

let written = 0;
for (let i = 0; i < ELEMENTS.length; i++) {
  const e = ELEMENTS[i];
  const dir = path.join(outRoot, e.slug);
  const file = path.join(dir, 'index.html');
  try {
    await access(file);
    continue; // hand-authored page exists (Hydrogen)
  } catch { /* missing -> generate */ }
  const prev = ELEMENTS[i - 1] || null;
  const next = ELEMENTS[i + 1] || null;
  await mkdir(dir, { recursive: true });
  await writeFile(file, page(e, prev, next), 'utf8');
  written++;
}
console.log(`gen-elements: wrote ${written} element pages (others already present)`);
