import test from 'node:test';
import assert from 'node:assert/strict';
import { atoms, bySymbol, ionShells } from '../site/data/chemistry.js';
import { probabilityLevels, radialWeight, radiusAt, sampleField } from '../site/js/density-model.js';

test('All supported charges retain physically possible subshell counts and positive screening', () => {
  for (const atom of atoms) {
    for (const q of [0, ...atom.charges]) {
      const levels = probabilityLevels(atom, q);
      assert.equal(
        levels.reduce((n, level) => n + level.count, 0),
        atom.n - q,
      );
      const shells = ionShells(atom, q);
      for (const level of levels) {
        assert.ok(level.count > 0 && level.count <= 2 * (2 * level.l + 1), atom.s);
        assert.ok(level.effective > 0 && level.effective <= atom.n, atom.s);
        assert.ok(Number.isFinite(radiusAt(level, 0.9999)));
        assert.equal(level.cdf.at(-1), 1);
        assert.equal(
          shells[level.n - 1],
          levels.filter((a) => a.n === level.n).reduce((n, a) => n + a.count, 0),
        );
      }
    }
  }
  assert.equal(probabilityLevels(bySymbol('Fe'), 3).at(-1).config, '3d⁵');
  assert.equal(probabilityLevels(bySymbol('O'), -2).at(-1).config, '2p⁶');
  assert.equal(probabilityLevels(bySymbol('He'), 0)[0].effective, 1.7);
  assert.deepEqual(ionShells(bySymbol('H'), 1), []);
  assert.equal(sampleField([], null, 123).points.length, 0);
});

test('The hydrogen 1s radial distribution matches the analytic CDF and 2s retains its radial node', () => {
  const [h] = probabilityLevels(bySymbol('H'), 0);
  assert.equal(Math.round(h.peakPm), 53);
  for (const p of [0.01, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99]) {
    const x = radiusAt(h, p) / 52.917721;
    const analytical = 1 - Math.exp(-2 * x) * (1 + 2 * x + 2 * x * x);
    assert.ok(Math.abs(p - analytical) < 0.00003);
  }
  assert.equal(radialWeight(2, 0, 2), 0);
  assert.ok(radialWeight(2, 1, 2) > 0);
});

test('The whole-atom sample weights each shell by occupancy and p orbitals retain their axis', () => {
  let seed = 152;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32;
  const carbon = probabilityLevels(bySymbol('C'), 0);
  const { points } = sampleField(carbon, null, 6000, random);
  assert.equal(points.filter((n, i) => i % 6 === 4 && n === 1).length, 2000);
  const pz = sampleField([carbon.at(-1)], 3, 5000, random).points;
  let z2 = 0;
  for (let i = 0; i < pz.length; i += 6) z2 += (pz[i + 2] / pz[i + 3]) ** 2;
  assert.ok(Math.abs(z2 / 5000 - 0.6) < 0.035);
});
