import { atoms, lower } from '../../data/src/chemistry.js';
const data = new Map(atoms.map((a) => [a.s, a]));
export function parse(raw) {
  const s = raw.trim().replace(/[₀-₉]/g, (c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
  if (!s || s.length > 120) throw Error('Invalid formula');
  let i = 0;
  const number = () => {
    const value = /^\d+/.exec(s.slice(i))?.[0] || '';
    i += value.length;
    const n = value ? Number(value) : 1;
    if (!n || n > 999) throw Error('Invalid index');
    return n;
  };
  function group(depth = 0) {
    const map = {};
    while (i < s.length && s[i] !== ')') {
      let keys;
      if (s[i] === '(') {
        i++;
        keys = group(depth + 1);
        if (s[i++] !== ')') throw Error('Missing )');
      } else {
        const sym = /^[A-Z][a-z]?/.exec(s.slice(i))?.[0];
        if (!data.has(sym)) throw Error('Check the element symbols');
        i += sym.length;
        keys = { [sym]: 1 };
      }
      const n = number();
      for (const [key, count] of Object.entries(keys)) {
        map[key] = (map[key] || 0) + n * count;
        if (map[key] > 1e6) throw Error('Formula too large');
      }
    }
    if (!Object.keys(map).length || (!depth && i !== s.length)) throw Error('Invalid formula');
    return map;
  }
  return group();
}
export function molarMass(raw) {
  const parts = Object.entries(parse(raw)).map(([symbol, n]) => ({
    symbol,
    n,
    mass: n * data.get(symbol).numeric,
    isotope: data.get(symbol).mass.startsWith('['),
  }));
  return { parts, total: parts.reduce((s, p) => s + p.mass, 0) };
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export function balance(raw) {
  const sides = raw.split(/->|=|→/);
  if (sides.length !== 2 || raw.length > 300) throw Error('Use → to separate both sides');
  const [left, right] = sides.map((s) => s.split('+').map((x) => x.trim().replace(/^\d+\s*/, '')));
  const formulas = [...left, ...right],
    n = formulas.length;
  const maps = formulas.map(parse);
  const elements = [...new Set(maps.flatMap(Object.keys))];
  const m = elements.map((key) => maps.map((el, j) => (j < left.length ? 1 : -1) * (el[key] || 0)));
  const pivots = [];
  for (let j = 0; j < n; j++) {
    const i = pivots.length,
      idx = m.findIndex((row, k) => k >= i && Math.abs(row[j]) > 1e-9);
    if (idx < 0) continue;
    [m[i], m[idx]] = [m[idx], m[i]];
    const factor = m[i][j];
    m[i] = m[i].map((x) => x / factor);
    m.forEach((row, k) => {
      if (i !== k) m[k] = row.map((x, t) => x - row[j] * m[i][t]);
    });
    pivots.push(j);
  }
  if (pivots.length !== n - 1) throw Error('No unique balance');
  const free = Array.from({ length: n }, (_, i) => i).find((i) => !pivots.includes(i));
  const v = Array(n).fill(1);
  pivots.forEach((j, i) => (v[j] = -m[i][free]));
  for (let k = 1; k <= 10000; k++) {
    if (v.some((x) => x <= 0)) break;
    if (v.some((x) => Math.abs(k * x - Math.round(k * x)) > 1e-7)) continue;
    let coeff = v.map((x) => Math.round(k * x));
    const div = coeff.reduce(gcd);
    coeff = coeff.map((x) => x / div);
    const sums = elements.map((el) =>
      maps.reduce((/** @type {number} */ a, m, i) => a + (i < left.length ? 1 : -1) * (m[el] || 0) * coeff[i], 0),
    );
    if (sums.some((x) => x !== 0)) break;
    const terms = formulas.map((x, i) => (coeff[i] === 1 ? '' : String(coeff[i])) + lower(x));
    return terms.slice(0, left.length).join(' + ') + ' → ' + terms.slice(left.length).join(' + ');
  }
  throw Error('Cannot balance this equation');
}
export const reactions = [
  [
    'H2+O2=H2O',
    'Na+Cl2=NaCl',
    'N2+H2=NH3',
    'Mg+O2=MgO',
    'Al+O2=Al2O3',
    'Fe+O2=Fe2O3',
    'K+Br2=KBr',
    'Ca+O2=CaO',
    'SO2+O2=SO3',
    'P4+O2=P4O10',
  ],
  [
    'H2O=H2+O2',
    'H2O2=H2O+O2',
    'CaCO3=CaO+CO2',
    'KClO3=KCl+O2',
    'NaHCO3=Na2CO3+CO2+H2O',
    'HgO=Hg+O2',
    'Ag2O=Ag+O2',
    'NH3=N2+H2',
    'CuCO3=CuO+CO2',
    'Al2O3=Al+O2',
  ],
  [
    'Zn+HCl=ZnCl2+H2',
    'Fe+CuSO4=FeSO4+Cu',
    'Mg+HCl=MgCl2+H2',
    'Cu+AgNO3=Cu(NO3)2+Ag',
    'Al+CuCl2=AlCl3+Cu',
    'Cl2+KBr=KCl+Br2',
    'Zn+CuSO4=ZnSO4+Cu',
    'Br2+KI=KBr+I2',
    'Mg+CuCl2=MgCl2+Cu',
    'Al+Fe2O3=Al2O3+Fe',
  ],
  [
    'HCl+NaOH=NaCl+H2O',
    'AgNO3+NaCl=AgCl+NaNO3',
    'BaCl2+Na2SO4=BaSO4+NaCl',
    'H2SO4+KOH=K2SO4+H2O',
    'CaCl2+Na2CO3=CaCO3+NaCl',
    'Pb(NO3)2+KI=PbI2+KNO3',
    'H3PO4+NaOH=Na3PO4+H2O',
    'FeCl3+NaOH=Fe(OH)3+NaCl',
    'MgCl2+NaOH=Mg(OH)2+NaCl',
    'HCl+Ca(OH)2=CaCl2+H2O',
  ],
  Array.from({ length: 10 }, (_, i) => 'C' + (i ? i + 1 : '') + 'H' + (2 * i + 4) + '+O2=CO2+H2O'),
];
