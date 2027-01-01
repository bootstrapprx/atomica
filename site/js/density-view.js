import { chargeText, ionShells } from '../data/chemistry.js';
import { orbitals } from './atom.js';
import { probabilityLevels } from './density-model.js';
import { densityScene, shellColors } from './density-scene.js';

const icon = (shape) => `<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"
  fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
const pause = icon('<path d="M8 5v14m8-14v14" stroke-width="3"/>');
const play = icon('<path d="M7 4v16l12-8z" fill="currentColor"/>');
const reset = icon('<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>');
// Horseshoe magnet — toggles the magnetic dipole field lines.
const magnet = icon('<path d="M6 3v8a6 6 0 0 0 12 0V3"/><path d="M6 3h4v5H6zM14 3h4v5h-4z" fill="currentColor" stroke="none"/><path d="M9 21l3-4 3 4"/>');
const shellName = (n) => 'KLMNOPQ'[n - 1];

// Mounted only while the extra view is open. The structure card stays intact underneath.
export function mountDensity(dialog, { e, q, pt, mass, playing, speed, exit, dismiss, move }) {
  const tr = (a, b) => (pt ? b : a);
  const name = pt ? e.pt : e.name;
  const levels = probabilityLevels(e, q);
  const shells = ionShells(e, q);
  const total = e.n - q;
  const root = document.createElement('section');
  root.className = 'cloud-view';
  root.setAttribute('aria-label', tr('Electron density', 'Densidade eletrônica'));
  const control = (id, title, glyph) =>
    `<button data-cloud-action="${id}" aria-label="${title}" title="${title}">${glyph}</button>`;
  const explanation = [
    tr(
      'The dots sample the electron density across the selected shells. Brighter regions are more likely.',
      'Os pontos mostram onde há maior chance de encontrar um elétron. As regiões mais claras têm maior densidade.',
    ),
    tr(
      'Explore a single orbital. Its lobes and nodes show how the probability varies with direction and distance.',
      'Explore um orbital. Os lobos e nós mostram como a probabilidade varia com a direção e a distância.',
    ),
    tr(
      'Each color marks a shell. Choose a letter to see its distribution alone.',
      'Cada cor identifica uma camada. Selecione uma letra para ver apenas a distribuição daquela camada.',
    ),
  ];
  const views = ['density', 'orbitals', 'shells'];
  const modes = tr(['Density', 'Orbitals', 'Shells'], ['Densidade', 'Orbitais', 'Camadas']);
  root.innerHTML = `<div class="cloud-info">
    <header class="${name.length > 11 || (e.s.length > 1 && q) ? 'dense' : ''}"><div class="cloud-numbers"><span>${mass}</span><span>${e.n}</span></div>
      <strong>${e.s}${chargeText(q)}</strong><h2>${name}</h2></header>
    <div class="cloud-scroll">
     <div class="cloud-card">
      <div class="cloud-label">${tr('Electron configuration', 'Configuração eletrônica')}</div>
      <div class="cloud-config">${levels.map((l) => l.config).join(' ') || '—'}</div>
      <div class="cloud-label">${tr('View', 'Visualização')}</div>
      <div class="cloud-tabs" role="group" aria-label="${tr('View', 'Visualização')}">
        ${views.map((id, i) => `<button data-cloud-mode="${id}">${modes[i]}</button>`).join('')}
      </div>
      <div class="cloud-filter" ${!total ? 'hidden' : ''}>
        <div class="cloud-label" data-group></div><div class="cloud-options"></div>
        <div class="cloud-shapes"></div>
      </div>
      <div class="cloud-count"><span>${tr('Electrons per shell', 'Elétrons por camada')}</span><b>${total} e⁻</b></div>
      <div class="cloud-rows">${shells
        .map((count, i) => {
          const capacity = 2 * (i + 1) ** 2;
          return `<div><b>${shellName(i + 1)}</b><span><i style="width:${(100 * count) / capacity}%;--shell:${shellColors[i]}"></i></span><b>${count}/${capacity}</b></div>`;
        })
        .join('')}</div>
      <div class="cloud-description"><p aria-live="polite"></p>
        <small>${tr('Hydrogen-like radial model with Slater screening.', 'Modelo radial hidrogenoide com blindagem de Slater.')}</small>
      </div>
     </div>
    </div>
    <div class="cloud-browse">
      ${control('previous', tr('Previous element', 'Elemento anterior'), '‹')}
      <span>${e.n} / 118</span>
      ${control('next', tr('Next element', 'Próximo elemento'), '›')}
    </div>
   </div>
   <div class="cloud-stage">
     <canvas class="cloud-canvas" tabindex="0" role="img"></canvas>
     <div class="cloud-radius" title="${tr('Outermost radial peak', 'Pico radial mais externo')}"></div>
     ${control('close', tr('Close element', 'Fechar elemento'), '×')}
     <div class="cloud-empty" ${total ? 'hidden' : ''}>${tr('This ion has no electrons.', 'Este íon não tem elétrons.')}</div>
     <div class="cloud-help" hidden>
       <h3>${tr('Reading the cloud', 'Como ler a nuvem')}</h3>
       <p>${tr(
         'The dots are samples of probability, not electron paths. The magnet toggle draws the magnetic dipole field of the unpaired electrons, integrated from B(r).',
         'Os pontos representam probabilidades, não trajetórias dos elétrons. O botão do ímã desenha o campo dipolo magnético dos elétrons desemparelhados, integrado a partir de B(r).',
       )}</p>
       <p>${tr(
         'The radius marks the largest peak radius among the displayed subshells, in picometres. Each selection is scaled to fit.',
         'O raio indica a maior distância de pico entre os subníveis exibidos, em picômetros. A escala se ajusta à seleção.',
       )}</p>
       <p>${tr(
         'Drag to rotate. Use + and − to zoom. Double-click to reset.',
         'Arraste para girar. Use + e − para aproximar e afastar. Dois toques restauram a vista.',
       )}</p>
     </div>
     <div class="cloud-tools">
       ${control('motion', tr('Pause', 'Pausar'), pause)}
       <div class="cloud-views"><button data-cloud-action="return">${tr('Structure', 'Estrutura')}</button>
        <span>${tr('Cloud', 'Nuvem')}</span></div>
       <div class="cloud-zoom">
         ${control('out', tr('Zoom out', 'Afastar'), '−')}
         ${control('reset', tr('Reset view', 'Restaurar vista'), reset)}
         ${control('in', tr('Zoom in', 'Aproximar'), '+')}
       </div>
       ${control('trails', tr('Magnetic dipole field', 'Campo dipolo magnético'), magnet)}
       ${control('help', tr('Help', 'Ajuda'), '?')}
     </div>
   </div>`;
  dialog.append(root);
  const $ = (selector) => root.querySelector(selector);
  const action = (id) => $(`[data-cloud-action="${id}"]`);
  const canvas = $('canvas');
  const scene = densityScene(canvas, { playing, speed });
  let mode = 'density',
    shell = 0;
  let selected = levels.at(-1);
  let orbital = selected?.l ** 2;
  // Light trails are off by default: they used to bury the cloud under a
  // generic yellow/green tangle. The button still enables them on demand.
  const trailState = { density: false, orbitals: false, shells: false };
  const noElectrons = tr('No electron density for this ion.', 'Este íon não tem densidade eletrônica.');

  function motion() {
    const button = action('motion');
    button.innerHTML = playing ? pause : play;
    button.ariaLabel = button.title = playing ? tr('Pause', 'Pausar') : tr('Play', 'Iniciar');
    scene.motion(playing);
  }
  function updateTrails() {
    action('trails').setAttribute('aria-pressed', trailState[mode]);
    scene.streaks(trailState[mode]);
  }
  function update() {
    const isOrbital = mode === 'orbitals';
    const visible = !total ? [] : isOrbital ? [selected] : levels.filter((l) => !shell || shell === l.n);
    const peak = scene.setField(visible, mode, isOrbital ? orbital : null, e);
    updateTrails();
    $('.cloud-radius').textContent = peak ? `r = ${Math.round(peak)} pm` : '';
    canvas.ariaLabel =
      name + ' · ' + modes[views.indexOf(mode)] + ' · ' + visible.map((l) => l.config).join(' ');
    $('.cloud-description p').textContent = total ? explanation[views.indexOf(mode)] : noElectrons;
    for (const button of root.querySelectorAll('[data-cloud-mode]')) {
      button.setAttribute('aria-pressed', button.dataset.cloudMode === mode);
      button.disabled = !total;
    }
    $('.cloud-rows').classList.toggle('colored', mode === 'shells');
    if (!total) return;
    $('[data-group]').textContent = isOrbital ? tr('Subshell', 'Subnível') : modes[2];
    const pill = (type, value, text, on) =>
      `<button data-${type}="${value}" aria-pressed="${on}">${text}</button>`;
    const options = $('.cloud-options'),
      shapes = $('.cloud-shapes');
    const focus = document.activeElement;
    const activeChoice = focus?.closest('.cloud-options,.cloud-shapes')
      ? ['shell', 'level', 'shape'].find((k) => Object.hasOwn(focus.dataset, k))
      : null;
    if (isOrbital) {
      options.innerHTML = levels.map((l) => pill('level', l.label, l.label, l === selected)).join('');
      const first = selected.l ** 2;
      shapes.innerHTML = Array.from({ length: 2 * selected.l + 1 }, (_, i) =>
        pill('shape', first + i, selected.n + orbitals[first + i], first + i === orbital),
      ).join('');
    } else {
      options.innerHTML =
        (shells.length > 1 ? pill('shell', 0, tr('All', 'Todas'), !shell) : '') +
        shells
          .map((_, i) => pill('shell', i + 1, shellName(i + 1), shell === i + 1 || shells.length === 1))
          .join('');
      shapes.innerHTML = '';
    }
    if (activeChoice)
      $(`[data-${activeChoice}="${focus.dataset[activeChoice]}"]`)?.focus({ preventScroll: true });
  }
  const actions = {
    previous: () => move(-1),
    next: () => move(1),
    close: dismiss,
    return: exit,
    motion() {
      playing = !playing;
      motion();
    },
    trails() {
      trailState[mode] = !trailState[mode];
      updateTrails();
    },
    reset: scene.reset,
    in: () => scene.changeZoom(1.25),
    out: () => scene.changeZoom(0.8),
    help() {
      const help = $('.cloud-help');
      help.hidden = !help.hidden;
      action('help').setAttribute('aria-expanded', !help.hidden);
    },
  };
  root.onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if (d.cloudAction) return actions[d.cloudAction]();
    if (d.cloudMode) mode = d.cloudMode;
    else if (d.shell !== undefined) shell = shell === +d.shell ? 0 : +d.shell;
    else if (d.level) {
      selected = levels.find((l) => l.label === d.level);
      orbital = selected.l ** 2;
    } else if (d.shape !== undefined) orbital = +d.shape;
    update();
  };
  for (const id of ['motion', 'trails', 'out', 'in', 'reset']) action(id).disabled = !total;
  action('help').setAttribute('aria-expanded', false);
  motion();
  update();
  root.tabIndex = -1;
  root.focus({ preventScroll: true });
  return {
    escape() {
      if (!$('.cloud-help').hidden) actions.help();
      else exit();
    },
    destroy() {
      scene.destroy();
      root.remove();
    },
  };
}
