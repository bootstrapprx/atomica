import { Vector3, Quaternion, Euler } from 'three';
import { sphere } from './scene.js';
import { bySymbol, lower, upper } from '../data/chemistry.js';

export const BOND_ORDERS = [1, 2, 3];
const COLORS = {
  H: '#ccd5e6', C: '#505461', N: '#466ddd', O: '#df544c', F: '#6cc7ab',
  Cl: '#61b659', S: '#eabc39', P: '#ec9452', B: '#d99184', Br: '#995b3b',
  I: '#976774', Si: '#9a7b4f', Na: '#7b5ea7', K: '#7b5ea7', Ca: '#3f9e63',
  Fe: '#c46a3d', Zn: '#5b7fa6', Li: '#b06ab0', Mg: '#3f9e63', Al: '#a8a29e',
};
// Typical covalent radii (pm), enough for a readable ball-and-stick model.
const RADII = { H: 31, C: 76, N: 71, O: 66, F: 57, Cl: 102, S: 105, P: 107, B: 84, Br: 120, I: 139, Si: 111, Na: 166, K: 203, Ca: 176, Fe: 124, Zn: 122, Li: 128, Mg: 141, Al: 121 };
const VALENCE = { H: 1, F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2, C: 4, N: 3, P: 3, B: 3, Si: 4, Na: 1, K: 1, Li: 1, Ca: 2, Mg: 2, Al: 3, Fe: 3, Zn: 2 };

export function valenceOf(symbol) { return VALENCE[symbol] ?? 4; }
export function covalentRadius(symbol) { return RADII[symbol] ?? 90; }

// Place atoms: first at origin; each new atom attaches to the chosen parent
// along a direction away from the parent's existing neighbours.
const DIRECTIONS = [
  [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1],
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 1], [0, 1, 1], [1, 0, 1],
].map((a) => new Vector3(...a).normalize());
export function layoutMolecule(atoms, bonds) {
  const positions = atoms.map(() => new Vector3());
  const neighbours = atoms.map(() => []);
  bonds.forEach(([a, b], i) => { neighbours[a].push([b, i]); neighbours[b].push([a, i]); });
  const placed = atoms.length ? [0] : [];
  for (let i = 1; i < atoms.length; i++) {
    // Prefer a bond to an already-placed atom; fall back to atom 0.
    const bond = bonds.find(([a, b]) => (a === i && placed.includes(b)) || (b === i && placed.includes(a)))
      || bonds.find(([a, b]) => a === i || b === i);
    const parent = bond ? (bond[0] === i ? bond[1] : bond[0]) : 0;
    const existing = neighbours[parent].filter(([n]) => placed.includes(n) && n !== i)
      .map(([n]) => positions[n].clone().sub(positions[parent]).normalize());
    let best = DIRECTIONS[i % DIRECTIONS.length], bestScore = -Infinity;
    for (const d of DIRECTIONS) {
      const score = existing.length
        ? Math.min(...existing.map((e) => d.angleTo(e)))
        : d.dot(new Vector3(0.5, 0.8, 0.3).normalize());
      // slight deterministic variation so repeated adds do not overlap exactly
      const jitter = Math.sin(i * 12.9898 + d.x * 3.1) * 0.02;
      if (score + jitter > bestScore) { bestScore = score + jitter; best = d; }
    }
    const dir = best.clone();
    const dist = (covalentRadius(atoms[parent]) + covalentRadius(atoms[i])) / 38;
    positions[i] = positions[parent].clone().addScaledVector(dir, dist);
    placed.push(i);
  }
  return positions;
}

export function formulaOf(atoms) {
  const counts = {};
  for (const a of atoms) counts[a] = (counts[a] || 0) + 1;
  return Object.entries(counts).map(([s, n]) => s + (n > 1 ? lower(n) : '')).join('');
}

export function molarMassOf(atoms) {
  return atoms.reduce((sum, s) => sum + Number((bySymbol(s)?.mass || '0').replace(/[\[\]]/g, '')), 0);
}

export function bondSum(atoms, bonds) {
  const used = atoms.map(() => 0);
  for (const [a, b, order] of bonds) { used[a] += order; used[b] += order; }
  return used;
}

export function mountMolBuilder(canvas, onChange) {
  const ctx = canvas.getContext('2d');
  const size = 330, ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = size * ratio;
  ctx.scale(ratio, ratio);
  ctx.translate(size / 2, size / 2);
  let atoms = ['C', 'H', 'H', 'H', 'H'];
  let bonds = [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]];
  let rotation = new Quaternion().setFromEuler(new Euler(0.4, 0.5, 0.2));
  let selected = -1, pointer = null, frame, hits = [];
  const positions = () => layoutMolecule(atoms, bonds);
  function draw() {
    frame = null;
    ctx.clearRect(-165, -165, 330, 330);
    const raw = positions();
    const centroid = raw.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / Math.max(1, raw.length));
    const centered = raw.map((p) => p.clone().sub(centroid));
    const extent = Math.max(0.001, ...centered.map((p) => p.length()));
    const k = 118 / extent; // px per world unit, fits the molecule in the canvas
    const rScale = Math.max(0.65, Math.min(1.25, k / 42));
    const pos = centered;
    const proj = pos.map((p) => {
      const r = p.clone().applyQuaternion(rotation);
      const focal = 900, s = focal / (focal - r.z * k * 1.2);
      return { x: r.x * k * s, y: r.y * k * s, z: r.z, r: Math.max(6, covalentRadius(atoms[pos.indexOf(p)]) / 8.5) * rScale * s };
    });
    // bonds first (behind atoms)
    for (const [a, b, order] of bonds) {
      const pa = proj[a], pb = proj[b];
      ctx.save();
      ctx.translate(pa.x, pa.y);
      ctx.rotate(Math.atan2(pb.y - pa.y, pb.x - pa.x));
      const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      for (let k = 0; k < order; k++) {
        const off = (k - (order - 1) / 2) * 9;
        ctx.strokeStyle = '#9aa7bd';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, off); ctx.lineTo(len, off); ctx.stroke();
      }
      ctx.restore();
    }
    hits = proj.map((p, i) => ({ ...p, i })).sort((a, b) => a.z - b.z);
    for (const h of hits) {
      if (h.i === selected) {
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#f0a128'; ctx.lineWidth = 2; ctx.stroke();
      }
      sphere(ctx, h.x, h.y, h.r, COLORS[atoms[h.i]] || 'silver', atoms[h.i]);
    }
    canvas.setAttribute('aria-label', `${formulaOf(atoms)} · ${atoms.length} atoms · ${bonds.length} bonds`);
  }
  function invalidate() { frame ??= requestAnimationFrame(draw); }
  function emit() { onChange?.({ atoms: [...atoms], bonds: bonds.map((b) => [...b]), formula: formulaOf(atoms), mass: molarMassOf(atoms), used: bondSum(atoms, bonds) }); }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (size / rect.width) - 165;
    const y = (e.clientY - rect.top) * (size / rect.height) - 165;
    const hit = hits.slice().reverse().find((h) => Math.hypot(h.x - x, h.y - y) < h.r + 4);
    selected = hit ? hit.i : -1;
    pointer = [e.clientX, e.clientY];
    emit(); invalidate();
  };
  canvas.onpointermove = (e) => {
    if (!pointer) return;
    rotation.premultiply(new Quaternion().setFromEuler(new Euler((e.clientY - pointer[1]) * 0.01, (e.clientX - pointer[0]) * 0.01, 0)));
    pointer = [e.clientX, e.clientY];
    invalidate();
  };
  canvas.onpointerup = () => (pointer = null);
  canvas.onpointercancel = () => (pointer = null);
  invalidate();
  return {
    addAtom(symbol) {
      if (atoms.length >= 24) return false;
      atoms.push(symbol);
      const parent = selected >= 0 ? selected : 0;
      bonds.push([parent, atoms.length - 1, 1]);
      selected = atoms.length - 1;
      emit(); invalidate();
      return true;
    },
    bondSelectedTo(index, order = 1) {
      if (selected < 0 || selected === index) return false;
      const pair = bonds.find(([a, b]) => (a === selected && b === index) || (a === index && b === selected));
      if (pair) pair[2] = order;
      else bonds.push([selected, index, order]);
      emit(); invalidate();
      return true;
    },
    setBondOrder(toIndex, order) { return this.bondSelectedTo(toIndex, order); },
    removeSelected() {
      if (selected < 0 || atoms.length <= 1) return false;
      atoms.splice(selected, 1);
      bonds = bonds.filter(([a, b]) => a !== selected && b !== selected)
        .map(([a, b, o]) => [a > selected ? a - 1 : a, b > selected ? b - 1 : b, o]);
      selected = -1;
      emit(); invalidate();
      return true;
    },
    clear() { atoms = ['C']; bonds = []; selected = 0; emit(); invalidate(); },
    load(nextAtoms, nextBonds) {
      atoms = [...nextAtoms]; bonds = nextBonds.map((b) => [...b]); selected = -1;
      emit(); invalidate();
    },
    get selected() { return selected; },
    get atoms() { return [...atoms]; },
    get bonds() { return bonds.map((b) => [...b]); },
    select(i) { selected = i; emit(); invalidate(); },
    destroy() { cancelAnimationFrame(frame); },
  };
}
export { upper };
