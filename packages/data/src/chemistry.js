import { physical } from './physical.js';
import { ELEMENTS } from './elements.js';
import { configurations, portuguese, weights } from './atomic.js';

const categories = {
  alkali: ['Alkali metal', 'Metal alcalino'],
  alkaline: ['Alkaline earth metal', 'Metal alcalino-terroso'],
  transition: ['Transition metal', 'Metal de transição'],
  post: ['Post-transition metal', 'Metal pós-transição'],
  metalloid: ['Metalloid', 'Semimetal'],
  nonmetal: ['Other nonmetal', 'Outro não metal'],
  halogen: ['Halogen', 'Halogênio'],
  noble: ['Noble gas', 'Gás nobre'],
  lanth: ['Lanthanide', 'Lantanídeo'],
  act: ['Actinide', 'Actinídeo'],
};
export const upper = (s) => String(s).replace(/[0-9+-]/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'['0123456789+-'.indexOf(d)]);
export const lower = (s) => String(s).replace(/[0-9]/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
const ions = {
  H: [1, -1],
  Li: [1],
  Be: [2],
  N: [-3],
  O: [-2],
  F: [-1],
  Na: [1],
  Mg: [2],
  Al: [3],
  P: [-3],
  S: [-2],
  Cl: [-1],
  K: [1],
  Ca: [2],
  Sc: [3],
  Ti: [3, 4],
  V: [3],
  Cr: [3, 2],
  Mn: [2],
  Fe: [2, 3],
  Co: [2, 3],
  Ni: [2],
  Cu: [1, 2],
  Zn: [2],
  Ga: [3],
  Se: [-2],
  Br: [-1],
  Rb: [1],
  Sr: [2],
  Ag: [1],
  Cd: [2],
  Sn: [2, 4],
  I: [-1],
  Cs: [1],
  Ba: [2],
  Au: [1, 3],
  Hg: [2],
  Pb: [2, 4],
};
export const chargeText = (q) => (q ? upper((Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-')) : '');
const reference = {
  Li: 7,
  B: 11,
  Cl: 35,
  Ar: 40,
  Ni: 58,
  Cu: 63,
  Zn: 64,
  Ga: 69,
  Ge: 74,
  Se: 80,
  Br: 79,
  Kr: 84,
  Rb: 85,
  Sr: 88,
  Zr: 90,
  Mo: 98,
  Ru: 102,
  Pd: 106,
  Ag: 107,
  Cd: 114,
  In: 115,
  Sn: 120,
  Sb: 121,
  Te: 130,
  Xe: 132,
  Ba: 138,
  Ce: 140,
  Nd: 142,
  Sm: 152,
  Eu: 153,
  Gd: 158,
  Dy: 164,
  Er: 166,
  Yb: 174,
  Hf: 180,
  W: 184,
  Re: 187,
  Os: 192,
  Ir: 193,
  Pt: 195,
  Hg: 202,
  Tl: 205,
  Pb: 208,
};
/** @typedef {{n:number,l:number,count:number}} Subshell */
/** @typedef {object} Atom
 * @property {string} s @property {number} n @property {string} name
 * @property {string} slug @property {number} r @property {number} c
 * @property {string} cat @property {number} period
 * @property {string|number} group @property {string} mass
 * @property {number} numeric @property {string} config
 * @property {number} phase @property {string} block @property {string} pt
 * @property {string[]} category @property {number[]} charges
 * @property {number} isotope
 * @property {Subshell[]} [subshells] @property {number[]} [shells]
 */
/** @type {Atom[]} */
export const atoms = ELEMENTS.map((item, i) => {
  const { s, n, c, r } = item,
    cat = n === 117 ? 'halogen' : item.cat;
  const mass = weights[i],
    numeric = Number(mass.replace(/[\[\]]/g, ''));
  const config = configurations[i].replace(/([spdf])(\d+)/g, (_, k, v) => k + upper(v));
  const period = r > 7 ? r - 3 : r,
    group = r > 7 ? '—' : c;
  const phase = ['Gas', 'Liquid', 'Solid', 'Expected to be a Solid', 'Expected to be a Gas'].indexOf(
    physical[s][5],
  );
  return {
    ...item,
    cat,
    period,
    group,
    mass,
    numeric,
    config,
    phase,
    block: r > 7 ? 'f' : c <= 2 || s === 'He' ? 's' : c < 13 ? 'd' : 'p',
    pt: portuguese[i],
    category: categories[cat],
    charges: ions[s] || [],
    isotope: reference[s] || Math.round(numeric),
  };
});
export const bySymbol = (sym) => atoms.find((a) => a.s.toLowerCase() === sym?.toLowerCase());
export { physical };
export const ionizationEV = (e) => physical[e.s]?.[2] ?? null;
export const meltingBoiling = (e) => [physical[e.s]?.[6] ?? null, physical[e.s]?.[7] ?? null];
for (const e of atoms) {
  const config = configurations[e.n - 1],
    core = config.match(/\[(\w+)\]/);
  e.subshells = core ? [...bySymbol(core[1]).subshells] : [];
  for (const [, level, type, count] of config.matchAll(/(\d)([spdf])(\d+)/g)) {
    e.subshells.push({ n: Number(level), l: 'spdf'.indexOf(type), count: Number(count) });
  }
  e.subshells.sort((a, b) => a.n - b.n || a.l - b.l);
  e.shells = ionShells(e, 0);
}
export function ionSubshells(e, q = 0) {
  // The available cations lose the outermost s/p electrons before the inner d subshell.
  // Supported anions fill either 1s or the partially occupied outer p subshell.
  const levels = e.subshells.map((level) => ({ ...level }));
  for (let i = 0; i < q; i++) {
    if (--levels.at(-1).count === 0) levels.pop();
  }
  if (q < 0) levels.at(-1).count -= q;
  return levels;
}
export function ionShells(e, q) {
  const shells = [];
  for (const { n, count } of ionSubshells(e, q)) shells[n - 1] = (shells[n - 1] || 0) + count;
  return shells;
}
export function properties(e, pt = false) {
  const word = (en, br) => (pt ? br : en);
  return [
    [word('Atomic number', 'Número atômico'), e.n],
    [word('Symbol', 'Símbolo'), e.s],
    [
      e.mass.startsWith('[')
        ? word('Mass number', 'Número de massa')
        : word('Atomic weight', 'Massa atômica'),
      pt ? e.mass.replace('.', ',') : e.mass,
    ],
    [word('Category', 'Categoria'), e.category[+pt]],
    [word('Group', 'Grupo'), e.group],
    [word('Period', 'Período'), e.period],
    [word('Block', 'Bloco'), e.block],
    [
      word('State at room temperature', 'Estado à temperatura ambiente'),
      (pt
        ? ['Gás', 'Líquido', 'Sólido', 'Sólido (previsto)', 'Gás (previsto)']
        : ['Gas', 'Liquid', 'Solid', 'Solid (predicted)', 'Gas (predicted)'])[e.phase],
    ],
    [word('Electron configuration', 'Configuração eletrônica') + (e.n > 92 ? ' *' : ''), e.config],
    [word('Electrons per shell', 'Elétrons por camada'), e.shells.join(' · ')],
    [word('Outer shell', 'Camada externa'), e.shells.at(-1)],
    ...(physical[e.s][4] ? [[word('Oxidation states', 'Estados de oxidação'), physical[e.s][4]]] : []),
    ...(e.charges.length
      ? [[word('Common ions', 'Íons comuns'), e.charges.map((q) => e.s + chargeText(q)).join(', ')]]
      : []),
  ];
}
export const details = {
  H: [
    2.2,
    1312,
    72.8,
    53,
    '0.0899 g/L',
    -259.1,
    -252.8,
    14.3,
    [1, 2, 3],
    '1766 · Henry Cavendish',
    'Ammonia, fuel cells',
    'Amônia, células a combustível',
  ],
  Fe: [
    1.83,
    763,
    14.57,
    156,
    '7.87 g/cm³',
    1538,
    2861,
    0.449,
    [54, 56, 57, 58],
    'Iron Age',
    'Steel, construction',
    'Aço, construção',
  ],
  O: [
    3.44,
    1314,
    141,
    48,
    '1.429 g/L',
    -218.79,
    -182.96,
    0.918,
    [16, 17, 18],
    '1770s',
    'Steel, respiration',
    'Aço, respiração',
  ],
  C: [
    2.55,
    1086.5,
    121.8,
    67,
    '2.267 g/cm³',
    null,
    null,
    0.709,
    [12, 13, 14],
    'Antiquity',
    'Graphite, diamonds',
    'Grafite, diamantes',
  ],
  Au: [
    2.54,
    890,
    222.8,
    174,
    '19.3 g/cm³',
    1064.18,
    2856,
    0.129,
    [197],
    'Antiquity',
    'Jewellery, electronics',
    'Joias, eletrônica',
  ],
};
export function measurements(e, pt = false, units = {}) {
  const [chi, radius, ion, affinity, , phase, tm, tb, rho, year] = physical[e.s];
  const d = details[e.s];
  const temp = (c) =>
    c == null
      ? null
      : units.temp === 'K'
        ? +(c + 273.15).toFixed(2) + ' K'
        : units.temp === '°F'
          ? +(c * 1.8 + 32).toFixed(2) + ' °F'
          : +c.toFixed(2) + ' °C';
  const energyLabel = (k) =>
    k == null ? null : units.energy === 'eV' ? (k / 96.485).toFixed(3) + ' eV' : +k.toFixed(2) + ' kJ/mol';
  const convert = (x) => (x == null ? null : x * 96.485);
  const celsius = (k) => (k == null ? null : k - 273.15);
  const density =
    rho == null
      ? null
      : units.density === 'kg/m³'
        ? +(rho * 1000).toPrecision(6) + ' kg/m³'
        : units.density === 'lb/ft³'
          ? +(rho * 62.428).toPrecision(5) + ' lb/ft³'
          : units.density === 'g/cm³'
            ? rho + ' g/cm³'
            : d?.[4] || (phase === 'Gas' ? +(rho * 1000).toPrecision(5) + ' g/L' : rho + ' g/cm³');
  const labels = pt
    ? [
        'Eletronegatividade',
        '1ª ionização',
        'Afinidade eletrônica',
        'Raio atômico',
        'Densidade',
        'Fusão',
        'Ebulição',
        'Calor específico',
        'Isótopos',
        'Descoberta',
        'Usos',
      ]
    : [
        'Electronegativity',
        'First ionization',
        'Electron affinity',
        'Atomic radius',
        'Density',
        'Melting point',
        'Boiling point',
        'Specific heat',
        'Isotopes',
        'Discovery',
        'Uses',
      ];
  const values = [
    (d?.[0] ?? chi)?.toFixed(2),
    energyLabel(d?.[1] ?? convert(ion)),
    energyLabel(d?.[2] ?? convert(affinity)),
    radius == null ? null : (d?.[3] ?? radius) + ' pm',
    density,
    temp(d ? d[5] : celsius(tm)),
    temp(d ? d[6] : celsius(tb)),
    d ? d[7] + ' J/(g·°C)' : null,
    d?.[8].map((n) => upper(n) + e.s).join(' · '),
    d?.[9] || year,
    d?.[pt ? 11 : 10],
  ];
  return values
    .map((v, i) => [labels[i], v])
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => [
      k,
      pt
        ? String(v)
            .replace(/(\d)\.(\d)/g, '$1,$2')
            .replace(/Ancient|Antiquity/, 'Antiguidade')
            .replace('Iron Age', 'Idade do Ferro')
        : v,
    ]);
}
