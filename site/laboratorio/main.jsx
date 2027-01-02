import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { titrationCurve } from '../../packages/lab/src/ph.js';
import {
  loadExperiments, saveExperiment, removeExperiment, exportNotebook,
} from '../../packages/lab/src/notebook.js';

// Phase 6: laboratory, first bench — acid/base titration.
// Explore mode: move the burette, watch pH and the curve.
const ACIDS = [
  { label: 'Ácido acético (fraco, pKa 4,74)', ka: 1.8e-5 },
  { label: 'Ácido clorídrico (forte)', ka: Infinity },
  { label: 'Ácido fórmico (fraco, pKa 3,75)', ka: 1.8e-4 },
];

function App() {
  const [acidIndex, setAcidIndex] = useState(0);
  const [volume, setVolume] = useState(0);
  const [experiments, setExperiments] = useState(() => loadExperiments());
  const curve = useMemo(() => titrationCurve({
    analyteVolume: 25,
    analyteConcentration: 0.1,
    ka: ACIDS[acidIndex].ka,
    titrantConcentration: 0.1,
    maxVolume: 50,
    steps: 200,
  }), [acidIndex]);
  const current = curve.reduce((best, p) =>
    Math.abs(p.volume - volume) < Math.abs(best.volume - volume) ? p : best);
  const width = 640;
  const height = 360;
  const x = (v) => 40 + (v / 50) * (width - 60);
  const y = (ph) => height - 30 - (ph / 14) * (height - 60);
  const path = curve.map((p, i) => `${i ? 'L' : 'M'}${x(p.volume).toFixed(1)},${y(p.ph).toFixed(1)}`).join(' ');
  const indicator = current.ph < 3.1 ? '#d64541' : current.ph > 4.4 ? '#e8b93e' : '#e07a3f';
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', margin: '1rem', maxWidth: '46rem' }}>
      <h1>Laboratório — titulação ácido-base</h1>
      <p>
        25 mL de ácido 0,1 mol/L titulados com NaOH 0,1 mol/L.
        Solver de balanço de cargas, solução ideal diluída.
      </p>
      <p>
        <select
          value={acidIndex}
          onChange={(e) => { setAcidIndex(Number(e.target.value)); setVolume(0); }}
          aria-label="Ácido"
        >
          {ACIDS.map((acid, i) => <option key={acid.label} value={i}>{acid.label}</option>)}
        </select>
      </p>
      <p>
        <label>
          Bureta: {volume.toFixed(1)} mL{' '}
          <input
            type="range" min="0" max="50" step="0.1" value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume de NaOH adicionado em mililitros"
            style={{ width: '20rem' }}
          />
        </label>{' '}
        <strong>pH {current.ph.toFixed(2)}</strong>{' '}
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block', width: '1rem', height: '1rem',
            borderRadius: '50%', background: indicator, verticalAlign: 'middle',
          }}
        />{' '}
        alaranjado de metila
      </p>
      <svg viewBox={`0 0 ${width} ${height}`} role="img"
        aria-label={`Curva de titulação. Em ${volume.toFixed(1)} mililitros, pH ${current.ph.toFixed(2)}.`}
        style={{ width: '100%', background: '#10141c', borderRadius: '8px' }}>
        {[0, 7, 14].map((ph) => (
          <g key={ph}>
            <line x1={40} x2={width - 20} y1={y(ph)} y2={y(ph)} stroke="#ffffff33" />
            <text x={8} y={y(ph) + 4} fill="#fff" fontSize="12">{ph}</text>
          </g>
        ))}
        <line x1={x(25)} x2={x(25)} y1={30} y2={height - 30} stroke="#ffffff55" strokeDasharray="4 4" />
        <text x={x(25) + 4} y={42} fill="#fff" fontSize="12">equivalência (25 mL)</text>
        <path d={path} fill="none" stroke="#6cc7ab" strokeWidth="2.5" />
        <circle cx={x(current.volume)} cy={y(current.ph)} r="5" fill="#fff" />
      </svg>
      <p>
        <button
          type="button"
          onClick={() => setExperiments(saveExperiment({
            kind: 'titration',
            acid: ACIDS[acidIndex].label,
            volume: Number(volume.toFixed(1)),
            ph: Number(current.ph.toFixed(2)),
          }))}
        >
          Registrar no caderno
        </button>{' '}
        <button
          type="button"
          onClick={() => {
            const blob = new Blob([exportNotebook()], { type: 'application/json' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'atomica-caderno.json';
            link.click();
            URL.revokeObjectURL(link.href);
          }}
        >
          Exportar caderno (JSON)
        </button>
      </p>
      {experiments.length > 0 && (
        <section>
          <h2>Caderno do laboratório</h2>
          <ul>
            {experiments.map((e) => (
              <li key={e.id}>
                {new Date(e.savedAt).toLocaleString('pt-BR')} — {e.acid},{' '}
                {e.volume} mL, pH {e.ph}{' '}
                <button type="button" onClick={() => setExperiments(removeExperiment(e.id))}>
                  Remover
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p>
        Na meia-equivalência (12,5 mL) de um ácido fraco, pH = pKa.
        No ponto de equivalência o sal hidrolisa e o pH passa de 7.
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
