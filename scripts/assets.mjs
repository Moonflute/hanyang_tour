import { coverage } from '../src/world/coverage.js';
import { paintings } from '../src/world/actors.js';

export const codeAssets = [
  ['art/mountains.webp', 'image/webp'],
  ['art/hanji.webp', 'image/webp'],
  ...paintings.map(path=>[path.slice(2),'image/webp']),
  ...['morning','moon','crickets','sea','market','paper','coin','tram','harbor','drum','magpie','mallet','tea','reed','woodbell','inn','royal','fort','cannon']
    .map(name=>[`sound/${name}.mp3`,'audio/mpeg'])
];
export const licenses = [
  'three-LICENSE.txt',
  ...['eastseadokdo', 'gowunbatang', 'mashanzheng','notoserifkr'].map(n=>'fonts/'+n+'-OFL.txt')
];

export function* tiles(max=Infinity){
  for(const [source,levels] of Object.entries(coverage)){
    for(const [level,lines] of levels.entries()){
      if(level>max)break;
      for(const [row,bits] of lines.entries()){
        for(let col=0;col<24;col++)if(bits&(1<<col))
          yield `${source}/${level}/${col}_${row}.webp`;
      }
    }
  }
}
