import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { atoms, bySymbol, ionShells } from '../site/data/chemistry.js';
import { balance, parse, molarMass, reactions } from '../site/js/calculate.js';
import { geometry, decodeModel, encodeModel, presets } from '../site/js/geometry.js';

test('118 unique elements have complete neutral shells and direct links', () => {
  assert.equal(new Set(atoms.map((e) => e.s)).size, 118);
  for (const [i, e] of atoms.entries()) {
    assert.equal(e.n, i + 1);
    assert.equal(bySymbol(e.s.toUpperCase()), e);
    assert.ok(e.pt && e.numeric > 0);
    assert.equal(
      e.shells.reduce((n, a) => n + a, 0),
      e.n,
      e.s,
    );
    for (const q of e.charges)
      assert.equal(
        ionShells(e, q).reduce((n, a) => n + a, 0),
        e.n - q,
      );
    for (const ext of ['/index.html', '.html'])
      assert.ok(readFileSync('dist/elements/' + e.slug + ext, 'utf8').includes('?element=' + e.s));
  }
  assert.equal(bySymbol('Fe').pt, 'Ferro');
  assert.deepEqual(bySymbol('Fe').shells, [2, 8, 14, 2]);
  assert.deepEqual(ionShells(bySymbol('Na'), 1), [2, 8]);
  assert.equal(bySymbol('og').n, 118);
  assert.equal(bySymbol('fake'), undefined);
});
test('Every static page asset and internal destination resolves locally', () => {
  for (const path of [
    '',
    'app/',
    'elements/',
    'privacy/',
    'shape/',
    'flame/',
    ...atoms.map((a) => 'elements/' + a.slug + '/'),
  ]) {
    const s = readFileSync('dist/' + path + 'index.html', 'utf8');
    for (const [, url] of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const loc = 'dist' + url.split(/[?#]/)[0];
      assert.ok(existsSync(loc) || existsSync(loc + '.html'), loc);
    }
    assert.ok(!s.includes('/assets/brand/') && !s.includes('Zperiod'));
  }
});
test('Molar mass and balancing accept parentheses and reject malformed or ambiguous input', () => {
  assert.deepEqual(parse('Al₂(SO₄)₃'), { Al: 2, S: 3, O: 12 });
  assert.equal(molarMass('H2O').total, 18.015);
  assert.equal(balance('Fe + O2 → Fe2O3'), '4Fe + 3O₂ → 2Fe₂O₃');
  for (const eq of reactions.flat()) assert.ok(balance(eq));
  for (const eq of ['H2 = CO2', 'H2+H2=H2', 'H2+O2', 'Xx2=H2']) assert.throws(() => balance(eq));
  for (const s of ['', '(Na', 'Ca()', 'H2O)', 'XyZ', 'H0', 'H9999']) assert.throws(() => parse(s));
});
test('The VSEPR model updates geometry, counts and angles', () => {
  assert.equal(geometry([1, 1]).ideal, '180°');
  assert.equal(geometry([1, 1, 1]).ideal, '120°');
  assert.equal(geometry([1, 1, 1, 1]).ideal, '109.5°');
  for (const [key, shape] of Object.entries({
    H2O: 'Bent',
    NH3: 'Trigonal pyramidal',
    SF6: 'Octahedral',
    XeF4: 'Square planar',
    XeF2: 'Linear',
    ClF3: 'T-shaped',
  })) {
    const g = geometry(presets[key][3]);
    assert.equal(g.molecule, shape);
    assert.equal(g.positions.length, g.n);
  }
  for (const n of [[], [1, 1], [1, 2, 3, 0, 0, 0]]) assert.deepEqual(decodeModel(encodeModel(n)), n);
  assert.deepEqual(decodeModel('b1garbage'), [1, 1]);
});
test('Each property record has a matching symbol and valid optional measurements', async () => {
  const { physical } = await import('../site/data/physical.js');
  const { measurements } = await import('../site/data/chemistry.js');
  assert.equal(Object.keys(physical).length, 118);
  for (const element of atoms) {
    assert.ok(physical[element.s]);
    for (const options of [
      {},
      { temp: '°F', density: 'kg/m³', energy: 'eV' },
      { temp: 'K', density: 'lb/ft³' },
    ]) {
      const values = measurements(element, true, options);
      assert.ok(values.length > 0);
      assert.doesNotMatch(JSON.stringify(values), /NaN|undefined/);
    }
  }
  assert.deepEqual(
    measurements(bySymbol('Na'), false, { temp: 'K' }).find(([label]) => label === 'Melting point'),
    ['Melting point', '370.95 K'],
  );
  assert.equal(geometry([1, 1, 0, 0, 0, 0]).ideal, '180°');
});
