import { ionSubshells, upper } from '../data/chemistry.js';
import { angularAmplitude } from './atom.js';

const bohrPm = 52.917721;
const radialTables = new Map();
const bins = 4096;
const step = 64 / bins;

// Slater grouping: ns and np share a group, each nd and nf has its own.
export function screenedCharge(z, levels, target) {
  const { n, l } = target;
  let shielding = 0;
  for (const level of levels) {
    const same = level.n === n && Math.max(1, level.l) === Math.max(1, l);
    if (same) {
      shielding += (level.count - (level.l === l ? 1 : 0)) * (n === 1 ? 0.3 : 0.35);
    } else if (level.n < n || (level.n === n && level.l < l)) {
      shielding += level.count * (l < 2 && level.n === n - 1 ? 0.85 : 1);
    }
  }
  return z - shielding;
}

// rho = 2 Z_eff r / (n a0). Include the spherical volume element rho²
// before normalizing. The associated Laguerre factor preserves radial nodes.
export function radialWeight(n, l, rho) {
  const alpha = 2 * l + 1;
  let previous = 0,
    current = 1;
  for (let j = 1; j <= n - l - 1; j++) {
    const next = ((2 * j - 1 + alpha - rho) * current - (j - 1 + alpha) * previous) / j;
    previous = current;
    current = next;
  }
  return Math.exp(-rho) * rho ** (2 * l + 2) * current ** 2;
}

function radialTable(n, l) {
  const key = 10 * n + l;
  if (radialTables.has(key)) return radialTables.get(key);
  const cdf = new Float64Array(bins + 1);
  let last = 0,
    peak = 0,
    mode = 0;
  for (let i = 1; i <= bins; i++) {
    const weight = radialWeight(n, l, i * step);
    cdf[i] = cdf[i - 1] + (last + weight) / 2;
    last = weight;
    if (weight > peak) {
      peak = weight;
      mode = i * step;
    }
  }
  for (let i = 1; i <= bins; i++) cdf[i] /= cdf[bins];
  const table = { cdf, mode };
  radialTables.set(key, table);
  return table;
}

export function probabilityLevels(element, charge) {
  const levels = ionSubshells(element, charge);
  return levels.map((level) => {
    const { n, l, count } = level;
    const effective = screenedCharge(element.n, levels, level);
    const scale = (n * bohrPm) / (2 * effective);
    const { cdf, mode } = radialTable(n, l);
    const label = n + 'spdf'[l];
    return { n, l, count, label, config: label + upper(count), effective, cdf, scale, peakPm: mode * scale };
  });
}

export function radiusAt(level, probability) {
  const { cdf, scale } = level;
  let lo = 0,
    hi = bins;
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1;
    if (cdf[mid] < probability) lo = mid;
    else hi = mid;
  }
  const fraction = (probability - cdf[lo]) / (cdf[hi] - cdf[lo] || 1);
  return (lo + fraction) * step * scale;
}

// The total view is averaged over orientations. Individual orbitals use
// rejection sampling on the unit sphere with density proportional to |Y|².
export function sampleField(levels, orbital, size, random = Math.random) {
  const total = levels.reduce((sum, level) => sum + level.count, 0);
  if (!total) return { points: new Float32Array(), extent: 1, peakPm: 0 };
  const points = new Float32Array(size * 6);
  let start = 0,
    electrons = 0,
    extent = 0,
    peakPm = 0;
  for (const level of levels) {
    electrons += level.count;
    const end = Math.round((size * electrons) / total);
    extent = Math.max(extent, radiusAt(level, orbital === null ? 0.84 : 0.975));
    peakPm = Math.max(peakPm, level.peakPm);
    for (let j = start; j < end; j++) {
      let x, y, z, amp;
      do {
        z = 2 * random() - 1;
        const phi = 2 * Math.PI * random(),
          length = Math.sqrt(1 - z * z);
        x = length * Math.cos(phi);
        y = length * Math.sin(phi);
        amp = orbital === null ? 1 : angularAmplitude(orbital, x, y, z);
      } while (random() > amp * amp);
      const r = radiusAt(level, random());
      const i = j * 6;
      points[i] = x * r;
      points[i + 1] = y * r;
      points[i + 2] = z * r;
      points[i + 3] = r;
      points[i + 4] = level.n;
      points[i + 5] = Math.sign(amp);
    }
    start = end;
  }
  // A few diffuse outer electrons should not reduce a heavy atom to a pinpoint.
  // Frame the whole configuration by its mixture quantile, keeping physical distances linear.
  if (levels.length > 1 && orbital === null) {
    let low = 0,
      high = extent;
    for (let i = 0; i < 18; i++) {
      const mid = (low + high) / 2;
      const within = levels.reduce(
        (sum, l) => sum + l.count * l.cdf[Math.min(bins, Math.round(mid / (l.scale * step)))],
        0,
      );
      if (within < 0.84 * total) low = mid;
      else high = mid;
    }
    extent = high;
  }
  return { points, extent, peakPm };
}
