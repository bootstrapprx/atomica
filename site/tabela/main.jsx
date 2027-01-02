import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { atoms } from '../../packages/data/src/chemistry.js';
import { atlasRows } from '../../packages/data/src/atlas.js';

// Phase 4: periodic table + element panel in React, consuming
// packages/data. The legacy app stays untouched until parity is proven.
const CATEGORY_COLORS = {
  alkali: '#e07a5f', alkaline: '#f2cc8f', transition: '#81b29a',
  post: '#a8dadc', metalloid: '#b8b8d1', nonmetal: '#90e0a8',
  halogen: '#f4a6c0', noble: '#9db4e8', lanth: '#d8b4e2', act: '#e2a6b4',
};

function App() {
  const [selected, setSelected] = useState(atoms[25]); // Fe
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return atoms.filter((a) =>
      (!category || a.cat === category) &&
      (!q || a.s.toLowerCase() === q || a.name.toLowerCase().includes(q) ||
        a.pt.toLowerCase().includes(q) || String(a.n) === q));
  }, [query, category]);
  const visibleSet = new Set(visible.map((a) => a.n));
  const categories = [...new Map(atoms.map((a) => [a.cat, a.category[1]]))];
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', margin: '1rem' }}>
      <h1>Tabela periódica</h1>
      <p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar: ferro, Fe, 26…"
          aria-label="Buscar elemento"
        />{' '}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="">Todas as categorias</option>
          {categories.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>{' '}
        {visible.length} de 118
      </p>
      <div
        role="grid"
        aria-label="Tabela periódica"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(18, minmax(44px, 1fr))',
          gap: '3px',
          overflowX: 'auto',
        }}
      >
        {atoms.map((a) => (
          <button
            key={a.n}
            type="button"
            onClick={() => setSelected(a)}
            aria-pressed={selected.n === a.n}
            aria-label={`${a.n} ${a.pt} (${a.s})`}
            style={{
              gridRow: a.r,
              gridColumn: a.c,
              background: CATEGORY_COLORS[a.cat],
              opacity: visibleSet.has(a.n) ? 1 : 0.18,
              border: selected.n === a.n ? '3px solid #111' : '1px solid #0003',
              borderRadius: '6px',
              padding: '4px 2px',
              cursor: 'pointer',
              minHeight: '52px',
            }}
          >
            <small style={{ display: 'block', textAlign: 'left' }}>{a.n}</small>
            <strong style={{ fontSize: '1.05rem' }}>{a.s}</strong>
            <small style={{ display: 'block' }}>{a.mass}</small>
          </button>
        ))}
      </div>
      <section aria-live="polite">
        <h2>{selected.n} · {selected.pt} ({selected.s})</h2>
        <p>
          {selected.category[1]} · período {selected.period} · grupo{' '}
          {selected.group} · bloco {selected.block} · massa {selected.mass}
        </p>
        <p>Configuração: {selected.config} · camadas: {selected.shells.join(', ')}</p>
        <table>
          <tbody>
            {atlasRows(selected, true).map(([label, value]) => (
              <tr key={label}>
                <th style={{ textAlign: 'left', paddingRight: '1rem' }}>{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <a href={`/elements/${selected.slug}/`}>Ficha completa de {selected.pt}</a>
          {' · '}
          <a href="/compostos/">Criar compostos</a>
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
