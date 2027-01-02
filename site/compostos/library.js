// Local compound library (phase 3): saved in the browser, keyed by
// InChIKey — the chemical identity, not the drawing.
const KEY = 'atomica.compounds.v1';

export function loadLibrary(storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveCompound(entry, storage = localStorage) {
  const library = loadLibrary(storage).filter((c) => c.inchikey !== entry.inchikey);
  library.unshift({ ...entry, savedAt: new Date().toISOString() });
  storage.setItem(KEY, JSON.stringify(library));
  return library;
}

export function removeCompound(inchikey, storage = localStorage) {
  const library = loadLibrary(storage).filter((c) => c.inchikey !== inchikey);
  storage.setItem(KEY, JSON.stringify(library));
  return library;
}
