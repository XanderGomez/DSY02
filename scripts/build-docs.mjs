import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'docs/api');
const doxygen = process.env.DOXYGEN_BIN || 'doxygen';
const version = spawnSync(doxygen, ['--version'], { encoding: 'utf8' });
if (version.error || version.status !== 0) {
  throw new Error('Install Doxygen and add it to PATH, or set DOXYGEN_BIN to its executable path.');
}
const dot = spawnSync('dot', ['-V'], { encoding: 'utf8' });
const diagrams = !dot.error && dot.status === 0;
if (!diagrams) console.warn('Graphviz is unavailable; building documentation without diagrams. Install Graphviz and add dot to PATH to include them.');

// Only clear our fixed generated directory, never a user-supplied path or link.
if (existsSync(output) && lstatSync(output).isSymbolicLink()) throw new Error('Refusing to replace a linked docs/api directory.');
if (lstatSync(resolve(root, 'docs')).isSymbolicLink()) throw new Error('Refusing to build through a linked docs directory.');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
const result = spawnSync(doxygen, ['-'], {
  cwd: root,
  input: `@INCLUDE = Doxyfile\nHAVE_DOT = ${diagrams ? 'YES' : 'NO'}\n`,
  encoding: 'utf8',
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (result.error || result.status !== 0) throw new Error('Doxygen failed; check its output and docs/api/doxygen-warnings.log.');
if (!existsSync(resolve(output, 'html/index.html'))) throw new Error('Doxygen did not create the site entry page.');
writeFileSync(resolve(output, 'html/.nojekyll'), '');
console.log(`Documentation built with Doxygen ${version.stdout.trim()}: docs/api/html/index.html`);
console.log('Parser warnings, if any: docs/api/doxygen-warnings.log');
