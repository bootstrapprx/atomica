// Aqueous acid/base equilibrium solver (phase 6).
// Charge balance solved by bisection on pH — robust for strong/weak
// monoprotic systems and mixtures. Activity coefficients are ignored
// (ideal dilute solution); validate against PHREEQC before claiming
// more than educational accuracy.
const Kw = 1e-14;

// species: [{ concentration, ka }] weak acid HA; ka = Infinity means
// strong acid (fully dissociated). bases: [{ concentration }] strong
// base cation (e.g. Na+ from NaOH).
export function solvePh({ acids = [], bases = [] } = {}) {
  const chargeBalance = (ph) => {
    const h = 10 ** -ph;
    const oh = Kw / h;
    let charge = h - oh;
    for (const base of bases) charge += base.concentration;
    for (const acid of acids) {
      const dissociated = acid.ka === Infinity
        ? acid.concentration
        : (acid.concentration * acid.ka) / (acid.ka + h);
      charge -= dissociated;
    }
    return charge;
  };
  let low = -1;
  let high = 15;
  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    if (chargeBalance(mid) > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export const strongAcidPh = (concentration) =>
  solvePh({ acids: [{ concentration, ka: Infinity }] });
export const strongBasePh = (concentration) =>
  solvePh({ bases: [{ concentration }] });
export const weakAcidPh = (concentration, ka) =>
  solvePh({ acids: [{ concentration, ka }] });

// Titration: weak/strong acid analyte titrated with strong base.
// Volumes in mL, concentrations in mol/L. Returns [{ volume, ph }].
export function titrationCurve({ analyteVolume, analyteConcentration, ka, titrantConcentration, maxVolume, steps = 100 }) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const volume = (maxVolume * i) / steps;
    const total = analyteVolume + volume;
    const ph = solvePh({
      acids: [{ concentration: (analyteConcentration * analyteVolume) / total, ka }],
      bases: [{ concentration: (titrantConcentration * volume) / total }],
    });
    points.push({ volume, ph });
  }
  return points;
}
