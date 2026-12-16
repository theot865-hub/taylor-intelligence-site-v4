import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, MANIFEST, SOURCES, minifiedName, sha256 } from '../scripts/minify-assets.mjs';

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const SKIP = new Set(['.git', 'node_modules', '.wrangler', 'docs', 'tests', 'scripts', 'worker', 'migrations', 'map']);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap(name => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

test('every minified copy exists and matches its current readable source', () => {
  for (const source of SOURCES) {
    const entry = manifest[source];
    assert.ok(entry, `${source} is missing from scripts/minified-assets.json; run node scripts/minify-assets.mjs`);
    assert.ok(existsSync(join(ROOT, minifiedName(source))), `${minifiedName(source)} is missing; run node scripts/minify-assets.mjs`);
    assert.equal(entry.sourceSha256, sha256(readFileSync(join(ROOT, source), 'utf8')),
      `${source} changed after it was minified; run node scripts/minify-assets.mjs and commit the result`);
    const minified = readFileSync(join(ROOT, minifiedName(source)), 'utf8');
    assert.ok(minified.length < readFileSync(join(ROOT, source), 'utf8').length, `${minifiedName(source)} is not smaller than its source`);
  }
});

test('pages load the minified copies, not the readable sources', () => {
  for (const page of htmlFiles(ROOT)) {
    const html = readFileSync(page, 'utf8');
    for (const source of SOURCES) {
      assert.doesNotMatch(html, new RegExp(`["']/${source.replace('.', '\\.')}(["'?])`),
        `${relative(ROOT, page)} still loads /${source}; point it at /${minifiedName(source)}`);
    }
  }
});
