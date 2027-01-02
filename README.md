# Atomica

A static, responsive chemistry explorer. It combines a searchable periodic table with interactive element models, a molecular geometry studio, classroom tools and a phone app preview. Atomica is a sample identity. The illustrations and explanatory copy were created for this reconstruction.

## Build and preview

Use Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or later, with npm. From this directory run

```sh
npm install
npm run build
```

Serve **dist** as the document root with any static web server that supports directory indexes. For example, run

```sh
npx serve dist
```

Visit the local address printed by the server. Use HTTP or HTTPS because the site relies on root-relative links and JavaScript modules. Opening an HTML file from disk will lose assets and navigation. No application server, API credentials or environment variables are needed.

## What to try

- Pick a language on the first visit. Search by atomic number, symbol or English or Portuguese name. Open an element, rotate its model, change the charge or isotope where available, and compare the electron counts.
- Choose **Electron density** above the atom to see the cloud. Try [hydrogen](/?element=H&lang=en&view=density), switch between the whole density, individual orbitals and color-coded shells, or isolate a shell. Drag or use the arrow keys on the canvas to rotate. Use the scroll wheel or zoom buttons to change the scale. The light trails and animation can be switched off separately. **Structure** or Escape returns to the previous viewer. The close button returns to the table.
- Visit the element directory at `/elements/`. It has 118 detail links. Wide screens open the selected atom in the interactive table. Append `?page=1` to a detail link for its standalone fact sheet. Try `/?element=Fe&charge=3&lang=pt-BR` to open the iron ion directly.
- Build a molecule at `/shape/` with the bond controls or keys 1, 2, 3 and L. Drag the background to rotate, drag a surrounding atom to change the angles, and double-click an atom to remove it. A copied link preserves the model composition. Snapshots preserve the current view.
- The tools include a flame viewer at `/flame/`, classroom exercises, a molar mass calculator, a balancer, a solubility chart, an orbital viewer and a basic liquid simulation. The preview at `/app` and the sample notice at `/privacy` use the recorded page languages.

## New routes (migration)

The incremental migration in `docs/migracao.md` adds React routes beside the
legacy app: `/tabela/` (periodic table + element panel with atlas rows),
`/compostos/` (Ketcher editor, RDKit.js validation in a worker, 3D conformer
with MMFF94, local library), `/ferramentas/` (molar mass, balancer, VSEPR)
and `/laboratorio/` (titration bench with local notebook). The site is an
installable PWA; atlas and table work offline after the first visit. An
optional FastAPI backend lives in `services/chem-api/` and is never required.

## Verification

Build before testing. Run `npm test` for element data, links, formulas, reactions, units and geometry. Set `CHROME_BIN` to an installed Chromium or Chrome executable if it is not at `/usr/bin/chromium-browser`. Run `npm run test:browser` for the desktop and phone interactions and overflow checks. The optional command `node tests/preview.mjs` takes full-page screenshots at 1440, 768 and 390 pixels.

The browser tests fulfill requests directly from the local build and block external requests. They do not start a server. Temporary screenshots go into `.preview`.

## Scope and implementation

Vite builds six entry pages. The build also generates 118 bilingual fact sheets, clean URL aliases and eight original phone illustrations. Only referenced resources and explicitly generated outputs go into the build. Older unreferenced assets and page drafts are excluded.

Three.js supplies the 3D math. Canvas draws the projections, including depth-sorted atoms, bonds, orbital clouds and angle indicators. The original standalone orbital atlas uses angular sampling with an illustrative radial envelope. Electron paths, bond angles in presets, polarity, liquids and flame colors are educational approximations. Lighting, animations, lessons and screens beyond the recorded views may differ from the reference.

## Electron density

The additional viewer expands each atom's ground-state configuration and adjusts the subshell counts for supported ions. It uses [hydrogenic radial wavefunctions](https://chemistry.csueastbay.edu/~pfleming/chem/352/chap06/wavefunctions.htm) with approximate effective charges from [Slater's shielding rules](https://journals.aps.org/pr/abstract/10.1103/PhysRev.36.57). Each radial distribution is normalized numerically with the spherical volume factor. Sampling weights each subshell by its electron count. The total and shell views average over orientations. Selecting an individual orbital additionally weights directions by the square of the corresponding real angular function.

Cloud samples are calculated in the browser on a change of element, charge, view or filter. Each animation frame reprojects the same samples. The optional streaks are graphic accents. They carry no trajectory information. The displayed radius in picometres is the largest modal radius among the selected subshells. Framing adapts to each selection, so the apparent diameter alone cannot be used to compare atomic radii. This is an independent-electron approximation, with no time-dependent many-electron calculation. Hydrogen without its electron has an empty view.

The language picker and main menu cover 40 choices. Most detailed content is English or Brazilian Portuguese, with English fallbacks. The preview is a web page. External store and community links leave the site. The contact address is a placeholder. Preferences, exercise progress and suggestion or partnership drafts stay in browser storage. A draft is never submitted. Clearing site data removes it. No tracking or remote form service is included.

## Data

- Atomic weights use the [CIAAW abridged table](https://www.ciaaw.org/abridged-atomic-weights.htm). Bracketed values indicate [representative isotope mass numbers](https://www.ciaaw.org/radioactive-elements.htm). Calculations using these values are approximate.
- Neutral configurations through uranium follow the [NIST ground-state table](https://math.nist.gov/DFTdata/atomdata/configuration.html). Heavier entries are marked as estimates.
- Measurements, phase, oxidation states and discovery data draw on the [NIH PubChem periodic table](https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON). Some properties are unavailable, especially for heavy elements. Extra examples reflect the supplied records and public [hydrogen](https://zperiod.app/elements/hydrogen/) and [iron](https://zperiod.app/elements/iron/) sheets. Available ion and isotope choices are illustrative subsets.

All data used by the UI is local. The build does not fetch these references.
# atomica

## AppImage (Linux) — app nativo

AppImage **nativo** (Tauri 2: Rust + WebKitGTK do sistema), não um servidor local: o `dist/` compilado é embutido no binário e abre numa janela própria do Atomica, sem navegador e sem precisar de Node em tempo de execução.

Pré-requisitos de build: Node.js 20.19+, Rust (`cargo tauri`) e as bibliotecas de desenvolvimento do WebKitGTK 4.1 / GTK3 (no Fedora: `sudo dnf install webkit2gtk4.1-devel gtk3-devel librsvg2-devel libsoup3-devel openssl-devel`; no Debian/Ubuntu, ver o cabeçalho do `Taskfile.yml`). Instale o `go-task` para usar os atalhos — ou rode os comandos manualmente.

```sh
task appimage   # gera dist-appimage/Atomica-<versão>-<arch>.AppImage para a arquitetura da máquina
./dist-appimage/Atomica-*.AppImage
# sem go-task:
cargo tauri build --bundles appimage
```

Outras tarefas: `task build`, `task app` (dev), `task serve`, `task test`, `task clean`, `task --list`.
