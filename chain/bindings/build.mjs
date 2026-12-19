// Build the wasm-bindgen package into bindings/pkg/ (generated, not source).
// Requires: rustup target wasm32-unknown-unknown, wasm-bindgen-cli 0.2.130.
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const chain = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args) => execFileSync(cmd, args, { cwd: chain, stdio: 'inherit' });
run('cargo', ['build', '--locked', '-p', 'lattice-chain-wasm', '--release', '--target', 'wasm32-unknown-unknown']);
run('wasm-bindgen', ['--target', 'web', '--remove-name-section', '--remove-producers-section', '--out-dir', 'bindings/pkg',
  'target/wasm32-unknown-unknown/release/lattice_chain_wasm.wasm']);
console.log('bindings/pkg ready');
