"""Rebuild the OFL fonts. Run with Python and fonttools[woff] in the project root."""
import argparse
import re
import subprocess
import tempfile
from pathlib import Path

def subset(font, name, text, *options):
    with tempfile.TemporaryDirectory() as scratch:
        chars = Path(scratch) / 'characters.txt'
        chars.write_text(''.join(sorted(set(text))), encoding='utf8')
        file = Path('public/fonts') / (name + '.woff2')
        subprocess.run(['pyftsubset', str(font), '--text-file=' + str(chars),
                        '--flavor=woff2', '--output-file=' + str(file), *options], check=True)
        print(name, file.stat().st_size, 'bytes')

def build():
    parser = argparse.ArgumentParser()
    for family in ['batang', 'dokdo', 'zheng', 'noto']:
        parser.add_argument('--' + family, required=True, type=Path)
    parser.add_argument('--face', type=int, help='KR face index when the Noto source is a TTC')
    options = parser.parse_args()
    paths = [Path('index.html'), *Path('src').rglob('*.js'), *Path('src').rglob('*.css')]
    sources = {p: p.read_text(encoding='utf8') for p in paths}
    text = ''.join(sources.values())
    # The decorative seal and the carved plaques need only the everyday text.
    # The remainder of the historical name index is fetched when it is read.
    main = ''.join(v for p,v in sources.items() if p.name not in ('map-index.js','finder.js'))
    hanja = set(re.findall('[一-龥]',main))
    cartography = set(re.findall('[一-龥]',text))-hanja
    names = subprocess.check_output(['node','--input-type=module','-e',
        "import {provinces,stops} from './src/world/gazetteer.js';"
        "import {shopSign} from './src/world/shops.js';"
        "console.log([...provinces,...stops].map(x=>x.name).join('')+stops.map(x=>shopSign(x.id)).join(''))"]).decode()
    titles = '나의화첩골목마실시공유람역사지리기록동해북서남팔도유람길대동여지도고을수선전도해좌팔도유람한양팔도여도여정봇짐그림밤벗호롱불기록산책여행견문록'
    common = '--unicodes=U+0020-007E,U+00B7'
    subset(options.batang, 'batang', text, common)
    subset(options.dokdo, 'dokdo', titles + names + ''.join(v for p,v in sources.items() if p.parent.name in ('life','history')) + sources[Path('src/leisure/album.js')] + sources[Path('src/verses.js')] + sources[Path('src/time/calendar.js')] + sources[Path('src/time/book.js')] + sources[Path('src/time/years.js')] + sources[Path('src/time/borders.js')] + sources[Path('src/time/register.js')], common)
    subset(options.zheng, 'ink', main, common)
    face = ['--font-number='+str(options.face)] if options.face is not None else []
    subset(options.noto, 'hanja', hanja, *face)
    subset(options.noto, 'gazetteer', cartography, *face)

if __name__ == '__main__':
    build()
