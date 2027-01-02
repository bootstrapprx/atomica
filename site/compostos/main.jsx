import React, { Suspense, lazy, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { validateSmiles } from './rdkit-client.js';
import { generateConformer } from './conformer.js';
import Molecule3D from './Molecule3D.jsx';
import { loadLibrary, saveCompound, removeCompound } from './library.js';

// Ketcher is heavy (editor + Indigo WASM): it loads lazily, only on this
// route, never in the atlas/table bundles.
const Editor = lazy(async () => {
  const [{ Editor: KetcherEditor }, { StandaloneStructServiceProvider }] =
    await Promise.all([import('ketcher-react'), import('ketcher-standalone')]);
  await import('ketcher-react/dist/index.css');
  const provider = new StandaloneStructServiceProvider();
  return {
    default: ({ onInit }) => (
      <KetcherEditor
        staticResourcesUrl={import.meta.env.BASE_URL}
        structServiceProvider={provider}
        onInit={onInit}
      />
    ),
  };
});

function App() {
  const ketcher = useRef(null);
  const [smiles, setSmiles] = useState('');
  const [error, setError] = useState('');
  const [identity, setIdentity] = useState(null);
  const [conformer, setConformer] = useState(null);
  const [library, setLibrary] = useState(() => loadLibrary());
  const [name, setName] = useState('');
  async function readSmiles() {
    try {
      setError('');
      const drawn = await ketcher.current.getSmiles();
      setSmiles(drawn);
      setIdentity(await validateSmiles(drawn));
    } catch (e) {
      setError(String(e?.message || e));
    }
  }
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', margin: '1rem' }}>
      <h1>Compostos</h1>
      <p>Desenhe uma estrutura. O editor roda inteiro no navegador (Indigo WASM).</p>
      <div style={{ height: '70vh', border: '1px solid #ccc' }}>
        <Suspense fallback={<p style={{ padding: '1rem' }}>Carregando editor…</p>}>
          <Editor onInit={(instance) => { ketcher.current = instance; }} />
        </Suspense>
      </div>
      <p>
        <button type="button" onClick={readSmiles}>Obter SMILES</button>{' '}
        {smiles && <code>{smiles}</code>}
        {error && <span role="alert">{error}</span>}
      </p>
      {identity?.ok && (
        <p>
          InChIKey: <code>{identity.inchikey}</code>
          {' · '}massa exata: {identity.descriptors.exactmw?.toFixed(4)}
          {' · '}logP: {identity.descriptors.CrippenClogP?.toFixed(2)}
        </p>
      )}
      {identity && !identity.ok && <p role="alert">{identity.error}</p>}
      {identity?.ok && (
        <p>
          <button
            type="button"
            onClick={async () => {
              try { setConformer(await generateConformer(smiles)); }
              catch (e) { setError(String(e?.message || e)); }
            }}
          >
            Gerar 3D
          </button>
        </p>
      )}
      <Molecule3D conformer={conformer} />
      {identity?.ok && (
        <p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do composto"
            aria-label="Nome do composto"
          />{' '}
          <button
            type="button"
            onClick={() => setLibrary(saveCompound({
              name: name || identity.inchikey, smiles, inchikey: identity.inchikey,
            }))}
          >
            Salvar na biblioteca
          </button>
        </p>
      )}
      {library.length > 0 && (
        <section>
          <h2>Biblioteca local</h2>
          <ul>
            {library.map((compound) => (
              <li key={compound.inchikey}>
                <strong>{compound.name}</strong> <code>{compound.inchikey}</code>{' '}
                <button
                  type="button"
                  onClick={async () => {
                    await ketcher.current?.setMolecule(compound.smiles);
                    setSmiles(compound.smiles);
                    setIdentity(await validateSmiles(compound.smiles));
                  }}
                >
                  Abrir
                </button>{' '}
                <button
                  type="button"
                  onClick={() => setLibrary(removeCompound(compound.inchikey))}
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p hidden>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
