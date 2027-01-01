import test from 'node:test';
import assert from 'node:assert/strict';
import { sahaFraction, excitationFraction, phaseAt, thermalConfig } from '../site/js/thermal.js';
import { packNucleus } from '../site/js/atom.js';
import { formulaOf, molarMassOf, bondSum, layoutMolecule, valenceOf } from '../site/js/molbuilder.js';
import { analyzeProtein, cleanSequence, secondaryStructure } from '../site/js/protein.js';
import { atoms, bySymbol } from '../site/data/chemistry.js';

test('Saha fraction is ~0 at room temperature and grows with T', () => {
  assert.ok(sahaFraction(298, 7.9) < 1e-6);
  assert.ok(sahaFraction(10000, 13.598) < 0.01); // hydrogen barely ionised at 10 kK
  assert.ok(sahaFraction(10000, 5.139) > 0.5); // sodium mostly ionised
  assert.ok(sahaFraction(30000, 13.598) > 0.9);
  assert.ok(sahaFraction(100000, 24.587) > 0.9);
});

test('excitation stays below ionisation and phase follows melting/boiling', () => {
  assert.ok(excitationFraction(298, 7.9) < 1e-4);
  assert.ok(excitationFraction(30000, 7.9) > excitationFraction(5800, 7.9));
  assert.equal(phaseAt(298, 1811, 3134, 0), 'solid');
  assert.equal(phaseAt(2000, 1811, 3134, 0), 'liquid');
  assert.equal(phaseAt(4000, 1811, 3134, 0), 'gas');
  assert.equal(phaseAt(4000, 1811, 3134, 0.9), 'plasma');
});

test('thermal config removes one electron past 50% ionisation', () => {
  const fe = bySymbol('Fe');
  const cold = thermalConfig(fe, 0, 298, 7.902);
  assert.equal(cold.species, 0);
  assert.match(cold.config, /4s²/);
  const hot = thermalConfig(fe, 0, 30000, 7.902);
  assert.equal(hot.species, 1);
  const na = bySymbol('Na');
  assert.equal(thermalConfig(na, 0, 10000, 5.139).species, 1);
});

test('nucleus packing conserves protons/neutrons and grows with A', () => {
  const fe = packNucleus(26, 30);
  assert.equal(fe.nucleons.filter((n) => n.kind === 'p').length, 26);
  assert.equal(fe.nucleons.filter((n) => n.kind === 'n').length, 30);
  assert.ok(packNucleus(92, 146).radius > fe.radius);
  assert.deepEqual(packNucleus(26, 30).nucleons.map((n) => n.kind), fe.nucleons.map((n) => n.kind));
});

test('molecule builder helpers: formula, mass, valence sums, layout', () => {
  assert.match(formulaOf(['C','H','H','H','H']), /^CH/); assert.equal(formulaOf(['H','H','O']), 'H2O'.replace('2','\u2082'));
  assert.ok(Math.abs(molarMassOf(['H', 'H', 'O']) - 18.015) < 0.05);
  const used = bondSum(['C', 'H', 'H'], [[0, 1, 1], [0, 2, 1]]);
  assert.deepEqual(used, [2, 1, 1]);
  assert.equal(valenceOf('Cl'), 1);
  const pos = layoutMolecule(['C', 'H', 'H'], [[0, 1, 1], [0, 2, 1]]);
  assert.ok(pos[1].distanceTo(pos[2]) > 0.5);
  assert.equal(atoms.length, 118);
});

test('protein analysis: cleaning, weight, charge, structure', () => {
  assert.equal(cleanSequence('mk tv-1AX'), 'MKTVA');
  const d = analyzeProtein('MKTVRILLALAVAAALPAMA');
  assert.equal(d.length, 20);
  assert.ok(d.weight > 1800 && d.weight < 2300);
  assert.equal(d.composition.M, 2);
  assert.ok(d.profile.length === 20);
  assert.match(secondaryStructure('PPPP'), /^C{4}$/);
  assert.equal(analyzeProtein('').length, 0);
});
