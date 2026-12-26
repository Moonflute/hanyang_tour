import { favourites } from './hosts.js';
import { shopkeeper,shopNotes } from './shops.js';
import { carrier } from './bundles.js';
import { dailyLife } from './daily.js';
import { trailNotes, fellow } from './trails.js';
import { livelihood } from './livelihoods.js';
import { coastNotes } from './coast.js';
import { galleryNotes } from './galleries.js';
import { monumentNotes } from './monuments.js';
import { districtNotes, welcome } from './district.js';
import { lanternKeeper } from './lamplighter.js';
import { roadside } from './roadside.js';
import { palace, palaceNotes } from './palace.js';
import { workshop, clearAt, lookout } from './workshop.js';
import { drawActor, occupations, beginDay } from './actors.js';
import { guardian, rest, oilLamp } from './structures.js';
import { createTown } from '../town.js';
import { settlement } from './settlement.js';
import { capital } from './gazetteer.js';
import { PI, TAU, sin, cos } from '../geometry.js';

export const explanations = {
  ...shopNotes,
  ...trailNotes,
  ...palaceNotes,
  ...districtNotes,
  ...monumentNotes,
  ...coastNotes,
  ...galleryNotes,
  gate:['숭례문','한양도성의 남쪽 큰 문이다. 무지개 모양으로 낸 통로 위에 두 층의 나무 문루가 올라선다. 조선 사람들은 해가 지면 문을 닫고 새벽에 다시 여는 시간을 종소리로 알았다.'],
  stall:['시전과 장시','한양에는 나라에서 점포를 내어 상인이 영업하던 시전이 있었다. 지방의 장시는 정해진 날 여러 마을 사람이 모이는 장이었다. 먼 고을의 소식도 물건과 함께 오갔다.'],
  pavilion:['누각과 정자','바닥을 들어 올리고 기둥 사이를 탁 트는 까닭은 바람과 경치를 들이기 위해서다. 앉은 자리에서 기둥과 처마가 눈앞 풍경을 한 폭씩 나누어 준다.'],
  water:['물길과 나루','조선 시대에는 곡식과 소금처럼 무거운 짐을 배로 옮겼다. 배가 닿는 곳에는 주막과 장이 들어서고, 먼 고을의 말씨가 섞여 들렸다.'],
  guardian:['장승','마을 어귀나 길가에 세운 장승은 경계를 알리거나 길을 가리키고, 마을의 평안을 비는 구실을 했다. 한 쌍을 천하대장군과 지하여장군이라 부르기도 한다. 지역마다 이름과 얼굴이 다르다.'],
  oil:['호롱과 등잔','기름을 담은 작은 그릇에 심지를 꽂아 불을 밝혔다. 지역과 형편에 따라 들기름 등 여러 기름을 썼다. 밤에는 방 안의 등잔과 길을 밝히는 휴대용 등롱이 서로 다른 몫을 했다.'],
  money:['엽전과 상평통보','숙종 때부터 상평통보가 널리 주조되고 유통되었다. 가운데 네모난 구멍이 있어 끈으로 꿰어 다닐 수 있다. 이 유람에서 정한 물건값은 거래 체험을 위한 예시다.'],
  well:['우물가','마을의 공동 우물에는 물동이를 이고 온 이웃들이 모였다. 물을 길어 나르고 한바탕 안부를 나누고 나면 낮 동안의 소식이 이집 저집으로 퍼져 나갔다.'],
  brush:['한지와 먹','닥나무 껍질에서 얻은 긴 섬유를 물에 풀고 발로 떠 한지를 만든다. 벼루에 간 먹을 붓에 적시면 종이 위로 물과 먹이 스미면서 농담이 달라진다.']
};

const folklore={
  basalt:22,port:22,harbour:22,tide:22,bay:22,dunes:22,
  grove:17,monastery:17,hermit:17,peaks:17,forest:20,winter:20,wall:20,grain:20,
  lotus:19,garden:19,three:19,rapids:19,lagoon:19,bluff:19,
  stage:23,mask:23,loom:21,tea:21,azalea:21,paper:21
};

function nearby(town,x,z,r=.45) {
  const ok=(a,b)=>clearAt(town,a,b,r)&&Math.hypot(town.start.x-a,town.start.z-b)>.86
    && !town.actors.some(c=>Math.hypot(c.x-a,c.z-b)<1);
  if(ok(x,z))return [x,z];
  for(let i=1;i<=11;i++)for(let j=0;j<12;j++){
    const a=x+sin(TAU*j/12)*i*.32,b=z+cos(TAU*j/12)*i*.32;
    if(ok(a,b))return [a,b];
  }
  return [x,z];
}

// Choose a safe, unobstructed viewing point even when a tree or a market
// table is close to the requested place. All such positions are tested on foot.
export function approach(town,actor,preferred=0,distance=2.77) {
  const {x,z}=actor;
  for(const r of [distance,2.1,1.42,3.68,.97])for(let i=0;i<24;i++){
    const a=preferred+Math.ceil(i/2)*(i%2?-1:1)*PI/12;
    const dx=sin(a)*r,dz=cos(a)*r;
    if(!clearAt(town,x+dx,z+dz))continue;
    if(![.36,.57,.79].every(t=>clearAt(town,x+dx*t,z+dz*t,.14)))continue;
    return lookout(x+dx,z+dz,x,z,-.087);
  }
  return {...town.start};
}
function add(s,kind,x,z,art,name,more={}) {
  const {town}=s;
  if(art!=null&&!more.job&&!more.platform)[x,z]=nearby(town,x,z);
  const actor={kind,x,z,art,name:name??occupations[art],...more};
  if(kind==='guide')actor.name=favourites[town.stop.id][0];
  if(art!=null && art<16){
    // Stable across a scenery worker transfer and a direct visit.
    const n=town.stop.number;
    actor.features=kind==='guide'?n+1:41+town.actors.length+64*n;
    if(actor.scale==null&&!actor.job&&!actor.platform)
      actor.scale=.955+((actor.features*7)%11)*.009;
  }
  if(art!=null){
    s.frame();
    drawActor(s,actor);
  }
  town.actors.push(actor);
  return actor;
}
function plaque(s,x,z,code) {
  const {town}=s;
  [x,z]=nearby(town,x,z,.28);
  const b=s.frame(x,z);
  b.box(0,.746,0,.161,1.491,.141,'76503a','timber');
  b.box(0,1.342,0,1.02,.531,.108,'5e4532','boards');
  b.box(0,1.622,0,1.19,.067,.22,'392e26','timber');
  for(let j=-1;j<=1;j++)b.panel(j*.229,1.342,.059,.194,.362,'e9d4a2',['書','紙','筆'][j+1]);
  s.block(0,0,.7,.17);
  s.shadow(0,0,1.6,.84);
  return add(s,'note',x,z,null,explanations[code][0],{code});
}

function capitalWalk(s){
  const {town}=s;
  const guide=add(s,'guide',-5.1,-30.04,1);
  const keeper=shopkeeper(town.stop);
  town.stall=add(s,'shop',2.92,6.59,keeper.art,keeper.name,keeper);
  add(s,'shop',-14.23,-27.87,2,'봇짐장수 길수');
  add(s,'neighbour',-1.76,-16.24,8);
  add(s,'neighbour',2.06,11.2,9);
  add(s,'neighbour',-12.58,-24.86,15);
  add(s,'neighbour',-16.2,-48.56,10);
  add(s,'neighbour',1.66,-47.68,14);
  add(s,'neighbour',15.49,-46.61,12);
  add(s,'neighbour',-3.26,-45.05,3);
  add(s,'neighbour',6.87,-29.66,4);
  add(s,'neighbour',-13.41,-8,7);
  for(const [x,z,code] of [[0,-19.78,'gate'],[0,15.52,'pavilion'],[17.05,-52.72,'well'],[-2.34,-37.3,'water'],[-2.96,5.63,'stall'],[-3.25,-51.25,'brush']])
    add(s,'note',x,z,null,explanations[code][0],{code});
  const b=s.frame(-3.42,9.29,.68);
  b.box(0,.423,0,.547,.846,.524,'795644','boards');
  oilLamp(b,0,.85,0);
  s.block(0,0,.54,.51);
  add(s,'note',-3.42,9.29,null,'작은 호롱',{code:'oil'});
  for(const d of [-1,1])guardian(s,d*3.87,-26.65,d===1,PI+d*.22);
  town.guard=add(s,'guardian',-3.87,-26.65,null,'천하대장군');
  add(s,'guardian',3.87,-26.65,null,'지하여장군');
  rest(s,12.87,-29.84,0);
  town.seat=add(s,'seat',12.87,-29.84,null,'나루의 평상');
  town.fable=add(s,'myth',-5.76,-27.86,16,null,{night:true});
  town.sage=add(s,'myth',1.38,-24.3,18,null,{night:true});
  town.spirit=add(s,'myth',-15.53,-43,17,null,{night:true});
  town.route=add(s,'route',-11.1,-29.42,null,'나룻배',{water:true});
  town.guide=guide;
  const attire=[1,3,2,11,6,5,12,0,14,9,8,4,15,10];
  for(const [j,{x,z,index,scale}] of town.residents.entries()){
    if(!clearAt(town,x,z,.39)||town.actors.some(c=>Math.hypot(x-c.x,z-c.z)<1.1))continue;
    const art=attire[(j*5+index)%attire.length];
    const carrierHere=art===0 && z>14;
    add(s,'neighbour',x,z,art,['과일 장수','길 가는 선비','보부상','부채 든 아씨','어부','서당 훈장','포목상','대장장이','순라군','해금잡이','행각승','농부','약방 주인','잠녀','화원','옹기장'][art],{variant:1+j%6,scale,...(carrierHere?carrier(town.stop):{})});
  }
}

function regionalWalk(s) {
  const {town}=s,{stop,shop,bench,start}=town;
  const {guide,number,theme}=stop;
  const side=shop[0]>0?1:-1;
  // Set the host a few paces along the line of sight, to one side of the view.
  const offset=theme==='wall'?.31:.996;
  const x=start.x+sin(start.yaw)*4.2+cos(start.yaw)*offset;
  const z=start.z-cos(start.yaw)*4.2+sin(start.yaw)*offset;
  town.guide=add(s,'guide',x,Math.max(-6.15,z),guide);
  const keeper=shopkeeper(stop);
  town.stall=add(s,'shop',...shop,keeper.art,keeper.name,keeper);
  town.guard=add(s,'guardian',-2.3,17.17,null,'천하대장군');
  add(s,'guardian',2.3,17.17,null,'지하여장군');
  town.seat=add(s,'seat',...bench,null,'찻상이 놓인 평상');
  const crowd=[
    [-side*3.87,10.47,number%2?0:6],
    [side*2.1,13.72,number%3?11:5],
    [-side*8.4,13.97,number%2?12:3],
    [-side*5.54,.5,theme==='stage'||theme==='mask'?9:town.coast?4:14],
    [side*5.3,1.89,number%2?1:3]
  ];
  if(town.bridgeKind)crowd.push([-1.37,-19.55,number%2?5:9]);
  if(town.coast)crowd.push([5.37,-4.91,theme==='basalt'?13:4]);
  for(const [j,[x,z,i]] of crowd.entries()){
    const outfit=j===0||i!==guide?i:(i+5)%16;
    add(s,'neighbour',x,z,outfit,null,{variant:1+(number+j*3)%6,...(j===0?carrier(stop):{})});
  }
  const art=folklore[theme]??(number%3===1?16:number%3===2?20:23);
  town.fable=add(s,'myth',start.x+sin(start.yaw)*4.1-1.48,Math.max(-6.17,start.z-cos(start.yaw)*4.1),art,null,{night:true});
  town.sage=add(s,'myth',.62,14.52,18,null,{night:true});
  town.route=town.water&&town.water[0]<-35?
    add(s,'route',-1.84,-6.21,null,'나룻배',{water:true}):
    add(s,'route',-.44,19.82,null,'다음 고을로 가는 길');
  if(town.route.water){
    const b=s.frame(-1.84,-6.21);
    b.box(0,.881,0,.113,1.77,.128,'533d31','timber');
    b.box(0,1.383,0,.68,.334,.117,'7a5840','timber');
    for(const d of [-1,1])b.panel(d*.123,1.4,.07,.212,.256,'e9dac2',d===1?'客':'商');
    s.block(0,0,.22,.28);
  }
  if(['print','paper','boards'].includes(theme))plaque(s,-2.76,-4.41,'brush');
  else if(town.bay)plaque(s,theme==='dunes'?-4.07:4.274,-5.871,town.bay.code);
  else if(town.water)plaque(s,theme==='lotus'?-4.25:4.25,-5.53,'water');
  else if(!town.coast)plaque(s,-2.92,6.42,'stall');
  s.flush();
  for(let i=0;i<town.places.length;i++){
    const {arrival:p}=town.places[i];
    if(!clearAt(town,p.x,p.z)) {
      const [u,v]=nearby(town,p.x,p.z);
      p.x=u;p.z=v;
    }
  }
}

export function createStop(painting,stop=capital) {
  const town=stop===capital?createTown(painting):settlement(painting,stop);
  town.actors=[];
  const s=workshop(painting,town);
  if(stop===capital)capitalWalk(s);
  else regionalWalk(s);
  s.flush();
  const point=(actor,name,yaw,range)=>{
    const {x,z,night}=actor;
    town.places.push({x,z,night,name,arrival:approach(town,actor,yaw,range)});
  };
  point(town.guide,'길동무',0);
  town.host=town.places.at(-1);
  point(town.stall,'장터 상인',town.stall.x<0?PI/2:-PI/2);
  town.market=town.places.at(-1);
  point(town.guard,'장승 한 쌍',PI);
  point(town.seat,'찻상',town.seat.x<0?PI/2:-PI/2);
  point(town.route,town.route.water?'나룻배':'고갯길',town.route.water?0:PI);
  point(town.fable,town.fable.name);
  point(town.sage,'전우치',PI);
  if(town.spirit)point(town.spirit,'산신령',PI);
  if(stop===capital)palace(s,add);
  if(town.galleryNote){
    const {x,z,code}=town.galleryNote;
    add(s,'note',x,z,null,explanations[code][0],{code});
  }
  welcome(s,add);
  if(town.reading){
    const {x,z,code}=town.reading;
    add(s,'note',x,z,null,explanations[code][0],{code});
  }
  for(const {x,z,code} of town.insights??[])add(s,'note',x,z,null,explanations[code][0],{code});
  if(town.trailNote){
    const {x,z,code}=town.trailNote;
    add(s,'note',x,z,null,town.trail.name,{code});
    fellow(s,add);
  }
  livelihood(s,add);
  roadside(s);
  lanternKeeper(s,add);
  dailyLife(town);
  if(!painting.survey)beginDay(town,painting,painting.eye);
  return town;
}
