import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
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
for(const [,path] of html.matchAll(/<link rel="(?:preload|modulepreload)"[^>]*href="([^"]+)"/g))asset(path);
const js = asset(html.match(/<script[^>]+src="([^"]+)"/)[1]);
const css = asset(html.match(/<link[^>]+href="([^"]+\.css)"/)[1]);
const styles = readFileSync(css, 'utf8');
const files = [...styles.matchAll(/url\(["']?([^"')]+?\.(?:woff2|webp))/g)].map((x) => x[1]);
assert.equal(files.filter((path) => path.endsWith('.woff2')).length, 5);
for (const path of files) asset(path, css);
for (const file of licenses) asset(file);
const code = readFileSync(js, 'utf8');
for (const [, path] of code.matchAll(/(?:from|import)\s*["']([^"']+\.js)["']/g)) asset(path, js);
for (const [path] of codeAssets) {
  assert.ok(code.includes('./' + path), path);
  asset(path);
}
const ground=['art/hanji.webp','art/mountains.webp'].reduce((sum,path)=>sum+statSync(asset(path)).size,0);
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
