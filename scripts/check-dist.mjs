import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { codeAssets, licenses, tiles } from './assets.mjs';

const root = new URL('../dist/', import.meta.url);
const page = new URL('index.html', root);
function asset(ref, base = page) {
  const url = new URL(ref, base);
  assert.ok(url.href.startsWith(root.href), 'Outside project directory ' + ref);
  assert.ok(statSync(url).size > 0, ref);
  return url;
}
const html = readFileSync(page, 'utf8');
for (const [, path] of html.matchAll(/<link rel="preload"[^>]*href="([^"]+)"/g)) asset(path);
const js = asset(html.match(/<script[^>]+src="([^"]+)"/)[1]);
const css = asset(html.match(/<link[^>]+href="([^"]+\.css)"/)[1]);
const styles = readFileSync(css, 'utf8');
const files = [...styles.matchAll(/url\(["']?([^"')]+?\.(?:woff2|webp))/g)].map((x) => x[1]);
assert.equal(files.filter((path) => path.endsWith('.woff2')).length, 5);
for (const path of files) asset(path, css);
for (const file of licenses) asset(file);
// Visit all static and dynamic imports and both module workers. A shared
// chunk must be checked just once even when there is a circular import.
const scripts = new Map();
function visit(url) {
  if (scripts.has(url.href)) return;
  const source = readFileSync(url, 'utf8');
  scripts.set(url.href, source);
  for (const [, path] of source.matchAll(/(?:from|import\s*\(?|new URL\()\s*["']((?:\.\/)?[\w.-]+\.js)["']/g)) {
    visit(asset(path, url));
  }
}
visit(js);
for (const file of readdirSync(new URL('assets/', root))) {
  if (file.endsWith('.js')) assert.ok(scripts.has(new URL('assets/' + file, root).href), 'Unverified module ' + file);
}
const code = [...scripts.values()].join('\n');
const workers = [...scripts.keys()].filter(path => path.includes('.worker-'));
assert.equal(workers.length, 2, 'Missing scenery or Canvas worker entry');
const survey = workers.find(path => path.includes('scenery.worker-'));
assert.ok(survey && scripts.get(survey).length < 4096, 'Scenery should share the town modules');
const initial = new Set([js.href]);
for (const [, path] of html.matchAll(/<link rel="modulepreload"[^>]*href="([^"]+)"/g))
  initial.add(asset(path).href);
let start = 0;
for (const path of initial) {
  assert.ok(scripts.has(path), 'Unused preload ' + path);
  assert.ok(!/\/(?:webgl|book|stage|finder|cartography|trail-art|street-dial)-/.test(path), 'Unexpected preload ' + path);
  start += gzipSync(scripts.get(path)).length;
}
assert.ok(start < 475000, 'Check the initial JavaScript payload');
console.log(`Checked ${scripts.size} modules, ${start} bytes of initial JavaScript (gzip).`);
for (const [path] of codeAssets) {
  assert.ok(code.includes('./' + path), path);
  asset(path);
}
const ground = ['art/hanji.webp', 'art/mountains.webp'].reduce((sum, path) => sum + statSync(asset(path)).size, 0);
assert.ok(ground<1800000,'Check the compression of the landscape images');
let count = 0,
  total = 0;
for (const tile of tiles()) {
  const path = 'plates/' + tile;
  const bytes = statSync(asset(path)).size;
  assert.equal(bytes, statSync('public/' + path).size);
  count++;
  total += bytes;
}
assert.ok(count > 1000);
console.log(
  `Pages assets verified. ${count} map tiles, ${total} bytes. ${codeAssets.length} image and audio references in the client.`
);
