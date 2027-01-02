import test from 'node:test';
import assert from 'node:assert/strict';
import { moleculeGroup } from '../packages/render/src/index.js';

const water = [
  { position: [0, 0, 0], radius: 0.66, color: '#df544c' },
  { position: [0.76, 0.59, 0], radius: 0.31, color: '#ccd5e6' },
  { position: [-0.76, 0.59, 0], radius: 0.31, color: '#ccd5e6' },
];

test('Molecule group is two draw calls regardless of atom count', () => {
  const group = moleculeGroup(water, [[0, 1], [0, 2]]);
  assert.equal(group.children.length, 2);
  const [bonds, atoms] = group.children;
  assert.equal(bonds.count, 2);
  assert.equal(atoms.geometry.instanceCount, 3);
  assert.equal(atoms.geometry.attributes.iCenter.count, 3);
});

test('Impostor buffers carry centers, radii and colors', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({
    position: [i, 0, 0], radius: 0.5, color: '#466ddd',
  }));
  const group = moleculeGroup(many, []);
  const atoms = group.children[1];
  assert.equal(atoms.geometry.instanceCount, 500);
  assert.equal(atoms.geometry.attributes.iRadius.array[499], 0.5);
});
