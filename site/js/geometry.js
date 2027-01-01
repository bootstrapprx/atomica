import { Vector3, Quaternion, Euler } from 'three';

const v = (...xyz) => new Vector3(...xyz).normalize();
const plane = (n) =>
  Array.from({ length: n }, (_, i) =>
    v(Math.sin((i * 2 * Math.PI) / n), -Math.cos((i * 2 * Math.PI) / n), 0),
  );
const pair = [v(0, 0, 1), v(0, 0, -1)];
const tetra = [v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)];
const oct = [v(1, 0, 0), v(-1, 0, 0), v(0, 1, 0), v(0, -1, 0), ...pair];
const names = [
  '—',
  'Single bond',
  'Linear',
  'Trigonal planar',
  'Tetrahedral',
  'Trigonal bipyramidal',
  'Octahedral',
];
const exceptions = {
  31: 'Bent',
  41: 'Trigonal pyramidal',
  42: 'Bent',
  51: 'Seesaw',
  52: 'T-shaped',
  53: 'Linear',
  61: 'Square pyramidal',
  62: 'Square planar',
  63: 'T-shaped',
  64: 'Linear',
};
export function geometry(bonds) {
  const n = bonds.length,
    pairs = bonds.filter((b) => !b).length,
    count = n - pairs;
  const molecule = count < 2 ? names[count] : exceptions[10 * n + pairs] || names[n];
  const orders = [[], [v(1, 0, 0)], plane(2), plane(3), tetra, [...pair, ...plane(3)], oct];
  const vectors = orders[n].map((x) => x.clone());
  if (n === 6 && pairs === 3) vectors.splice(1, 0, ...vectors.splice(2, 1));
  const positions = bonds.map((b) => (b ? vectors.shift() : vectors.pop()));
  const angles = [];
  positions.forEach((p, i) =>
    positions.slice(i + 1).forEach((q, j) => {
      if (bonds[i] && bonds[j + i + 1]) angles.push(Math.round((p.angleTo(q) * 1800) / Math.PI) / 10);
    }),
  );
  const ideal =
    [...new Set(angles)]
      .sort((a, b) => a - b)
      .map((a) => a + '°')
      .join(' / ') || '—';
  const polar = positions.reduce((sum, p, i) => (bonds[i] ? sum.add(p) : sum), new Vector3()).length() > 0.01;
  return {
    n,
    count,
    pairs,
    electron: names[n],
    molecule,
    ideal,
    polar,
    positions,
    hybrid: ['—', '—', 'sp', 'sp²', 'sp³', 'sp³d', 'sp³d²'][n],
  };
}
export function facing(n) {
  return n === 2
    ? new Quaternion().setFromUnitVectors(v(0, -1, 0), v(-39, -83.5, 191))
    : new Quaternion().setFromEuler(new Euler(-0.29, 0.48, 0.22));
}
export const presets = {
  CO2: ['Carbon dioxide', 'C', 'O O', [2, 2]],
  CS2: ['Carbon disulfide', 'C', 'S S', [2, 2]],
  BeCl2: ['Beryllium chloride', 'Be', 'Cl Cl', [1, 1]],
  HCN: ['Hydrogen cyanide', 'C', 'H N', [1, 3]],
  H2O: ['Water', 'O', 'H H', [1, 1, 0, 0]],
  NH3: ['Ammonia', 'N', 'H H H', [1, 1, 1, 0]],
  CH4: ['Methane', 'C', 'H H H H', [1, 1, 1, 1]],
  BF3: ['Boron trifluoride', 'B', 'F F F', [1, 1, 1]],
  SO2: ['Sulfur dioxide', 'S', 'O O', [2, 2, 0]],
  PCl5: ['Phosphorus pentachloride', 'P', 'Cl Cl Cl Cl Cl', [1, 1, 1, 1, 1]],
  SF6: ['Sulfur hexafluoride', 'S', 'F F F F F F', [1, 1, 1, 1, 1, 1]],
  SF4: ['Sulfur tetrafluoride', 'S', 'F F F F', [1, 1, 1, 1, 0]],
  ClF3: ['Chlorine trifluoride', 'Cl', 'F F F', [1, 1, 1, 0, 0]],
  XeF2: ['Xenon difluoride', 'Xe', 'F F', [1, 1, 0, 0, 0]],
  XeF4: ['Xenon tetrafluoride', 'Xe', 'F F F F', [1, 1, 1, 1, 0, 0]],
  BrF5: ['Bromine pentafluoride', 'Br', 'F F F F F', [1, 1, 1, 1, 1, 0]],
};
export const encodeModel = (b) => b.map((n) => (n ? 'b' + n : 'l')).join('') || 'empty';
export function decodeModel(value) {
  if (value === 'empty') return [];
  return /^(?:b[123]|l){1,6}$/.test(value) ? value.match(/b[123]|l/g).map((s) => +s[1] || 0) : [1, 1];
}
