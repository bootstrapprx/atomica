import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadExperiments, saveExperiment, removeExperiment, exportNotebook,
} from '../packages/lab/src/notebook.js';

const fakeStorage = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
};

test('Notebook saves, removes and exports experiments', () => {
  const storage = fakeStorage();
  saveExperiment({ kind: 'titration', acid: 'acetic', volume: 12.5, ph: 4.74 }, storage);
  const [saved] = saveExperiment({ kind: 'titration', acid: 'hcl', volume: 25, ph: 7 }, storage);
  assert.equal(loadExperiments(storage).length, 2);
  assert.ok(saved.savedAt);
  assert.equal(removeExperiment(saved.id, storage).length, 1);
  const exported = JSON.parse(exportNotebook(storage));
  assert.equal(exported.kind, 'lab-notebook');
  assert.equal(exported.experiments[0].acid, 'acetic');
});

test('Notebook survives corrupt storage', () => {
  const storage = fakeStorage();
  storage.setItem('atomica.lab.notebook.v1', 'não-json');
  assert.deepEqual(loadExperiments(storage), []);
});
