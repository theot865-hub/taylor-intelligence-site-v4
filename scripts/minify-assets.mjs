// Writes the minified copies of the site's shared CSS and JavaScript.
//
// The readable files (for example site-base.css) are the ones to edit. Pages
// load the minified copies (site-base.min.css), so after editing a source file
// run:
//
//   node scripts/minify-assets.mjs
//
// and commit both files. tests/minified-assets.test.mjs fails if a minified
// copy is missing, stale or not the one the pages load.
//
// The site has no build step, so this script runs esbuild through npx.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MANIFEST = join(ROOT, 'scripts', 'minified-assets.json');
export const SOURCES = [
  'site-base.css',
  'service-pages.css',
  'scroll-reveal.css',
  'home-colour.css',
  'mobile.css',
  'agency-theme.css',
  'automotive.css',
  'terrain.js',
  'lead-form.js',
  'green.js',
  'scroll-reveal.js',
];
const ESBUILD = 'esbuild@0.28.2';

export const minifiedName = source => source.replace(/\.(css|js)$/, '.min.$1');
export const sha256 = text => createHash('sha256').update(text).digest('hex');

function minify(source) {
  // No bundling and no format change: scripts stay classic and keep their
  // top-level names, so pages behave exactly as with the readable files.
  return execFileSync('npx', ['--yes', ESBUILD, join(ROOT, source), '--minify', '--legal-comments=none', '--log-level=warning'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = {};
  for (const source of SOURCES) {
    const text = readFileSync(join(ROOT, source), 'utf8');
    const output = minify(source);
    writeFileSync(join(ROOT, minifiedName(source)), output);
    manifest[source] = { minified: minifiedName(source), sourceSha256: sha256(text) };
    console.log(`${source} ${text.length} -> ${minifiedName(source)} ${output.length} bytes`);
  }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
}
