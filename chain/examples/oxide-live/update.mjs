// One command to bring the live view up to date:
//   1. rebuild the Rust → WebAssembly package (bindings/pkg)
//   2. re-read the project's Lattice files into snapshot.json (read-only)
//   3. reassemble the single-file page (generated/oxide-live.html)
// Usage: bun examples/oxide-live/update.mjs <project>/lattice [--open]
// The project path may also come from LATTICE_PROJECT. Run from chain/.
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chain = join(here, '..', '..');
const args = process.argv.slice(2);
const project = args.find((a) => !a.startsWith('--')) ?? process.env.LATTICE_PROJECT;
if (!project) {
  console.error('usage: update.mjs <project>/lattice [--open]   (or set LATTICE_PROJECT)');
  process.exit(2);
}
const run = (cmd, argv) => execFileSync(cmd, argv, { cwd: chain, stdio: 'inherit' });
const bun = process.execPath;
run(bun, ['bindings/build.mjs']);
run(bun, ['examples/oxide-live/snapshot.mjs', project]);
run(bun, ['examples/oxide-live/build-page.mjs']);
const page = join(here, 'generated', 'oxide-live.html');
if (args.includes('--open') && process.platform === 'darwin') run('open', [page]);
console.log(`\nLive view updated. Served page: reload the tab (or press R). File: ${page}`);
