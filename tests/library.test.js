import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLibrary, saveCompound, removeCompound } from '../site/compostos/library.js';

const fakeStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
  };
};

test('Library saves by InChIKey without duplicates', () => {
  const storage = fakeStorage();
  saveCompound({ name: 'Aspirina', smiles: 'CC(=O)O', inchikey: 'BSYNRYMUTXBXSQ-UHFFFAOYSA-N' }, storage);
  saveCompound({ name: 'Aspirina 2', smiles: 'CC(=O)O', inchikey: 'BSYNRYMUTXBXSQ-UHFFFAOYSA-N' }, storage);
  const library = loadLibrary(storage);
  assert.equal(library.length, 1);
  assert.equal(library[0].name, 'Aspirina 2');
  assert.ok(library[0].savedAt);
});

test('Library removes and survives corrupt storage', () => {
  const storage = fakeStorage();
  saveCompound({ name: 'Água', smiles: 'O', inchikey: 'XLYOFNOQVPJJNP-UHFFFAOYSA-N' }, storage);
  assert.equal(removeCompound('XLYOFNOQVPJJNP-UHFFFAOYSA-N', storage).length, 0);
  storage.setItem('atomica.compounds.v1', '{quebrado');
  assert.deepEqual(loadLibrary(storage), []);
});
