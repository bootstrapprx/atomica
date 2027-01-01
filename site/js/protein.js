// Protein sketch model: sequence -> composition, molecular weight,
// charge at pH 7, hydrophobicity profile and a schematic secondary
// structure. Educational estimates from standard residue tables.
export const AMINO_ACIDS = {
  A: ['Alanine', 'Ala', 89.09, 1.8], G: ['Glycine', 'Gly', 75.07, -0.4],
  V: ['Valine', 'Val', 117.15, 4.2], L: ['Leucine', 'Leu', 131.17, 3.8],
  I: ['Isoleucine', 'Ile', 131.17, 4.5], M: ['Methionine', 'Met', 149.21, 1.9],
  F: ['Phenylalanine', 'Phe', 165.19, 2.8], W: ['Tryptophan', 'Trp', 204.23, -0.9],
  P: ['Proline', 'Pro', 115.13, -1.6], S: ['Serine', 'Ser', 105.09, -0.8],
  T: ['Threonine', 'Thr', 119.12, -0.7], C: ['Cysteine', 'Cys', 121.16, 2.5],
  Y: ['Tyrosine', 'Tyr', 181.19, -1.3], N: ['Asparagine', 'Asn', 132.12, -3.5],
  Q: ['Glutamine', 'Gln', 146.15, -3.5], D: ['Aspartate', 'Asp', 133.10, -3.5],
  E: ['Glutamate', 'Glu', 147.13, -3.5], K: ['Lysine', 'Lys', 146.19, -3.9],
  R: ['Arginine', 'Arg', 174.20, -4.5], H: ['Histidine', 'His', 155.16, -3.2],
};
const CHARGE = { D: -1, E: -1, K: 1, R: 1, H: 0.1 };
const WATER = 18.015;

export function cleanSequence(raw) {
  return String(raw ?? '').toUpperCase().replace(/[^A-Z]/g, '').split('')
    .filter((c) => c in AMINO_ACIDS).join('');
}

export function analyzeProtein(sequence) {
  const seq = cleanSequence(sequence);
  const composition = {};
  let weight = WATER, charge = 0, hydrophobic = 0;
  for (const c of seq) {
    composition[c] = (composition[c] || 0) + 1;
    weight += AMINO_ACIDS[c][2] - WATER;
    charge += CHARGE[c] || 0;
    if (AMINO_ACIDS[c][3] > 0) hydrophobic++;
  }
  // Sliding-window hydrophobicity (Kyte-Doolittle), window 5.
  const profile = [];
  for (let i = 0; i < seq.length; i++) {
    const win = [...seq.slice(Math.max(0, i - 2), i + 3)];
    profile.push(win.reduce((s, c) => s + AMINO_ACIDS[c][3], 0) / win.length);
  }
  return {
    seq,
    length: seq.length,
    composition,
    weight,
    charge,
    hydrophobicFraction: seq.length ? hydrophobic / seq.length : 0,
    profile,
    structure: secondaryStructure(seq),
  };
}

// Schematic assignment: proline breaks helices, hydrophobic runs favour
// strands, charged/polar runs favour coils. Segmented, not predicted.
export function secondaryStructure(seq) {
  const out = [];
  let run = 0;
  for (const c of seq) {
    const hydro = AMINO_ACIDS[c][3];
    if (c === 'P' || c === 'G') { run = 0; out.push('C'); }
    else if (hydro > 1.5) { run++; out.push(run >= 3 ? 'E' : 'H'); }
    else if (hydro < -2) { run = 0; out.push('C'); }
    else out.push('H');
  }
  return out.join('');
}

export const STRUCTURE_INFO = {
  H: ['Alpha helix', 'α-hélice', '#e0524d'],
  E: ['Beta strand', 'Folha β', '#4d7de0'],
  C: ['Coil / loop', 'Alça / enrolamento', '#8a94a6'],
};
