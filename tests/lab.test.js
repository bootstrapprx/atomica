import test from 'node:test';
import assert from 'node:assert/strict';
import { strongAcidPh, strongBasePh, weakAcidPh, titrationCurve } from '../packages/lab/src/ph.js';

const near = (actual, expected, tolerance = 0.02) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} !~= ${expected}`);

test('pH solver matches textbook values', () => {
  near(strongAcidPh(0.1), 1.0);
  near(strongBasePh(0.1), 13.0);
  near(weakAcidPh(0.1, 1.8e-5), 2.87); // acetic acid
  near(strongAcidPh(1e-8), 6.98); // water autoionisation matters
});

test('Titration curve jumps at equivalence', () => {
  const curve = titrationCurve({
    analyteVolume: 25, analyteConcentration: 0.1, ka: 1.8e-5,
    titrantConcentration: 0.1, maxVolume: 50, steps: 100,
  });
  const at = (v) => curve.reduce((best, p) =>
    Math.abs(p.volume - v) < Math.abs(best.volume - v) ? p : best).ph;
  near(at(0), 2.87);
  near(at(12.5), 4.74, 0.05); // half-equivalence: pH = pKa
  assert.ok(at(25) > 8 && at(25) < 9.5, `equivalence pH ${at(25)}`);
  assert.ok(at(50) > 11.5);
});
