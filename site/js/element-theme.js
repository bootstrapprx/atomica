// Element/category theming for the electron-cloud animation.
// Each element gets a recognizable hue (CPK-inspired, tuned for dark
// backgrounds): category drives the family, the symbol overrides for the
// best-known elements so H, O, N, Cl… look like themselves everywhere.

export const CATEGORY_COLORS = {
  alkali: '#ff7a7a',
  alkaline: '#ffb26b',
  transition: '#ffd166',
  post: '#8fb8ff',
  metalloid: '#7fe0b2',
  nonmetal: '#a8e063',
  halogen: '#7ee8c7',
  noble: '#c39bff',
  lanth: '#ff9ec6',
  act: '#ff8fa3',
  unknown: '#9db2c8',
};

// CPK-ish overrides (dark-theme friendly versions).
export const ELEMENT_COLORS = {
  H: '#e8eef7',
  He: '#d9c8ff',
  Li: '#c99aff',
  B: '#ffb8a3',
  C: '#9aa5b1',
  N: '#6f9dff',
  O: '#ff6b5e',
  F: '#7fe8a8',
  Na: '#b388ff',
  Mg: '#8fe388',
  Al: '#c9d4e3',
  Si: '#e8b07d',
  P: '#ffa14d',
  S: '#ffd94d',
  Cl: '#4ade80',
  K: '#b388ff',
  Ca: '#7dd3fc',
  Fe: '#e08a4c',
  Co: '#ff8fb2',
  Ni: '#7ee8a2',
  Cu: '#f09a5a',
  Zn: '#9db4d4',
  Br: '#a9714b',
  I: '#b48ce8',
  Au: '#ffd94d',
  Hg: '#c9d4e3',
  Pb: '#8fa3bf',
  U: '#8fe388',
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
}

// Build a density palette for an element: near-white core -> element hue ->
// deep shade, so denser regions read brighter in the element's own color.
export function elementPalette(element) {
  const base = ELEMENT_COLORS[element?.s] || CATEGORY_COLORS[element?.cat] || '#9db2c8';
  const white = mix(base, '#ffffff', 0.82);
  const light = mix(base, '#ffffff', 0.45);
  const mid = hexToRgb(base);
  const deep = mix(base, '#0b1020', 0.55);
  const toCss = ([r, g, b]) => `rgb(${r},${g},${b})`;
  return [white, light, mid, deep].map(toCss).concat([toCss(mid), toCss(deep)]);
}

// Shell palette anchored on the element hue: shell 1 near-white, then the
// element color, rotating hue slightly per shell so layers stay distinct.
export function shellPaletteFor(element) {
  const base = ELEMENT_COLORS[element?.s] || CATEGORY_COLORS[element?.cat] || '#9db2c8';
  const [r, g, b] = hexToRgb(base);
  const toCss = (rgb) => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  const lighten = (t) => toCss(mix(base, '#ffffff', t));
  const shift = (rgb, k) =>
    toCss(rgb.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))));
  return [
    lighten(0.75),
    toCss([r, g, b]),
    shift([Math.min(255, r * 0.65 + 60), g, Math.min(255, b * 0.8 + 70)], 1),
    shift([r, Math.min(255, g * 0.7 + 70), Math.min(255, b * 0.65 + 60)], 1),
    lighten(0.15),
    shift([Math.min(255, r * 0.8 + 40), Math.min(255, g * 0.8 + 40), b], 1),
    lighten(0.35),
  ];
}

// Nucleus radius in pm (R = 1.2 fm * A^(1/3), 1 fm = 1000 pm) and the
// display radius used by the cloud scene (compressed so the nucleus stays
// visible without dwarfing the electron cloud).
export function nucleusRadiusPm(protons, neutrons) {
  const a = Math.max(1, (protons || 0) + (neutrons || 0));
  return 1.2 * Math.cbrt(a) * 1000; // pm
}

export function displayNucleusRadiusPm(protons, neutrons, extentPm) {
  const real = nucleusRadiusPm(protons, neutrons);
  // True nuclear radii are ~1e5x smaller than atomic ones, so a literal
  // scale would be invisible. Exaggerate mildly and proportionally:
  // ~1.2% of the cloud extent for H, growing with A^(1/3) to ~5% for Fe,
  // capped at 7% so heavy atoms never get a giant ball in the middle.
  const scaled = real * 12;
  return Math.min(extentPm * 0.07, Math.max(extentPm * 0.012, scaled));
}
