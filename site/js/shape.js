import { geometry, presets, encodeModel, decodeModel } from './geometry.js';
import { studio } from './scene.js';
import { lower } from '../data/chemistry.js';
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const get = (key, initial) => {
  try {
    return JSON.parse(localStorage.getItem('shape.' + key)) ?? initial;
  } catch {
    return initial;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem('shape.' + k, JSON.stringify(v));
  } catch {}
};
const knownShapes = new Set(Object.values(presets).map((p) => geometry(p[3]).molecule));
const savedShapes = get('shapes', []);
const discovered = new Set(Array.isArray(savedShapes) ? savedShapes.filter((s) => knownShapes.has(s)) : []);
let groups = [1, 1],
  view = 'model',
  real = '',
  timer,
  score = Number(get('score', 0)) || 0;
let pt = get('pt', false);
const tr = (a, b) => (pt ? b : a);
const totalShapes = knownShapes.size;
const stage = studio($('#shMol'), {
  remove,
  angles(values) {
    $('#shAngle').textContent = values.length ? values.slice(0, 3).join('° · ') + '°' : '—';
  },
});
const settings = () =>
  Object.fromEntries(all('[data-display]').map((el) => [el.dataset.display, el.checked]));
function toast(message) {
  const el = $('.sh-toast');
  el.lastElementChild.textContent = message;
  el.classList.remove('away');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.add('away'), 3600);
}
const formula = (g) =>
  'A' +
  (g.count ? 'X' + (g.count > 1 ? lower(g.count) : '') : '') +
  (g.pairs ? 'E' + (g.pairs > 1 ? lower(g.pairs) : '') : '');
const translations = {
  Linear: 'Linear',
  Bent: 'Angular',
  'Trigonal planar': 'Trigonal plana',
  'Trigonal pyramidal': 'Piramidal trigonal',
  Tetrahedral: 'Tetraédrica',
  'Trigonal bipyramidal': 'Bipiramidal trigonal',
  Octahedral: 'Octaédrica',
  Seesaw: 'Gangorra',
  'T-shaped': 'Em T',
  'Square planar': 'Quadrada plana',
  'Square pyramidal': 'Piramidal quadrada',
  'Single bond': 'Ligação simples',
};
const name = (x) => (pt ? translations[x] || x : x);
const panel = document.createElement('section');
panel.className = 'sh-card extra';
$('.sh-right').prepend(panel);
function choose(key) {
  real = key;
  groups = [...presets[key][3]];
  view = 'real';
  render();
}
function remove(i) {
  if (i < 0 || i >= groups.length) return;
  groups.splice(i, 1);
  view = 'model';
  real = '';
  render();
}
function build(n) {
  if (groups.length >= 6) {
    toast(tr('All six slots are occupied.', 'Os seis espaços estão ocupados.'));
    return;
  }
  view = 'model';
  real = '';
  groups.push(n);
  render();
}
function render() {
  const g = geometry(groups),
    f = formula(g),
    spec = presets[real];
  const state =
    view === 'model' ? view + '/' + encodeModel(groups) : view === 'real' ? view + '/' + real : view;
  history.replaceState(null, '', '#' + state);
  document.title =
    { real: 'Real Molecules', model: 'Model', learn: 'Learn', practice: 'Practice' }[view] +
    ' · Molecular Shapes · Atomica';
  all('.sh-tab').forEach((t) => {
    const on = t.dataset.view === view;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on);
  });
  all('.sh-name-value').forEach((el, i) => {
    el.textContent = name(i ? g.molecule : g.electron);
    el.style.visibility = all('.sh-name input')[i].checked ? 'visible' : 'hidden';
  });
  $('#shCount').textContent = g.n + ' / 6';
  $('#shSlots').innerHTML = Array.from({ length: 6 }, (_, i) =>
    i >= g.n
      ? '<span class="sh-slot"></span>'
      : `<button type="button" class="sh-slot filled" aria-label="${tr('Remove', 'Remover')} ${groups[i] ? tr('atom', 'átomo') : tr('lone pair', 'par livre')} ${i + 1}" data-remove="${i}"><span class="sh-slot-bond ${groups[i] ? '' : 'pair'}"></span><span class="sh-slot-x" aria-hidden="true">×</span></button>`,
  ).join('');
  $('.sh-ax-formula').textContent = f;
  $('.sh-ax-meta').textContent =
    g.n + tr(' groups · ', ' grupos · ') + g.count + '×X' + (g.pairs ? ' · ' + g.pairs + '×E' : '');
  const stats = all('.sh-stat b');
  stats[0].textContent = g.n;
  stats[1].textContent = g.hybrid;
  stats[2].textContent = g.ideal;
  const polar = g.polar || real === 'HCN';
  $('.sh-polar').textContent = g.count < 2 ? '—' : polar ? 'Polar' : tr('Nonpolar', 'Apolar');
  $('.sh-polar').classList.toggle('polar', polar);
  const desc =
    g.n < 2
      ? tr(
          'Add a bond or a lone pair to see how the geometry changes.',
          'Adicione uma ligação ou um par livre para ver a geometria mudar.',
        )
      : tr(
          `${g.n} electron groups arrange themselves around the central atom. ${g.pairs ? 'Only bonded atoms count toward molecular geometry. Lone pairs still occupy space.' : 'Each group forms a bond. With no lone pairs, the molecular geometry follows the arrangement of the electron groups.'}`,
          `Os ${g.n} grupos se distribuem ao redor do átomo central. ${g.pairs ? 'Pares livres ocupam espaço, mas a geometria molecular considera apenas os átomos.' : 'Todos formam ligações, então as duas geometrias coincidem.'}`,
        );
  $('.sh-explain').textContent =
    g.count === 2 && g.n === 2
      ? tr(
          'Two bonding groups sit as far apart as possible. Their bonds point in opposite directions, giving a 180° angle. With no lone pairs on the central atom, the molecule is linear.',
          'Dois grupos de ligação se afastam ao máximo. As ligações apontam em sentidos opostos e formam um ângulo de 180°. Sem pares livres no átomo central, a molécula é linear.',
        )
      : desc;
  const examples = Object.keys(presets)
    .filter((key) => geometry(presets[key][3]).molecule === g.molecule)
    .slice(0, 4);
  $('.sh-try-k').hidden = !examples.length;
  $('.sh-chips').innerHTML = examples
    .map(
      (k) =>
        `<button class="sh-chip ${real === k ? 'active' : ''}" data-mol="${k}">${k.replace(/\d+/g, (n) => '<sub>' + n + '</sub>')}</button>`,
    )
    .join('');
  $('#sr-live').textContent = name(g.molecule) + ' · ' + f;
  $('#shMol').setAttribute('aria-label', (spec?.[0] || name(g.molecule)) + ' ' + f);
  stage.update(groups, g, settings(), spec);
  if (view !== 'practice' && knownShapes.has(g.molecule) && !discovered.has(g.molecule)) {
    discovered.add(g.molecule);
    save('shapes', [...discovered]);
    toast(tr('New shape unlocked! ', 'Nova forma! ') + name(g.molecule) + ' · ' + f);
  }
  $('.sh-ring text').textContent = discovered.size;
  $('.sh-ring circle:nth-child(2)').setAttribute(
    'stroke-dashoffset',
    119.4 * (1 - discovered.size / totalShapes),
  );
  $('.sh-collection-sub').textContent =
    discovered.size + tr(' of ' + totalShapes + ' unlocked', ' de ' + totalShapes + ' formas');
  $('.sh-build').hidden = view !== 'model';
  panel.hidden = view === 'model';
  $('.sh-left').classList.toggle('quiz', view === 'practice');
  if (view === 'real')
    panel.innerHTML = `<h3 class="sh-card-h">${tr('Real molecules', 'Moléculas reais')}</h3><h2>${lower(real)}</h2><p>${spec[0]}</p><div class="sh-chips">${Object.keys(
      presets,
    )
      .map(
        (k) =>
          `<button class="sh-chip ${real === k ? 'active' : ''}" data-mol="${k}">${k.replace(/\d+/g, (n) => '<sub>' + n + '</sub>')}</button>`,
      )
      .join('')}</div>`;
  if (view === 'learn')
    panel.innerHTML = `<h3 class="sh-card-h">${tr('Guided lessons', 'Aulas guiadas')}</h3><p>${tr('Choose a group count. Each bond counts as one group, even a double or triple bond.', 'Escolha o número de grupos. Ligações simples, duplas e triplas contam como um grupo cada.')}</p>${[2, 3, 4, 5, 6].map((n) => `<button class="lesson" data-lesson="${n}">${n} · ${name(geometry(Array(n).fill(1)).electron)}</button>`).join('')}`;
  if (view === 'practice') {
    $('.sh-toast').classList.add('away');
    const options = [
      g.molecule,
      ...[...new Set(Object.values(presets).map((p) => geometry(p[3]).molecule))]
        .filter((a) => a !== g.molecule)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3),
    ].sort(() => Math.random() - 0.5);
    panel.innerHTML = `<h3 class="sh-card-h">${tr('Practice', 'Prática')} · ${score}</h3><p>${tr('Which shape fits', 'Qual é a forma de')} ${lower(real)}?</p>${options.map((a) => `<button class="lesson" data-answer="${a}">${name(a)}</button>`).join('')}<p class="feedback" role="status"></p><button class="lesson" data-next hidden>${tr('Next', 'Próxima')} →</button>`;
  }
  $('.sh-cols').scrollTop = 0;
}
function next() {
  const keys = Object.keys(presets).filter((x) => x !== real);
  const k = keys[Math.floor(Math.random() * keys.length)];
  view = 'practice';
  real = k;
  groups = [...presets[k][3]];
  render();
}
function select(mode) {
  if (mode === 'practice') return next();
  if (mode === 'real') return choose(real || 'CO2');
  view = mode;
  real = '';
  if (mode === 'learn') groups = [1, 1];
  render();
}
function route() {
  const [mode, id] = location.hash.slice(1).split('/');
  if (mode === 'real' && Object.hasOwn(presets, id)) choose(id);
  else if (mode === 'learn' || mode === 'practice') select(mode);
  else {
    view = 'model';
    real = '';
    groups = decodeModel(id);
    render();
  }
}
const dialog = document.createElement('dialog');
dialog.className = 'sh-popup';
document.body.append(dialog);
function popup(title, html) {
  dialog.innerHTML = `<button class="sh-chip" style="float:right" data-close aria-label="Close">×</button><h2>${title}</h2>${html}`;
  dialog.showModal();
}
function collection() {
  popup(
    tr('Shape collection', 'Coleção de formas'),
    [...discovered]
      .map(
        (s) =>
          `<button class="lesson" data-mol="${Object.keys(presets).find((k) => geometry(presets[k][3]).molecule === s) || 'CO2'}">${name(s)}</button>`,
      )
      .join(''),
  );
}
function language() {
  document.documentElement.lang = pt ? 'pt-BR' : 'en';
  const labels = (selector, strings) =>
    all(selector).forEach((el, i) => {
      const t = Array.from(el.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
      if (t) t.textContent = strings[i];
    });
  labels(
    '.sh-tab-label',
    pt
      ? ['Modelo', 'Moléculas reais', 'Aprender', 'Praticar']
      : ['Model', 'Real Molecules', 'Learn', 'Practice'],
  );
  labels(
    '.sh-name-label',
    pt ? ['Geometria eletrônica', 'Geometria molecular'] : ['Electron geometry', 'Molecule geometry'],
  );
  labels(
    '.sh-build-btn>span',
    pt ? ['Simples', 'Dupla', 'Tripla', 'Par livre'] : ['Single', 'Double', 'Triple', 'Lone pair'],
  );
  labels(
    '.sh-toggle-row>span',
    pt
      ? ['Pares livres', 'Ângulos de ligação', 'Contorno eletrônico', 'Seta de polaridade']
      : ['Lone pairs', 'Bond angles', 'Electron outline', 'Polarity arrow'],
  );
  labels(
    '.sh-name h3,.sh-insights h3,.sh-collection-h,.sh-build-h,.sh-display h3',
    pt
      ? ['Nome', 'Análise', 'Coleção de formas', 'Montar', 'Exibir']
      : ['Name', 'Insights', 'Shape collection', 'Build', 'Display'],
  );
  labels('.sh-angle-k', [tr('Bond angles right now', 'Ângulos de ligação atuais')]);
  labels(
    '.sh-stat .sh-k',
    pt
      ? ['Grupos de elétrons', 'Hibridização', 'Ângulo ideal', 'Polaridade']
      : ['Electron groups', 'Hybridization', 'Ideal angle', 'Polarity'],
  );
  $('.sh-stat .sh-k').innerHTML = tr('Electron <br>groups', 'Grupos de <br>elétrons');
  labels('.sh-remove', [tr('Remove all', 'Remover tudo')]);
  labels('.sh-try-k', [tr('Try these molecules', 'Experimente estas moléculas')]);
  $('.sh-wordmark').textContent = tr('Molecular Shapes', 'Geometria molecular');
  $('.sh-hint').textContent = tr(
    'Drag to rotate · drag an atom to move it · double-click an atom to remove it',
    'Arraste para girar ou mover um átomo · dê dois cliques para remover',
  );
}
function settingsPanel() {
  popup(
    tr('Settings', 'Ajustes'),
    `<label>Zoom <input type="range" min="50" max="160" value="100"></label><button class="lesson" data-reset>${tr('Reset view', 'Restaurar vista')}</button><button class="lesson" data-collection>${tr('Shape collection', 'Coleção de formas')}</button>`,
  );
  dialog.querySelector('input').oninput = (e) => stage.zoom(+e.target.value / 100);
}
const actions = [
  settingsPanel,
  () => {
    const input = $('[data-display=outline]');
    input.click();
  },
  () => {
    const a = document.createElement('a');
    a.download = 'molecule.png';
    a.href = $('#shMol').toDataURL();
    a.click();
  },
  async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast(tr('Link copied', 'Link copiado'));
    } catch {
      popup('Link', '<input readonly>');
      dialog.querySelector('input').value = location.href;
      dialog.querySelector('input').select();
    }
  },
  () => render(),
  () => select('learn'),
];
for (const bar of ['.sh-rail', '.sh-dock'])
  all(bar + ' button').forEach((btn, i) => {
    btn.onclick = actions[i];
    btn.title = btn.ariaLabel = [
      'Adjust',
      'Electron outline',
      'Snapshot',
      'Link',
      'Reset view',
      'Guided lessons',
    ][i];
  });
all('.sh-tab').forEach((t) => {
  t.ariaLabel = t.textContent.trim();
  t.onclick = () => select(t.dataset.view);
});
all('.sh-build-btn').forEach((b, i) => (b.onclick = () => build((i + 1) % 4)));
all('.sh-display input').forEach((el) => {
  el.ariaLabel = el.closest('.sh-toggle-row').innerText;
  el.onchange = () => stage.options(settings());
});
all('.sh-name input').forEach(
  (el, i) =>
    (el.onchange = () => (all('.sh-name-value')[i].style.visibility = el.checked ? 'visible' : 'hidden')),
);
$('#shRemove').onclick = () => {
  groups = [];
  render();
};
$('.sh-collection').onclick = collection;
$('.sh-collection').onkeydown = (e) => {
  if (e.key === 'Enter') collection();
};
$('.sh-lang').onclick = () =>
  popup(
    'Language',
    '<button class="lesson" data-lang="en">English</button><button class="lesson" data-lang="pt">Português (Brasil)</button>',
  );
$('.sh-icon[title=Theme]').onclick = () => {
  document.body.classList.toggle('dark');
  save('dark', document.body.classList.contains('dark'));
};
$('.sh-icon[title=Fullscreen]').onclick = async () => {
  try {
    await (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen());
  } catch {
    toast('Fullscreen unavailable');
  }
};
$('.sh-icon[title=Settings]').onclick = settingsPanel;
document.body.classList.toggle('dark', get('dark', false));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (dialog.contains(b)) dialog.close();
  if (d.mol) choose(d.mol);
  if ('remove' in d) remove(+d.remove);
  if (d.lesson) {
    groups = Array(+d.lesson).fill(1);
    render();
  }
  if ('next' in d) next();
  if ('reset' in d) render();
  if ('collection' in d) collection();
  if (d.lang) {
    pt = d.lang === 'pt';
    save('pt', pt);
    language();
    render();
  }
  if (d.answer) {
    const correct = d.answer === geometry(groups).molecule;
    $('.feedback').textContent = correct ? tr('Correct!', 'Correto!') : tr('Try again', 'Tente novamente');
    b.disabled = true;
    b.style.color = correct ? 'var(--good)' : 'var(--bad)';
    if (correct) {
      save('score', ++score);
      all('[data-answer]').forEach((b) => (b.disabled = true));
      $('[data-next]').hidden = false;
    }
  }
});
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.metaKey || e.altKey || e.ctrlKey) return;
  if (view === 'model' && /^[123lL]$/.test(e.key)) build(+e.key || 0);
  if (view === 'model' && e.key === 'Backspace') remove(groups.length - 1);
  if (e.key === 'Escape') select('model');
});
window.addEventListener('hashchange', route);
if (discovered.size) $('.sh-toast').classList.add('away');
language();
route();
