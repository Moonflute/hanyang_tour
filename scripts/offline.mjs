import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { codeAssets, licenses, tiles } from './assets.mjs';

// The textures are embedded in JS below. Do not preload a second copy
// from the network when opening the single-file edition.
let html = read('dist/index.html', 'utf8').replace(/<link rel="preload"[^>]*>/g,'');
const embed = (file, type) => 'data:' + type + ';base64,' + read('dist/' + file).toString('base64');
const jsTag = html.match(/<script[^>]+src="\.\/([^"]+\.js)"[^>]*><\/script>/);
const cssTag = html.match(/<link[^>]+href="\.\/([^"]+\.css)"[^>]*>/);
let js = read('dist/' + jsTag[1], 'utf8');
let css = read('dist/' + cssTag[1], 'utf8');
if (/from\s*["']\.\//.test(js)) throw new Error('Use npm run offline to build one JavaScript bundle.');
for (const [file, mime] of codeAssets) {
  if (!js.includes('./' + file)) throw new Error('Asset missing ' + file);
  js = js.replaceAll('./' + file, () => embed(file, mime));
}
css = css.replaceAll(/\.\.\/((?:fonts|art)\/[^)'" ]+?\.(woff2|webp))/g, (_, file, type) =>
  embed(file, type === 'woff2' ? 'font/woff2' : 'image/webp')
);
const limit = process.argv.includes('--full') ? 6 : 4;
const sheets = {};
for (const tile of tiles(limit)) sheets[tile] = embed('plates/' + tile, 'image/webp');
const index = `window.inkTiles=${JSON.stringify(sheets)};window.inkLimit=${limit};`;
const notes = licenses.map((file) => read('dist/' + file, 'utf8')).join('\n');
const source = read('PLAN.md', 'utf8').split('## 피드백 반영 1')[1].split('##')[0];
html = html
  .replace(cssTag[0], () => '<style>' + css + '</style>')
  .replace(jsTag[0], '')
  .replace(
    '</body>',
    () =>
      '<script type="module">' +
      index +
      js.replaceAll('</script', '<\\/script') +
      '</script>\n<!--\n' +
      notes +
      '\n' +
      source +
      '\n-->\n</body>'
  );
write('Hanyang.html', html);
console.log(
  `Hanyang.html ${Math.round(Buffer.byteLength(html) / 1048576)} MiB, ${Object.keys(sheets).length} map tiles.`
);
