let worker = null;
let nextId = 1;
const pending = new Map();

export function validateSmiles(smiles) {
  worker ??= new Worker(new URL('./rdkit.worker.js', import.meta.url), { type: 'module' });
  if (!worker.onmessage) {
    worker.onmessage = (event) => {
      const { id, ...result } = event.data;
      pending.get(id)?.(result);
      pending.delete(id);
    };
  }
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    worker.postMessage({ id, smiles });
  });
}
