import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { molarMass, balance, reactions } from '../../packages/chem-core/src/calculate.js';
import { geometry, presets } from '../../packages/chem-core/src/geometry.js';

// Phase 4: tools in React over packages/chem-core — same engines the
// legacy app uses, so parity is by construction, not by copy.
function useResult(fn, input) {
  return useMemo(() => {
    try {
      return { value: fn(input) };
    } catch (error) {
      return { error: String(error?.message || error) };
    }
  }, [input]);
}

function App() {
  const [formula, setFormula] = useState('C9H8O4');
  const [equation, setEquation] = useState('C3H8+O2=CO2+H2O');
  const [preset, setPreset] = useState('H2O');
  const mass = useResult(molarMass, formula);
  const balanced = useResult(balance, equation);
  const [name, center, ligands, bonds] = presets[preset];
  const shape = geometry(bonds);
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', margin: '1rem', maxWidth: '52rem' }}>
      <h1>Ferramentas</h1>

      <section>
        <h2>Massa molar</h2>
        <input
          value={formula}
          onChange={(e) => setFormula(e.target.value)}
          aria-label="Fórmula química"
        />
        {mass.value ? (
          <p>
            <strong>{mass.value.total.toFixed(3)} g/mol</strong>{' — '}
            {mass.value.parts
              .map((p) => `${p.symbol}×${p.n}: ${p.mass.toFixed(3)}${p.isotope ? ' (isótopo)' : ''}`)
              .join(' · ')}
          </p>
        ) : (
          <p role="alert">{mass.error}</p>
        )}
      </section>

      <section>
        <h2>Balanceamento</h2>
        <input
          value={equation}
          onChange={(e) => setEquation(e.target.value)}
          aria-label="Equação química"
          style={{ width: '22rem' }}
        />
        {balanced.value ? <p><strong>{balanced.value}</strong></p> : <p role="alert">{balanced.error}</p>}
        <p>
          Exemplos:{' '}
          {reactions.flat().slice(0, 6).map((r) => (
            <button key={r} type="button" onClick={() => setEquation(r)} style={{ marginRight: '0.4rem' }}>
              {r}
            </button>
          ))}
        </p>
      </section>

      <section>
        <h2>Geometria molecular (VSEPR)</h2>
        <select value={preset} onChange={(e) => setPreset(e.target.value)} aria-label="Molécula">
          {Object.keys(presets).map((key) => (
            <option key={key} value={key}>{key}</option>
          ))}
        </select>
        <p>
          <strong>{name}</strong> — centro {center}, ligantes {ligands}.<br />
          Geometria eletrônica: {shape.electron} · molecular: {shape.molecule} ·
          ângulos ideais: {shape.ideal} · hibridização: {shape.hybrid} ·
          {shape.polar ? ' polar' : ' apolar'} · {shape.pairs} par(es) livre(s)
        </p>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
