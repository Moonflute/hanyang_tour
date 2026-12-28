import { register, margin, decorate } from '../life/ornaments.js';
import { cliffHeight, washCliffs, washFace } from './crags.js';
import * as THREE from 'three';
import { lowerMargin, dipBrush, dab } from './brushwood.js';
import { shopSign } from './shops.js';
import { stops } from './gazetteer.js';

// Traditional horizontal plaques are read from the right. Wayfinding for
// the traveller is in Korean, left to right, and is on its own wooden board.
const traditional=['光化門','興禮門','弘禮門','勤政門','勤政殿','慶會樓','香遠亭','景福宮','思政殿','長安門','華虹門',
  '訪花隨柳亭','大同門','練光亭','浮碧樓','百祥樓','廣寒樓','鏡浦臺','竹西樓','洗兵館','藏經板殿',
  '海印寺','月精寺','普賢寺','江華府','咸興本宮','月華亭','拱北樓','芙蓉堂','鎭南樓','淸風樓','迎恩門',
  '泰和殿','七星門','淸安寺','洛山寺','迎春樓','客舍','江陵府','開城府','濟州牧','大靜縣','平壤府','義州府',
  '鎭海樓','南大門','豐南門','觀德亭','龍頭寺','泰安門','武陵溪','堯川','湖西第一樓','龍淵','正一品','從一品','正二品','從二品','正三品','從三品','正四品','正五品','正六品','正七品','正八品','正九品','佛國寺','大雄殿','屛山書院','晩對樓','立敎堂','光風閣','東萊府','北門','藥山東臺','修多羅藏','法寶殿','萬歲樓','敦化門','新豐樓'];
const legend=['인천역','창고','팔도길','장터','마을','마을로','나루','육지로','섬으로','고을길','한양 가는 길','광화문','경복궁','경회루','향원정','근정전','나룻배','금천','왕의 길','바닷길','산길','주막','대숲길','해안길','고인돌','폭포길','석문길','소쇄원','북문길','방앗간','진달래길','천지길','갈림길','강나루','길손의 쉼터','북녘길','봇짐장수','사자마당'];
const signs=stops.map(s=>shopSign(s.id));
const names=[...traditional,...legend,...stops.map(s=>s.name),...signs];
// Five narrower columns keep all signs on the existing 1280px sheet.
const wide=5,high=Math.ceil(names.length/wide);
const slot=256,depth=86,cliffs=high*depth,ornaments=cliffs+cliffHeight,extent=ornaments+margin+lowerMargin;
register(ornaments,extent);
export const cragInk=(b,choice,below,above,flip)=>washFace(b,cliffs,extent,choice,below,above,flip);
export const leaves=dab.bind(null,extent);

export async function paintedLetters(scale=1, limit=4096){
  scale=Math.min(scale,limit/extent);
  const c=document.createElement('canvas');
  c.width=Math.round(wide*slot*scale); c.height=Math.round(extent*scale);
  const brush=c.getContext('2d');
  if(!brush)throw new Error('Canvas 2D unavailable');
  brush.scale(c.width/(wide*slot),c.height/extent);
  let seed=2613;
  dipBrush(brush,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296,wide*slot,extent);
  if(document.fonts?.load){
    const ready=Promise.allSettled([document.fonts.load('78px Hanja','光化門'),document.fonts.load('78px Batang','팔도길'),document.fonts.load('78px Dokdo','귤밭')]);
    // Keep painting with the system typeface if a font stalls.
    await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,2400))]);
  }
  brush.textAlign='center';brush.textBaseline='middle';
  for(const [j,name] of names.entries()){
    const historic=j<traditional.length;
    const shop=j>=names.length-signs.length;
    const color=shop?'#edd4a2':historic?'#1e2223':'#503526';
    const x=(j%wide)*slot,y=Math.floor(j/wide)*depth;
    brush.fillStyle=color;
    brush.fillRect(x,y,slot,depth);
    brush.strokeStyle=shop?'#784d33':historic?'#b78b4f':'#d0ab76';
    brush.lineWidth=2.3;
    brush.strokeRect(x+5,y+5,slot-10,depth-10);
    if(shop) {
      brush.fillStyle='#b64223';
      brush.fillRect(x+13,y+depth-31,17,18);
      brush.fillStyle='#ffe5b8';
      brush.font='14px Hanja,serif';
      brush.fillText('商',x+21,y+depth-22);
    }
    brush.fillStyle=shop?'#231c16':historic?'#ffe29b':'#fff1bf';
    const a=[...name];
    if(historic)a.reverse();
    const size=Math.min(68,Math.floor((shop?196:227)/a.length));
    const step=Math.min(78,(shop?202:230)/a.length);
    brush.font=historic?size+'px Hanja, serif':shop?Math.floor(size*1.26)+'px Dokdo, Batang, serif':'bold '+size+'px Batang, serif';
    for(let k=0;k<a.length;k++){
      brush.save();
      brush.translate(x+slot/2+(shop?8:0)+(k-(a.length-1)/2)*step,y+depth*.507);
      brush.rotate(historic?.021*Math.sin(k*9.3+j):0);
      brush.fillText(a[k],0,0);
      brush.restore();
    }
  }
  washCliffs(brush,wide*slot,cliffs);
  decorate(brush,ornaments);
  const atlas=new THREE.CanvasTexture(c);
  atlas.flipY=false;
  atlas.anisotropy=2;
  return atlas;
}

// Use a disjoint interval of texture coordinates. Lettered geometry is
// batched into the same buffers as the gate and shares its lighting.
export function inscription(b,name,x,y,z,w,h,reverse=false){
  const i=names.indexOf(name);
  if(i===-1)throw Error('Missing lettering '+name);
  const left=i%wide,top=Math.floor(i/wide);
  const u=2+(left+.008)/wide, v=(top+.021)*depth/extent;
  const r=2+(left+.992)/wide, g=(top+.979)*depth/extent;
  const width=reverse?-w:w;
  b.panel(x,y,z,width,h,'fffdf9','white');
  b.panelCoords(u,v,r,g);
}

export function plaque(b,name,x,y,z,w=2.5,h=.78,reverse=false){
  const d=reverse?-1:1;
  b.box(x,y,z,w+.114,h+.118,.15,'563522','timber');
  b.box(x,y,z+.071*d,w+.054,h+.074,.033,'b2925b');
  inscription(b,name,x,y,z+.092*d,w,h,reverse);
}
