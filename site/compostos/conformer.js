// 3D conformer via OpenChemLib (torsion-based generation + MMFF94
// minimisation), loaded lazily only when the user asks for 3D.
// Honest level: plausible conformer, not a measured structure.
const CPK = {
  H: ['#ccd5e6', 0.31], C: ['#505461', 0.66], N: ['#466ddd', 0.65],
  O: ['#df544c', 0.66], F: ['#6cc7ab', 0.57], Cl: ['#61b659', 0.99],
  Br: ['#995b3b', 1.14], I: ['#7d3c98', 1.33], S: ['#eabc39', 1.05],
  P: ['#ec9452', 1.07], B: ['#d99184', 0.84], Si: ['#c8a165', 1.11],
};

export async function generateConformer(smiles) {
  const [{ default: OCL, Resources }, resources] = await Promise.all([
    import('openchemlib'),
    import('../../node_modules/openchemlib/dist/resources.json').then((m) => m.default),
  ]);
  Resources.register(resources);
  const mol = OCL.Molecule.fromSmiles(smiles);
  const generator = new OCL.ConformerGenerator(12345);
  const conformer = generator.getOneConformerAsMolecule(mol);
  if (!conformer) throw new Error('Não foi possível gerar um conformero 3D.');
  const forceField = new OCL.ForceFieldMMFF94(
    conformer,
    OCL.ForceFieldMMFF94.MMFF94,
  );
  forceField.minimise();
  const energy = forceField.getTotalEnergy();
  const atoms = Array.from({ length: conformer.getAllAtoms() }, (_, i) => {
    const label = conformer.getAtomLabel(i);
    const [color, radius] = CPK[label] || ['#b8b8b8', 0.7];
    return {
      label,
      color,
      radius,
      position: [conformer.getAtomX(i), conformer.getAtomY(i), conformer.getAtomZ(i)],
    };
  });
  const bonds = Array.from({ length: conformer.getAllBonds() }, (_, i) => [
    conformer.getBondAtom(i, 0),
    conformer.getBondAtom(i, 1),
  ]);
  // Center on centroid for the camera.
  const center = [0, 1, 2].map(
    (axis) => atoms.reduce((sum, a) => sum + a.position[axis], 0) / atoms.length,
  );
  atoms.forEach((a) => {
    a.position = a.position.map((v, axis) => v - center[axis]);
  });
  return { atoms, bonds, energy };
}
