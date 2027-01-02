// Lab notebook (phase 6): experiments saved locally, exportable as JSON.
// localStorage today; the shape is the contract for SQLite/OPFS later.
const KEY = 'atomica.lab.notebook.v1';

export function loadExperiments(storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveExperiment(entry, storage = localStorage) {
  const experiments = loadExperiments(storage);
  experiments.unshift({
    id: entry.id || `${Date.now()}-${experiments.length}`,
    savedAt: new Date().toISOString(),
    ...entry,
  });
  storage.setItem(KEY, JSON.stringify(experiments));
  return experiments;
}

export function removeExperiment(id, storage = localStorage) {
  const experiments = loadExperiments(storage).filter((e) => e.id !== id);
  storage.setItem(KEY, JSON.stringify(experiments));
  return experiments;
}

export function exportNotebook(storage = localStorage) {
  return JSON.stringify(
    { app: 'atomica', kind: 'lab-notebook', version: 1, experiments: loadExperiments(storage) },
    null,
    2,
  );
}
