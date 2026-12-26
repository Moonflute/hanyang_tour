import { readFileSync as read, writeFileSync as write } from 'node:fs';

let html = read('dist/index.html', 'utf8');
const embed = (file, type) => 'data:' + type + ';base64,' + read('dist/' + file).toString('base64');
const jsTag = html.match(/<script[^>]+src="\.\/([^"]+\.js)"[^>]*><\/script>/);
const cssTag = html.match(/<link[^>]+href="\.\/([^"]+\.css)"[^>]*>/);
let js = read('dist/' + jsTag[1], 'utf8');
let css = read('dist/' + cssTag[1], 'utf8');
for (const [file, mime] of [
  ['art/mountains.png', 'image/png'],
  ['art/hanji.webp', 'image/webp']
]) {
  if (!js.includes('./' + file)) throw new Error('Asset missing ' + file);
  js = js.replaceAll('./' + file, () => embed(file, mime));
}
css = css.replaceAll(/\.\.\/(fonts\/.+?\.ttf)/g, (_, file) => embed(file, 'font/ttf'));
const licenses = [
  'public/three-LICENSE.txt',
  ...['eastseadokdo', 'gowunbatang', 'mashanzheng'].map((n) => 'public/fonts/' + n + '-OFL.txt')
]
  .map((file) => read(file, 'utf8'))
  .join('\n');
html = html
  .replace(cssTag[0], () => '<style>' + css + '</style>')
  .replace(jsTag[0], '')
  .replace(
    '</body>',
    () =>
      '<script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script>\n<!--\n' +
      licenses +
      '\n-->\n</body>'
  );
write('Hanyang.html', html);
