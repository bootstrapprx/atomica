import { mkdir, writeFile } from 'node:fs/promises';
import { atoms } from '../site/data/chemistry.js';

const rect = (x, y, w, h, c, r = 10) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text = (x, y, t, size = 12, c = '#242328', bold = 600) =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${bold}">${t}</text>`;
const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const palette = ['#e3f0db', '#ffd1cd', '#ffe6c9', '#fff3bf', '#fae1d5', '#eee2ff'];
const stack = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rows = (items, y, dy = 36) =>
  items
    .map(
      ([a, b], i) =>
        rect(17, y + dy * i, 265, dy - 3, '#ffffff', 7) +
        text(29, y + dy * i + dy * 0.61, a, 13) +
        text(182, y + dy * i + dy * 0.61, b, 12, '#68666c'),
    )
    .join('');
function screen(type) {
  if (type === 'orbital') {
    let seed = 127;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return (
      text(21, 64, '4f    ·    x (x² − 3y²)', 15, '#3bd5ba') +
      text(22, 102, 'Nuvem de elétrons', 11, '#bbb') +
      stack(3700, () => {
        const t = rand() * 6.283,
          r = Math.pow(rand(), 0.6) * 120 * (0.33 + 0.67 * Math.abs(Math.cos(3 * t)));
        return circle(
          (150 + Math.cos(t) * r + (rand() - 0.5) * 33).toFixed(1),
          (300 + Math.sin(t) * r * 1.25 + (rand() - 0.5) * 37).toFixed(1),
          0.75,
          r < 20 ? '#ffa148' : rand() > 0.4 ? '#a136ac' : '#632563',
        );
      }) +
      rect(24, 524, 252, 21, '#242426') +
      text(38, 538, 'Densidade          Sólido          Vidro', 10, 'white') +
      rect(65, 554, 170, 24, '#242426') +
      text(80, 570, 'Ⅱ  Pausar       ↻  Reiniciar', 10, 'white')
    );
  }
  if (type === 'table') {
    const grid = [
      [1],
      [3, 4],
      [11, 12],
      [19, 20, 21, 22, 23],
      [37, 38, 39, 40, 41],
      [55, 56, 0, 72, 73],
      [87, 88, 0, 104, 105],
      [0, 57, 58, 59, 60],
      [0, 89, 90, 91, 92],
    ];
    return (
      circle(265, 100, 105, '#ebe6ef') +
      circle(46, 560, 120, '#e4f1ed') +
      text(120, 72, '▦   Categoria', 11) +
      grid
        .map((row, i) =>
          row
            .map((n, j) => {
              const e = atoms[n - 1],
                x = 14 + 55 * j,
                y = 46 + i * 56 + (i > 6 ? 15 : 0);
              if (!e && i > 6) return '';
              return (
                rect(x, y, 51, 53, palette[n === 1 ? 0 : i > 6 ? 4 : j === 0 ? 1 : j === 1 ? 2 : 3]) +
                text(x + 5, y + 12, n || '', 8, '#6a5847') +
                text(x + 13, y + 32, e?.s || '···', 19, '#514238', 700) +
                text(x + 5, y + 45, e?.pt || '', 8, '#6a5847')
              );
            })
            .join(''),
        )
        .join('') +
      rect(18, 571, 265, 31, '#ffffff') +
      text(34, 591, 'Buscar      Tabela      Ferramentas     Ajustes', 10)
    );
  }
  if (type === 'rank')
    return (
      text(99, 66, 'Pesquisar', 18) +
      rect(21, 88, 258, 32, '#fff') +
      text(33, 108, 'Buscar elementos', 12, '#89828f') +
      [
        'F   Flúor',
        'O   Oxigênio',
        'Cl   Cloro',
        'N   Nitrogênio',
        'Br   Bromo',
        'I    Iodo',
        'Xe   Xenônio',
        'S   Enxofre',
      ]
        .map(
          (t, i) =>
            rect(16, 132 + i * 52, 268, 48, 'white') +
            rect(16, 132 + i * 52, 260 - 14 * i, 48, palette[[3, 0, 3, 0, 3, 3, 5, 0][i]]) +
            text(29, 160 + i * 52, t, 15) +
            text(231, 160 + i * 52, [3.98, 3.44, 3.16, 3.04, 2.96, 2.66, 2.6, 2.58][i]),
        )
        .join('')
    );
  if (type === 'gold')
    return (
      text(22, 77, '₇₉ Au', 34) +
      text(151, 73, 'Ouro', 18) +
      rect(19, 99, 262, 72, 'white') +
      text(30, 127, 'Metal amarelo e maleável.', 13) +
      text(30, 148, 'Símbolo químico  ·  Au', 12, '#756e70') +
      rect(18, 183, 260, 128, 'url(#gold)') +
      stack(
        16,
        (i) => `<path d="M${30 + i * 15} 293 l-8 -${35 + (i % 5) * 8} 14 -14 20 46 Z" fill="url(#gold)"/>`,
      ) +
      text(31, 302, 'Cristais de ouro', 14, 'white') +
      text(24, 344, 'Propriedades físicas', 14, '#d58c48') +
      rows(
        [
          ['Estado', 'Sólido'],
          ['Massa', '196,97 u'],
          ['Densidade', '19,3 g/cm³'],
          ['Fusão', '1.064 °C'],
          ['Ebulição', '2.856 °C'],
          ['Número atômico', '79'],
        ],
        356,
      )
    );
  if (type === 'ph')
    return (
      text(21, 80, 'Indicadores', 24) +
      rect(25, 102, 251, 26, '#ffe4ef') +
      text(37, 119, 'Tornassol     Fenolftaleína      Azul', 12, '#c13e83') +
      rect(15, 160, 270, 126, 'white') +
      text(24, 217, 'Fenolftaleína', 15) +
      text(24, 243, 'Solução básica', 12, '#888') +
      rect(193, 182, 64, 86, '#e6eaed') +
      rect(193, 211, 64, 57, '#fa83b7') +
      `<ellipse cx="225" cy="211" rx="32" ry="8" fill="#f54e99"/>` +
      text(23, 326, 'Rosa intenso', 14, '#ae1b66') +
      text(183, 326, 'pH 11,0', 19, '#ae1b66') +
      rect(23, 350, 250, 7, '#f54e99') +
      circle(219, 354, 12, 'white') +
      rows(
        [
          ['H⁺', '10⁻¹¹ M'],
          ['OH⁻', '10⁻³ M'],
        ],
        406,
        44,
      )
    );
  if (type === 'balance')
    return (
      text(40, 69, 'Balancear equações', 19) +
      text(24, 128, 'Queima de metano', 16) +
      rect(18, 158, 264, 186, 'white') +
      text(62, 200, 'CH₄   +   2 O₂', 24) +
      text(138, 240, '↓', 27) +
      text(56, 291, 'CO₂   +   2 H₂O', 24) +
      text(66, 392, '−        2        +', 24, '#5648a0') +
      ['C', 'H', 'O']
        .map(
          (e, i) =>
            text(23, 443 + 38 * i, e, 15) +
            rect(51, 428 + 38 * i, 96, 20, '#38c46b') +
            rect(161, 428 + 38 * i, 96, 20, '#38c46b'),
        )
        .join('')
    );
  return (
    text(20, 84, 'Aspirina', 24) +
    rect(15, 132, 270, 183, '#f8edef') +
    `<path d="M60 209l34 -20 34 20v40l-34 20-34 -20z M128 209l35 -20 35 20 32 -23 M128 249l32 20 35 -20" stroke="#aaa" stroke-width="5" fill="none"/>` +
    [
      [60, 209],
      [94, 189],
      [128, 209],
      [128, 249],
      [94, 269],
      [60, 249],
      [163, 189],
      [198, 209],
      [230, 186],
      [160, 269],
      [195, 249],
    ]
      .map(
        ([x, y], i) =>
          circle(x, y, 8, [6, 8, 10].includes(i) ? '#e94341' : '#55565a') + circle(x - 2, y - 3, 2, 'white'),
      )
      .join('') +
    rows(
      [
        ['Massa molar', '180,16 g/mol'],
        ['Estado', 'Sólido'],
        ['Fusão', '136 °C'],
        ['Fórmula', 'C₉H₈O₄'],
      ],
      349,
      48,
    )
  );
}
function phone(type, plain = false) {
  const wide = type === 'spectrum',
    dark = wide || type === 'orbital';
  const w = wide ? 620 : plain || dark ? 300 : type === 'table' ? 446 : 374,
    h = wide ? 300 : 620;
  const start = (w - 300) / 2;
  const face = wide
    ? text(66, 47, 'He', 22, 'white') +
      text(200, 46, 'Emissão           Absorção', 13, '#ddd') +
      [0.122, 0.247, 0.2929, 0.3635, 0.45, 0.55, 0.7, 0.73]
        .map((x, i) =>
          rect(
            x * w,
            70,
            2,
            148,
            ['#b537ed', '#5626ec', '#0087ea', '#09bf4b', '#09c379', '#cacf01', '#ff2107', '#ed2500'][i],
          ),
        )
        .join('') +
      rect(65, 233, 490, 2, 'url(#s)') +
      text(
        72,
        258,
        '400                 450                 500                 550                 600                 650                 700',
        11,
        '#aaa',
      )
    : screen(type);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><clipPath id="screen"><rect x="11" y="11" width="${wide ? 598 : 278}" height="${h - 22}" rx="43"/></clipPath>
 <linearGradient id="gold" x2="1" y2="1"><stop stop-color="#ece8df"/><stop offset=".5" stop-color="#a36923"/><stop offset=".62" stop-color="#f8d48c"/><stop offset="1" stop-color="#463628"/></linearGradient><linearGradient id="s"><stop stop-color="blue"/><stop offset=".5" stop-color="lime"/><stop offset="1" stop-color="red"/></linearGradient></defs>
 <g transform="translate(${wide ? 0 : start} 0)">${rect(2, 2, wide ? 616 : 296, h - 4, '#989997', 51)}${rect(5, 5, wide ? 610 : 290, h - 10, '#141413', 48)}${rect(11, 11, wide ? 598 : 278, h - 22, dark ? 'black' : type === 'table' ? '#faf9f5' : '#f5f3f5', 43)}
 ${dark ? '' : text(47, 34, '9:41') + rect(118, 18, 63, 20, 'black', 12) + text(217, 34, '▴  ◓  ▰', 11)}
 <g clip-path="url(#screen)">${face}</g></g>${type === 'table' && !plain ? ['Au', 'Ne', 'O'].map((s, i) => `<g transform="translate(${[361, 11, 360][i]} ${[70, 245, 468][i]}) rotate(${[11, -13, -9][i]} 31 31)">${rect(1, 1, 63, 64, palette[[3, 5, 0][i]], 13)}${text(12, 41, s, 27, '#544766', 800)}</g>`).join('') : ''}</svg>`;
}
export async function illustrate() {
  await mkdir('dist/illustrations', { recursive: true });
  for (const [i, type] of [
    'orbital',
    'spectrum',
    'table',
    'gold',
    'molecule',
    'ph',
    'balance',
    'rank',
  ].entries()) {
    const file = '0' + (i + 1) + '-' + type + '.svg';
    await writeFile('dist/illustrations/' + file, phone(type));
    if (['table', 'gold', 'ph'].includes(type))
      await writeFile('dist/illustrations/plain-' + file, phone(type, true));
  }
}
