import { atomScene, orbitals } from './atom.js';
import { balance, molarMass, reactions } from './calculate.js';
import { lower } from '../data/chemistry.js';
export function toolsPage(root, tr) {
  const names = tr(
    [
      'Equation Balancer',
      'Molar Mass',
      'Solubility Table',
      'Virtual Lab',
      'SPDF Orbital Atlas',
      'Molecular Shapes',
      'Flame Studio',
    ],
    [
      'Balancear equações',
      'Massa molar',
      'Tabela de solubilidade',
      'Laboratório virtual',
      'Atlas de orbitais SPDF',
      'Geometria molecular',
      'Teste de chama',
    ],
  );
  const icon = ['⇌', 'Σ', 'Na⁺', '⚗', '✺', '⚛', '♨'];
  root.innerHTML = `<section class="workspace"><h2>${tr('Chemistry Tools', 'Ferramentas de química')}</h2><div class="tool-cards">${names
    .map((title, i) => {
      const tag = i >= 5 ? 'a' : 'button';
      return `<${tag} class="paper" ${i >= 5 ? 'href="/' + (i === 5 ? 'shape' : 'flame') + '/"' : 'data-tool="' + i + '"'}><span>${icon[i]}</span><h3>${title}</h3></${tag}>`;
    })
    .join('')}</div></section>`;
  root.querySelectorAll('[data-tool]').forEach((btn) => (btn.onclick = () => show(+btn.dataset.tool)));
  function show(i) {
    const dialog = document.createElement('dialog');
    dialog.className = 'popup';
    dialog.innerHTML = `<button class="dismiss">×</button><h2>${names[i]}</h2><div id="content"></div>`;
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('button').onclick = () => dialog.close();
    const box = dialog.querySelector('#content');
    let stop = () => {};
    dialog.onclose = () => {
      stop();
      dialog.remove();
    };
    if (i < 2) {
      box.innerHTML = `<form><input required maxlength="300" aria-label="Formula" value="${i ? 'H2O' : 'Fe + O2 → Fe2O3'}"><button class="action">${tr('Calculate', 'Calcular')}</button></form><output aria-live="polite"></output>`;
      const form = box.querySelector('form'),
        out = box.querySelector('output');
      form.onsubmit = (event) => {
        event?.preventDefault();
        try {
          const val = form.querySelector('input').value;
          if (!i) out.textContent = balance(val);
          else {
            const { parts, total } = molarMass(val);
            out.innerHTML = `<strong>${total.toFixed(4)} g/mol</strong>${parts.map((p) => `<div class="result">${p.n} × ${p.symbol} <b>${p.mass.toFixed(4)} · ${((100 * p.mass) / total).toFixed(2)}%</b></div>`).join('')}${parts.some((p) => p.isotope) ? '<small>Approximation using isotope mass numbers.</small>' : ''}`;
          }
        } catch (err) {
          out.textContent = tr(err.message, 'Confira os símbolos, os índices e a equação.');
        }
      };
      form.onsubmit();
    } else if (i === 2) {
      const anions = ['Cl⁻', 'NO₃⁻', 'SO₄²⁻', 'CO₃²⁻', 'OH⁻'];
      const matrix = {
        'Na⁺': 'SSSSS',
        'K⁺': 'SSSSS',
        'Ca²⁺': 'SSPIP',
        'Ba²⁺': 'SSIIS',
        'Ag⁺': 'ISPIR',
        'Pb²⁺': 'PSIII',
        'Cu²⁺': 'SSIII',
        'Mg²⁺': 'SSSII',
      };
      const labels = {
        S: tr('Soluble', 'Solúvel'),
        I: tr('Insoluble', 'Insolúvel'),
        P: tr('Slightly soluble', 'Pouco solúvel'),
        R: tr('Reacts', 'Reage'),
      };
      box.innerHTML = `<table class="sol"><thead><tr><th></th>${anions.map((a) => '<th>' + a + '</th>').join('')}</tr></thead><tbody>${Object.entries(
        matrix,
      )
        .map(
          ([c, codes]) =>
            `<tr><th>${c}</th>${[...codes].map((k, j) => `<td><button class="${k}" title="${c} + ${anions[j]} · ${labels[k]}">${k}</button></td>`).join('')}</tr>`,
        )
        .join(
          '',
        )}</tbody></table><output>${tr('Select a pair of ions.', 'Selecione um par de íons.')}</output>`;
      box
        .querySelectorAll('button')
        .forEach((b) => (b.onclick = () => (box.querySelector('output').textContent = b.title)));
    } else if (i === 3) {
      box.innerHTML = `<canvas width="460" height="305" class="beaker"></canvas><label>${tr('Tilt', 'Inclinação')} <input type="range" min="-55" max="55" value="0"></label><button class="action">${tr('Refill', 'Encher')}</button>`;
      const c = box.querySelector('canvas'),
        ctx = c.getContext('2d'),
        input = box.querySelector('input');
      let fluid = 148,
        ang = 0,
        frame;
      c.onpointermove = (e) => {
        if (e.buttons) input.value = 110 * (e.offsetX / c.clientWidth - 0.5);
      };
      box.querySelector('button').onclick = () => {
        input.value = 0;
        fluid = 148;
      };
      function draw(t) {
        ang += ((input.value * Math.PI) / 180 - ang) * 0.16;
        fluid = Math.min(fluid, Math.max(10, 205 - 99 * Math.abs(Math.tan(ang))));
        ctx.clearRect(0, 0, 460, 305);
        ctx.save();
        ctx.translate(230, 152);
        ctx.rotate(ang);
        ctx.strokeStyle = '#96abbc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-100, -105);
        ctx.lineTo(-100, 100);
        ctx.lineTo(100, 100);
        ctx.lineTo(100, -105);
        ctx.stroke();
        ctx.clip();
        ctx.rotate(-ang);
        const y = (100 - fluid) * Math.cos(ang);
        ctx.fillStyle = '#81c7efaa';
        ctx.fillRect(-180, y, 360, 300);
        for (let j = 0; j < 85; j++) {
          ctx.fillStyle = '#ffffff88';
          ctx.beginPath();
          ctx.arc(Math.sin(j * 723) * 130, y + ((((j * 23 - t * 0.03) % 200) + 200) % 200), 3, 0, 7);
          ctx.fill();
        }
        ctx.restore();
        frame = requestAnimationFrame(draw);
      }
      draw(0);
      stop = () => cancelAnimationFrame(frame);
    } else {
      box.innerHTML = `<select aria-label="Orbitals">${orbitals.map((x, j) => `<option value="${j}">${x}</option>`).join('')}</select><canvas class="atom"></canvas><button class="action">Ⅱ / ▶</button>`;
      const scene = atomScene(box.querySelector('canvas'), [], '');
      scene.orbital(0);
      box.querySelector('select').onchange = (e) => scene.orbital(+e.target.value);
      box.querySelector('button').onclick = () => (scene.state.playing = !scene.state.playing);
      stop = () => scene.destroy();
    }
  }
}
export function worksheet(root, tr) {
  const types = tr(
    ['Synthesis', 'Decomposition', 'Single replacement', 'Double replacement', 'Combustion'],
    ['Síntese', 'Decomposição', 'Simples troca', 'Dupla troca', 'Combustão'],
  );
  const options = (arr) => arr.map((s, i) => `<option value="${i}">${s}</option>`).join('');
  root.innerHTML = `<section class="workspace"><h2>${tr('Worksheet Generator', 'Gerador de exercícios')}</h2>
 <div class="worksheet"><form class="paper"><label>${tr('Exercise Type', 'Tipo de exercício')}<select>${options(tr(['Balance', 'Identify Type', 'Combined'], ['Balanceamento', 'Identificar tipo', 'Combinado']))}</select></label>
 <label>${tr('Number of Questions', 'Questões')}<select>${[5, 10, 20, 30, 50].map((n) => '<option>' + n + '</option>').join('')}</select></label>
 <fieldset><legend>${tr('Reaction Types', 'Reações')}</legend>${types.map((v, i) => `<label><input type="checkbox" value="${i}" checked> ${v}</label>`).join('')}</fieldset>
 <label>${tr('Difficulty', 'Dificuldade')}<select>${options(tr(['Easy', 'Medium', 'Hard'], ['Fácil', 'Médio', 'Difícil']))}</select></label>
 <button class="action">${tr('Generate Worksheet', 'Gerar exercícios')}</button></form>
 <div class="paper"><div class="actions"><button id="answers" disabled>${tr('Answer Key', 'Gabarito')}</button><button id="date">${tr('Today', 'Hoje')}</button><button id="print">${tr('Print', 'Imprimir')}</button></div><p id="today"></p><ol>${tr('Generate a worksheet to begin.', 'Gere uma lista para começar.')}</ol></div></div></section>`;
  const $ = (s) => root.querySelector(s),
    [type, count, level] = root.querySelectorAll('select');
  let problems = [],
    key = false,
    mode = 0;
  function paint() {
    $('#answers').textContent = key ? tr('Practice', 'Prática') : tr('Answer Key', 'Gabarito');
    $('ol').innerHTML = problems
      .map(
        ([item, i]) =>
          `<li>${key || mode === 1 ? balance(item) : lower(item.replaceAll('+', ' + ').replace('=', ' → '))}${mode !== 0 ? ' · ' + (key ? types[i] : '________') : ''}</li>`,
      )
      .join('');
  }
  $('form').onsubmit = (ev) => {
    ev.preventDefault();
    mode = +type.value;
    key = false;
    const bank = Array.from(root.querySelectorAll('input:checked'), (el) => +el.value).flatMap((i) =>
      reactions[i].map((s) => [s, i]),
    );
    if (!bank.length) {
      $('ol').textContent = tr('Choose a reaction type.', 'Selecione uma reação.');
      $('#answers').disabled = true;
      return;
    }
    bank.sort((a, b) => a[0].length - b[0].length);
    const size = Math.min(bank.length, Math.max(Math.ceil(bank.length / 3), +count.value));
    const start = Math.floor(((bank.length - size) * level.value) / 2);
    const pool = bank.slice(start, start + size).sort(() => Math.random() - 0.5);
    problems = Array.from({ length: +count.value }, (_, i) => pool[i % pool.length]);
    $('#answers').disabled = false;
    paint();
  };
  $('#answers').onclick = () => {
    key = !key;
    paint();
  };
  $('#date').onclick = () =>
    ($('#today').textContent = new Date().toLocaleDateString(document.documentElement.lang));
  $('#print').onclick = () => window.print();
}
