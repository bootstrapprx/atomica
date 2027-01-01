import { ionSubshells, upper } from '../data/chemistry.js';

// Thermal model for the atom viewer (educational, first ionisation only).
// Ionised fraction from the Saha equation at a reference electron density;
// excited fraction from a two-level Boltzmann population whose gap is a
// typical fraction of the first ionisation energy. Neither replaces a
// plasma simulation: the UI labels the density and the approximation.
export const SAHA_DENSITY = 1e24; // m^-3, reference electron density
const KB_EV = 8.617333262e-5; // Boltzmann constant, eV/K
// 2 * (2*pi*m_e*k_B*T/h^2)^(3/2) / n_e  ->  prefactor per T^(3/2), m^-3
const SAHA_COEF = 4.829366077951086e21;

export function sahaFraction(tempK, ionizationEV, density = SAHA_DENSITY) {
  if (!(tempK > 0) || ionizationEV == null) return 0;
  const ratio = (SAHA_COEF * tempK ** 1.5) / density * Math.exp(-ionizationEV / (KB_EV * tempK));
  return ratio / (1 + ratio);
}

export function excitationFraction(tempK, ionizationEV) {
  if (!(tempK > 0) || ionizationEV == null) return 0;
  const gap = 0.35 * ionizationEV; // typical first excitation gap, eV
  const x = Math.exp(-gap / (KB_EV * tempK));
  return x / (1 + x);
}

export function phaseAt(tempK, meltingK, boilingK, ionized = 0) {
  if (ionized >= 0.5) return 'plasma';
  if (boilingK != null && tempK >= boilingK) return 'gas';
  if (meltingK != null && tempK >= meltingK) return 'liquid';
  if (meltingK == null && boilingK == null) return 'unknown';
  return 'solid';
}

export const PHASE_LABELS = {
  solid: ['Solid', 'Sólido'],
  liquid: ['Liquid', 'Líquido'],
  gas: ['Gas', 'Gás'],
  plasma: ['Ionised gas (plasma)', 'Gás ionizado (plasma)'],
  unknown: ['Phase unavailable', 'Fase indisponível'],
};

export function formatSubshells(levels) {
  return levels.map(({ n, l, count }) => `${n}${'spdf'[l]}${upper(count)}`).join(' ');
}

// Dominant species and its configuration at tempK: the neutral (or selected
// ion) configuration until the Saha fraction passes 50%, then one electron
// higher. Excited electrons do not change the electron count.
export function thermalConfig(element, charge, tempK, ionizationEV) {
  const ionized = sahaFraction(tempK, ionizationEV);
  const species = ionized >= 0.5 ? charge + 1 : charge;
  return {
    species,
    ionized,
    excited: excitationFraction(tempK, ionizationEV),
    config: formatSubshells(ionSubshells(element, species)),
  };
}

export const tempLabel = (tempK) =>
  tempK >= 1000 ? `${Math.round(tempK).toLocaleString('en-US')} K` : `${Math.round(tempK)} K`;
