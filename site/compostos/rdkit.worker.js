// RDKit.js in a Web Worker: validation and identity off the main thread.
// Identity is the InChIKey; SMILES is only a representation.
import initRDKitModule from '@rdkit/rdkit';
import wasmUrl from '@rdkit/rdkit/RDKit_minimal.wasm?url';

let rdkitPromise = null;
function rdkit() {
  rdkitPromise ??= initRDKitModule({ locateFile: () => wasmUrl });
  return rdkitPromise;
}

self.onmessage = async (event) => {
  const { id, smiles } = event.data;
  try {
    const RDKit = await rdkit();
    const mol = RDKit.get_mol(smiles);
    if (!mol || !mol.is_valid()) {
      mol?.delete();
      self.postMessage({ id, ok: false, error: 'Estrutura inválida para o RDKit.' });
      return;
    }
    const inchi = mol.get_inchi();
    const result = {
      id,
      ok: true,
      smiles: mol.get_smiles(),
      inchi,
      inchikey: RDKit.get_inchikey_for_inchi(inchi),
      descriptors: JSON.parse(mol.get_descriptors()),
    };
    mol.delete();
    self.postMessage(result);
  } catch (error) {
    self.postMessage({ id, ok: false, error: String(error?.message || error) });
  }
};
