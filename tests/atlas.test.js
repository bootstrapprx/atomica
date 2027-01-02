import test from 'node:test';
import assert from 'node:assert/strict';
import { atoms, bySymbol } from '../site/data/chemistry.js';
import { ATLAS_LAYERS, atlasRows, originCode } from '../site/data/atlas.js';

test('Atlas covers all 118 elements in sixteen layers', () => {
  assert.equal(ATLAS_LAYERS.length, 16);
  assert.equal(new Set(ATLAS_LAYERS.map(([id]) => id)).size, 16);
  for (const e of atoms) {
    for (const pt of [false, true]) {
      const rows = atlasRows(e, pt);
      assert.ok(rows.length >= 4, e.s);
      for (const [label, value] of rows) {
        assert.ok(label && value, e.s);
        assert.doesNotMatch(String(value), /undefined|NaN/);
      }
    }
  }
});

test('Cosmic origin classes stay honest at the boundaries', () => {
  assert.equal(originCode(bySymbol('H')), 'primordial');
  assert.equal(originCode(bySymbol('He')), 'primordialStellar');
  assert.equal(originCode(bySymbol('Be')), 'spallation');
  assert.equal(originCode(bySymbol('Fe')), 'stellar');
  assert.equal(originCode(bySymbol('Au')), 'neutronCapture');
  assert.equal(originCode(bySymbol('Tc')), 'noStable');
  assert.equal(originCode(bySymbol('Pm')), 'noStable');
  assert.equal(originCode(bySymbol('Bi')), 'bismuth');
  assert.equal(originCode(bySymbol('Po')), 'decayChain');
  assert.equal(originCode(bySymbol('U')), 'actinide');
  assert.equal(originCode(bySymbol('Pu')), 'traceArtificial');
  assert.equal(originCode(bySymbol('Og')), 'superheavy');
});

test('Synthetic and decay-only elements never claim natural occurrence', () => {
  const where = (s, pt) => atlasRows(bySymbol(s), pt)[1][1];
  for (const pt of [false, true]) {
    for (const s of ['Rf', 'Db', 'Ts', 'Lv']) {
      assert.doesNotMatch(where(s, pt), /concentrated in ores|concentrado em minérios|sulfide|sulfeto|seawater|água do mar/i, s);
    }
    for (const s of ['Cm', 'Bk', 'Cf', 'Lr']) {
      assert.doesNotMatch(where(s, pt), /found in uranium|encontrado em minérios/i, s);
    }
    assert.doesNotMatch(where('Pm', pt), /monazite|monazita|not truly rare|não é realmente raro/i);
    assert.doesNotMatch(where('At', pt), /seawater|água do mar/i);
    assert.doesNotMatch(where('Fr', pt), /silicate|silicáticos|electrolysis|eletrólise/i);
  }
  assert.match(where('Rf', true), /Sem ocorrência natural/);
  assert.match(where('Ts', false), /No natural occurrence/);
});

test('Atlas rows are bilingual and name Brazil where curated', () => {
  const ironEn = atlasRows(bySymbol('Fe'), false);
  const ironPt = atlasRows(bySymbol('Fe'), true);
  assert.ok(ironEn.some(([label]) => label === 'Cosmic origin'));
  assert.ok(ironPt.some(([label]) => label === 'Origem cósmica'));
  assert.ok(ironPt.some(([, value]) => value.includes('Carajás')));
  assert.ok(atlasRows(bySymbol('Sn'), true).some(([, value]) => value.includes('Pitinga')));
  assert.ok(atlasRows(bySymbol('Og'), false).some(([, value]) => value.includes('no macroscopic sample')));
});
