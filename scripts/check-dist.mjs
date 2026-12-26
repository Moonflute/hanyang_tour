import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../dist/', import.meta.url);
const page = new URL('index.html', root);
function asset(ref, base = page) {
  const url = new URL(ref, base);
  assert.ok(url.href.startsWith(root.href), 'Outside site directory: ' + ref);
  assert.ok(statSync(url).size > 0, ref);
  return url;
}
const html = readFileSync(page, 'utf8');
const js = asset(html.match(/<script[^>]+src="([^"]+)"/)[1]);
const css = asset(html.match(/<link[^>]+href="([^"]+\.css)"/)[1]);
const fonts = [...readFileSync(css, 'utf8').matchAll(/url\(["']?([^"')]+\.ttf)/g)];
assert.equal(fonts.length, 3);
for (const [, path] of fonts) asset(path, css);
const source = readFileSync(js, 'utf8');
for (const path of ['./art/hanji.webp', './art/mountains.png']) {
  assert.ok(source.includes(path), path);
  asset(path);
}
console.log('Pages asset paths resolve below the project root.');
