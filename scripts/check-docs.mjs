import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../docs/api/html');
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Build the documentation first with npm run docs.');
const failures = [];
let checked = 0;
function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) { visit(file); continue; }
    if (extname(file) !== '.html') continue;
    checked++;
    for (const [, link] of readFileSync(file, 'utf8').matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(link)) continue;
      const pathname = decodeURIComponent(link.split(/[?#]/)[0]);
      if (!pathname) continue;
      const target = resolve(dirname(file), pathname);
      const withinSite = !relative(root, target).startsWith(`..${sep}`) && target !== resolve(root, '..');
      if (!withinSite || !existsSync(target)) failures.push(`${relative(root, file)} -> ${link}`);
    }
  }
}
visit(root);
if (failures.length) throw new Error(`Broken local documentation links:\n${[...new Set(failures)].join('\n')}`);
console.log(`Checked local page and asset links in ${checked} HTML files.`);
