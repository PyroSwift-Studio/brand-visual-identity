#!/usr/bin/env node
/**
 * Assemble the GitHub Pages site into _site/.
 *
 * docs/index.html references ../assets, ../tokens, ../experiments and
 * ../DESIGN.md, which only resolve when the repository root is served.
 * Pages branch deploys from /docs cannot reach those paths, so the site
 * is assembled here instead: docs/ becomes the site root and the
 * referenced trees are copied alongside it, with ../ prefixes rewritten.
 * Zero external npm dependencies.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, '_site');
const DOMAIN = 'brand.pyroswift.com';

rmSync(SITE, { recursive: true, force: true });
mkdirSync(SITE, { recursive: true });

// Brand Book (docs/) is the site root.
cpSync(join(ROOT, 'docs'), SITE, { recursive: true });

// Trees the Brand Book references via ../ paths.
for (const dir of ['assets', 'tokens', 'experiments']) {
  cpSync(join(ROOT, dir), join(SITE, dir), { recursive: true });
}
cpSync(join(ROOT, 'DESIGN.md'), join(SITE, 'DESIGN.md'));
cpSync(join(ROOT, 'LICENSE'), join(SITE, 'LICENSE'));

// Rewrite ../ references now that everything sits at the site root.
const indexPath = join(SITE, 'index.html');
const html = readFileSync(indexPath, 'utf8').replaceAll('../', '');
writeFileSync(indexPath, html);

// Custom domain must ship inside the artifact for Actions deploys.
writeFileSync(join(SITE, 'CNAME'), `${DOMAIN}\n`);

console.log(`Site assembled at ${SITE} for https://${DOMAIN}/`);
