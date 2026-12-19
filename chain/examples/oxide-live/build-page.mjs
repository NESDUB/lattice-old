// Assemble one self-contained HTML file from the declared sources: the
// wasm-bindgen glue and binary, the WebGL renderer modules, this host, the
// shared presets and the current snapshot. Modules are inlined as data URLs
// in the import map (as Lattice's web compose adapter does), so the page
// opens from disk with no server. Output: generated/oxide-live.html
// (gitignored: it embeds the snapshot). Run bindings/build.mjs first.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chain = join(here, '..', '..');
const text = (p) => readFileSync(join(chain, p), 'utf8');
const dataUrl = (p) => `data:text/javascript;base64,${Buffer.from(text(p)).toString('base64')}`;

const modules = {
  'chain-wasm': 'bindings/pkg/lattice_chain_wasm.js',
  'chain/paper': 'renderers/webgl/paper.mjs',
  'chain/ink': 'renderers/webgl/ink.mjs',
  'chain/interpret': 'examples/oxide-live/interpret.mjs',
  'chain/zoom': 'examples/oxide-live/zoom.mjs',
  'chain/main': 'examples/oxide-live/main.mjs',
};
const importMap = { imports: Object.fromEntries(Object.entries(modules).map(([k, p]) => [k, dataUrl(p)])) };
const json = {
  layout: 'presets/spatial-layout-v1.json',
  canvas: 'presets/spatial-canvas-v1.json',
  primitives: 'components/figma/primitives.json',
  graphspec: 'components/graph/graph-spec.json',
  snapshot: 'examples/oxide-live/snapshot.json',
};
// JSON inside <script> must not be able to close the element.
const safe = (s) => s.replace(/</g, '\\u003c');
// Optional local inputs: the view overlay and the previous snapshot.
for (const [name, p] of [['presentation', 'examples/oxide-live/presentation.json'], ['previous', 'examples/oxide-live/snapshot.prev.json']]) {
  if (existsSync(join(chain, p))) json[name] = p;
}
const blocks = Object.entries(json)
  .map(([name, p]) => `<script type="application/json" id="data-${name}">${safe(JSON.stringify(JSON.parse(text(p))))}</script>`)
  .join('\n  ');
const wasm = readFileSync(join(chain, 'bindings/pkg/lattice_chain_wasm_bg.wasm')).toString('base64');

let html = text('examples/oxide-live/index.html');
const start = html.indexOf('<script type="importmap" id="chain-imports">');
const end = html.indexOf('</script>', start) + '</script>'.length;
if (start < 0) throw new Error('import map marker not found');
html = html.slice(0, start)
  + `<script type="importmap" id="chain-imports">${JSON.stringify(importMap)}</script>\n  ${blocks}\n  `
  + `<script type="text/plain" id="data-wasm">${wasm}</script>`
  + html.slice(end);

const outDir = join(here, 'generated');
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'oxide-live.html');
writeFileSync(out, html);
console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB)`);
