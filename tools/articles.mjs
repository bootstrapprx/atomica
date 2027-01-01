import { atoms, properties, measurements } from '../site/data/chemistry.js';
import { atlasRows } from '../site/data/atlas.js';
export function article(e) {
  const neighbor = (i, next) =>
    atoms[i]
      ? `<a href="/elements/${atoms[i].slug}/">${next ? '' : '← '}${atoms[i].name} (${atoms[i].s})${next ? ' →' : ''}</a>`
      : '';
  const rows = (pt) =>
    [...properties(e, pt), ...measurements(e, pt)]
      .map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`)
      .join('');
  const atlas = (pt) =>
    atlasRows(e, pt)
      .map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`)
      .join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e.name} (${e.s}) · Element ${e.n} | Atomica</title><link rel="icon" href="/atom.svg"><link rel="stylesheet" href="/element.css">
<script>
const query=new URLSearchParams(location.search);
let lang=query.get('lang');
try{lang ||= localStorage.getItem('atomica.lang')}catch{}
const pt=lang?.startsWith('pt');
document.documentElement.lang=pt?'pt-BR':'en';
const suffix=lang?'&lang='+encodeURIComponent(lang):'';
if(!query.has('page') && innerWidth>=768 && !/iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent)) location.replace('/?element=${e.s}'+suffix);
</script></head><body class="el-body"><main class="el-main">
<nav class="crumbs"><a href="/">Atomica</a> › <a href="/elements/">Elements</a> › ${e.name}</nav>
<header class="hero"><div class="tile"><small>${e.n}</small><b>${e.s}</b></div><div>
<h1><span lang="en">${e.name}</span><span lang="pt-BR">${e.pt}</span> (${e.s})</h1>
<p class="lede">${e.mass} · ${e.config}</p></div></header>
<a class="cta" href="/?element=${e.s}"><span lang="en">Open ${e.name} in the interactive periodic table</span><span lang="pt-BR">Abrir na tabela periódica interativa</span></a>
<section><h2><span lang="en">Key facts</span><span lang="pt-BR">Propriedades</span></h2>
<table class="facts"><tbody lang="en">${rows(false)}</tbody><tbody lang="pt-BR">${rows(true)}</tbody></table></section>
<section><h2><span lang="en">Atlas</span><span lang="pt-BR">Atlas do elemento</span></h2>
<table class="facts"><tbody lang="en">${atlas(false)}</tbody><tbody lang="pt-BR">${atlas(true)}</tbody></table></section>
${e.n > 92 ? '<small>* <span lang="en">Model estimate</span><span lang="pt-BR">Estimativa do modelo</span></small>' : ''}
<nav class="neighbours"><span>${neighbor(e.n - 2, false)}</span><span>${neighbor(e.n, true)}</span></nav>
<footer class="el-footer"><span>© 2026 Atomica</span><span><a href="/">Interactive periodic table</a> · <a href="/elements/">All elements</a> · <a href="/app">iPhone app</a></span></footer>
</main><script>
document.querySelector('.cta').href+=suffix;
for(const link of document.querySelectorAll('.neighbours a'))link.search=query;
</script></body></html>`;
}
