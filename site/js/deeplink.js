import { atoms, properties, measurements, chargeText, ionShells, details } from '../data/chemistry.js';
import { atomScene, orbitals } from './atom.js';
import { mountDensity } from './density-view.js';
import '../css/density.css';
export function inspect(e, q, pt, prefs, open, close, showDensity = false) {
  const tr = (en, br) => (pt ? br : en);
  const name = pt ? e.pt : e.name;
  const dialog = document.createElement('dialog');
  dialog.id = 'dl-root';
  const rows = (items) =>
    items.map(([k, v]) => `<div class="dl-kv"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const facts = properties(e, pt),
    more = measurements(e, pt, prefs);
  const shells = ionShells(e, q);
  const masses = details[e.s]?.[8] || [e.isotope];
  const charges = [...new Set([0, ...e.charges, q])];
  const detail = (k, v) => `<section class="dl-card"><h3>${k}</h3><dl>${rows(v)}</dl></section>`;
  dialog.innerHTML = `<section class="dl-modal">
 <header class="dl-header"><div class="dl-nums"><span class="dl-mass">${e.isotope}</span><span class="dl-atomic">${e.n}</span></div>
 <div class="dl-symbol">${e.s}${chargeText(q)}</div><div class="dl-title"><h2 class="dl-name">${name}</h2><div class="dl-sub">${e.category[+pt]} · ${tr('Period', 'Período')} ${e.period}</div></div>
 <button class="dl-close" aria-label="${tr('Close', 'Fechar')}">×</button></header>
 <button class="dl-nav prev" aria-label="${tr('Previous', 'Anterior')}">‹</button><button class="dl-nav next" aria-label="${tr('Next', 'Próximo')}">›</button>
 <div class="dl-body"><div class="dl-side">
 <div class="dl-atom-card">
 <button type="button" class="dl-density-open" data-density>
 <span aria-hidden="true"></span>${tr('Electron density', 'Densidade eletrônica')}<b aria-hidden="true">↗</b></button>
 <canvas class="atom" role="img" aria-label="${name} · ${shells.join(', ')}"></canvas>
 <div class="atom-tools"><button data-motion></button><button data-dim>2D</button><button data-rings>${tr('Orbits', 'Órbitas')}</button></div></div>
 <select aria-label="Orbital"><option value="-1">${tr('Structure', 'Estrutura')}</option><option value="density">${tr('Electron density', 'Densidade eletrônica')}</option>${orbitals.map((n, i) => `<option value="${i}">Orbital · ${n}</option>`).join('')}</select>
 <div class="dl-particles">${[tr('Protons', 'Prótons'), tr('Neutrons', 'Nêutrons'), tr('Electrons', 'Elétrons')].map((t, i) => `<div class="dl-particle"><b>${[e.n, e.isotope - e.n, e.n - q][i]}</b><span>${t}</span></div>`).join('')}</div>
 <div class="dl-tags">${charges.map((c) => `<button class="dl-tag ${c === q ? 'chosen' : ''}" data-charge="${c}">${e.s}${chargeText(c)}</button>`).join('')}</div>
 <div class="dl-chips">${shells.map((x, i) => `<span class="dl-chip">${'KLMNOPQ'[i]} · ${x}</span>`).join('')}</div>
 </div><div class="dl-main">
 <div class="dl-grid">${detail(tr('Identity', 'Identidade'), facts.slice(0, 8))}${detail(tr('Neutral atom', 'Átomo neutro'), facts.slice(8))}</div>
 <section class="dl-card"><h3>${tr('Isotope', 'Isótopo')}</h3><div class="dl-tags">${masses.map((n) => `<button class="dl-tag ${e.isotope === n ? 'chosen' : ''}" data-mass="${n}">${e.s}-${n}</button>`).join('')}</div></section>
 ${more.length ? detail(tr('Measurements and history', 'Medidas e história'), more) : ''}
 ${e.n > 92 ? tr('* Model estimate', '* Estimativa do modelo') : ''}
 <div class="dl-cta-row"><a class="dl-btn primary" href="/elements/${e.slug}/?page=1${pt ? '&lang=pt-BR' : ''}">${tr('Element page', 'Ficha completa')}</a><a class="dl-btn ghost" href="/elements/">${tr('All elements', 'Todos os elementos')}</a></div>
 </div></div></section>`;
  document.body.append(dialog);
  dialog.showModal();
  const $ = (s) => dialog.querySelector(s);
  const model = atomScene($('canvas'), shells, e.s, prefs);
  let density, resume;
  const finish = () => {
    density?.destroy();
    density = null;
    model.destroy();
    dialog.close();
    dialog.remove();
  };
  const dismiss = () => {
    finish();
    close();
  };
  const move = (step) => {
    open(atoms[(e.n - 1 + step + 118) % 118], 0, true, !!density);
  };
  const setViewURL = (inCloud) => {
    const url = new URL(location.href);
    if (inCloud) url.searchParams.set('view', 'density');
    else url.searchParams.delete('view');
    history.replaceState(history.state, '', url);
  };
  function exit() {
    density.destroy();
    density = null;
    dialog.classList.remove('in-cloud');
    $('.dl-modal').hidden = false;
    model.state.playing = resume;
    setViewURL(false);
    $('[data-density]').focus({ preventScroll: true });
  }
  function enter() {
    if (density) return;
    resume = model.state.playing;
    model.state.playing = false;
    $('.dl-modal').hidden = true;
    dialog.classList.add('in-cloud');
    density = mountDensity(dialog, {
      e,
      q,
      pt,
      mass: $('.dl-mass').textContent,
      speed: model.state.speed,
      playing: resume && !matchMedia('(prefers-reduced-motion: reduce)').matches,
      exit,
      dismiss,
      move,
    });
    setViewURL(true);
  }
  $('[data-density]').onclick = enter;
  const label = () => {
    $('[data-motion]').textContent = model.state.playing ? tr('Pause', 'Pausar') : tr('Play', 'Iniciar');
  };
  label();
  $('[data-motion]').onclick = () => {
    model.state.playing = !model.state.playing;
    label();
  };
  $('[data-dim]').onclick = (ev) => {
    model.state.flat = !model.state.flat;
    ev.target.textContent = model.state.flat ? '3D' : '2D';
  };
  $('[data-rings]').onclick = (ev) => {
    model.state.rings = !model.state.rings;
    ev.target.setAttribute('aria-pressed', model.state.rings);
  };
  const select = $('select');
  select.onchange = () => {
    if (select.value === 'density') {
      select.value = String(model.state.orbital);
      return enter();
    }
    const orbital = +select.value;
    model.orbital(orbital);
    $('[data-rings]').hidden = $('[data-dim]').hidden = orbital >= 0;
  };
  if (prefs.orbital) {
    select.value = '0';
    select.onchange();
  }
  $('.dl-close').onclick = dismiss;
  $('.prev').onclick = () => move(-1);
  $('.next').onclick = () => move(1);
  dialog.oncancel = (ev) => {
    ev.preventDefault();
    if (density) density.escape();
    else dismiss();
  };
  dialog.onkeydown = (ev) => {
    if (ev.target.tagName === 'SELECT') return;
    if (ev.key === 'ArrowRight') move(1);
    if (ev.key === 'ArrowLeft') move(-1);
  };
  dialog.onclick = (ev) => {
    if (ev.target === dialog) dismiss();
    const { charge, mass } = ev.target.dataset;
    if (charge != null) {
      open(e, +charge, true);
    }
    if (mass) {
      $('.dl-mass').textContent = mass;
      $('.dl-particle:nth-child(2) b').textContent = mass - e.n;
      dialog.querySelectorAll('[data-mass]').forEach((el) => el.classList.toggle('chosen', el === ev.target));
    }
  };
  if (showDensity) enter();
  return finish;
}
