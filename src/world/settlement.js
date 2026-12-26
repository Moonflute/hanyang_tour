// Each destination dresses its own walking route around a sight, a gathering
// place and a quiet edge. Metres in this scene do not encode historical scale.
import { PI, TAU, sin, cos } from '../geometry.js';
import { river, bridges, deck } from '../places.js';
import { bridge, lampPost, skiff, well, garland } from '../river.js';
import { house, pavilion, wall, lantern, crock } from '../architecture.js';
import { grass, fir } from '../nature.js';
import { workshop, lookout, clearAt } from './workshop.js';
import { rock, plant, mountainRange, dryWall, shore, field, lotus, ferns } from './terrain.js';
import { pagoda, observatory, fortress, lectureHall, thatch, harubang, rest, guardian } from './structures.js';
import { gallery, galleryPlan, gallerySurface, moonBridge, ojak, sealRiver } from './galleries.js';
import { shoreline } from './coast.js';
import { trails, hasTrail } from './trails.js';
import { district, hasDistrict } from './district.js';
import { counter,opposite } from './storefronts.js';
import { racks, loom, printer, paperVat, marketStage } from './trades.js';

const ocean=['harbour','basalt','port','dunes','bay','tide'];
const wide=[...ocean,'three','border','rapids','ferry','lagoon','tower','bluff','cliff','fortress','winter'];
const stream=['bridge','garden','lotus','grove','village','azalea','peaks'];
const wild=['peaks','forest','monastery','hermit','azalea','tea','pagoda','boards','grove'];
const fieldThemes=['village','grain','loom','tea','stars'];
const towns=['citadel','stage','mask','court','wall','print','paper'];
const stalls=['商','綿','藥','布','紙','木','茶','藥','魚','米','米','米','商','布','墨','紙','木','商','米','茶','筆','木','商','魚','書','墨','紙','米','魚','香','商','布','香','布','藥','布','商','油','油','魚'];

function ground(s) {
  const {town,rand,pick,b}=s;
  const {theme}=town.stop;
  const tint=town.snow?'faf9f5':theme==='dunes'?'fce1ae':fieldThemes.includes(theme)?'dfd1ad':'f8efd9';
  const east=hasDistrict(town.stop.id)?2:5;
  const patch=(a,c)=>{
    for(let i=hasTrail(town.stop.id)?-2:-5;i<east;i++)for(let z=a;z<c;z+=10){
      const d=Math.min(10,c-z);
      b.flat((i+.5)*11,0,z+d/2,11,d,tint,town.snow?'paper':'earth');
    }
  };
  if(town.water){
    const [a,c]=town.water;
    patch(c,27.6);
    if(a>-35)patch(-56,a);
    b.flat(0,river.level,(a+c)*.5,164,c-a+.08,'ff00ff','white',0);
  }else patch(-56,27.6);
  for(let i=0;i<1150;i++){
    const x=rand()*47-23.5,z=rand()*51-28;
    if(town.water&&z>town.water[0]&&z<town.water[1])continue;
    const r=.012+rand()*.094;
    const color=pick(town.snow?['a1a7a8','b6b4ab','cec9c4']:['776452','a79b80','c9814b','c0af93','877454','887e73']);
    if((x>=-22||!hasTrail(town.stop.id))&&x<east*11-.16)b.tri([x,.004,z],[x+r,.005,z-r*.47],[x+r*1.56,.005,z+.034],color);
  }
  s.flush();
}

function riverwalk(s){
  const {town}=s,{theme}=town.stop;
  const span=theme==='garden'?moonBridge:bridges[theme==='bridge'?0:theme==='garden'||theme==='lotus'?1:2];
  const x=theme==='peaks'||theme==='grove'?-3:theme==='azalea'?3:0;
  const mid=-12;
  town.bridgeKind=span.kind;
  town.crossings.push([x-span.half,mid-span.span,x+span.half,mid+span.span]);
  regionalSurface(town);
  town.blocks.push([-26,-17,x-span.half,-7],[x+span.half,-17,26,-7]);
  shore(s,-7);
  s.frame(0,-17,PI);
  shore(s,0);
  s.flush();s.frame(x,mid);
  if(span===moonBridge)ojak(s,span);
  else bridge(s,span);
  s.flush();
  for(const side of [-1,1]){
    const u=side*7.24;
    if(theme==='lotus'||theme==='garden') {
      for(let i=0;i<3;i++)lotus(s,u+side*3.96*i,-12,theme==='lotus'?73:24);
    }else if(side===1&&theme!=='peaks'){
      const b=s.frame(10,-12,.21);
      skiff(b);
      s.frame();
    }
    if(theme==='peaks')for(let j=0;j<6;j++){
      rock(s,u+side*(j*3.15),-1.35,-11+3*sin(j),2.4,5+s.rand()*8,'peak');
    }
  }
  s.flush();
  if(town.galleryPlan) {
    gallery(s);
    for(const d of [-1,1])plant(s,d*(theme==='lotus'?10.34:13.42),-18.54,7.92,theme==='garden'?'blossom':'willow',-d*.19);
  } else if(theme==='grove'||theme==='azalea'){
    s.frame(-6,-22.5,theme==='grove'?.31:0);
    pavilion(s,false);
    for(let d of [-1,1])plant(s,d*6.8,-18.54,6.19,theme==='azalea'?'azalea':'willow',-d*.22);
  }else if(theme==='bridge'){
    s.frame(-1,-24);
    house(s,8.2,'商',3.87,5,{double:true,shade:'6a6c68'});
    dryWall(s,-11,-24,11);
    dryWall(s,10.3,-24,11.5);
    plant(s,4.67,-20,7.3,'maple');
  }else if(theme==='village'){
    for(const d of [-1,1]){
      thatch(s,d*6.35,-22,-d*.24);
      thatch(s,d*14.3,-25,d*.41);
      dryWall(s,d*11,-18.51,9.4);
    }
    plant(s,0,-25,9,'pine',.2);
  }else {
    s.frame(3,-25);
    pavilion(s,false);
    plant(s,8.61,-20.4,7,'pine',-.18);
  }
  s.flush();
  for(const d of [-1,1]){
    for(let j=0;j<4;j++)plant(s,d*(10.1+j*3.65),-31+s.rand()*1.8,6+s.rand()*4,j%2?'pine':'maple',-d*.13);
    if(theme==='grove'||theme==='azalea')for(let j=0;j<9;j++){
      plant(s,d*(10+1.16*j),-19.64-s.rand()*1.53,theme==='grove'?8:3.71,theme==='grove'?'bamboo':'azalea');
    }
    s.flush();
  }
  town.places.push({name:'건너편',x,z:-19,arrival:lookout(x,-18.9,x,-6,.019)});
}

function waterfront(s){
  const {town,rand}=s,{theme}=town.stop;
  sealRiver(town,town.shoreX??26);
  shore(s,-7,theme==='dunes'||theme==='tide',theme==='basalt');
  s.flush();
  if(!town.coast){
    const b=s.frame(0,-41);
    b.box(0,-.42,0,118,1.45,8,'a59b82','stone');
    for(let j=-8;j<=8;j++) {
      if(j%4===0)s.flush();
      const x=j*4.15;
      rock(s,x,-1.1,-38,2.8+rand()*1.6,rand()*2.28+.36);
      if(j%3===0&&theme!=='three')plant(s,x,-40,rand()*4+6,theme==='winter'?'pine':'maple');
    }
    s.flush();
    mountainRange(s,theme,-45);
  }
  if(theme==='three'){
    for(const [x,z,r,h] of [[-6,-21,3.28,6.73],[.41,-20,3.43,8.01],[6,-22,2.72,5.24]]){
      const b=s.frame(x,z);
      rock(s,0,-1.38,0,r,h,'peak',12);
      for(let j=0;j<9;j++){
        const a=j*TAU/9;
        rock(s,sin(a)*r*.77,-1.26,cos(a)*r*.77,r*.49,h*(.39+rand()*.32),'peak',7);
      }
      if(x>0&&x<1){
        b.turn(0,5.27,0,[[1.72,0],[1.62,.29],[1.39,1.53]],'978f7c','stone',8);
        for(let d of [-1,1])for(let e of [-1,1])b.box(d*.94,7.54,e*.93,.13,1.74,.14,'884231','timber');
        b.turn(0,8.33,0,[[2.12,0],[1.97,.17],[.62,.78],[.08,1.28]],'463f39','roof',8);
      }
    }
  }else if(town.galleryPlan) {
    gallery(s);
  }else shoreline(s);
  s.flush();
  if(town.coast&&theme!=='tide')for(let i=0;i<5;i++){
    const x=(i%2?-1:1)*(12+rand()*25);
    rock(s,x,-1.16,-26-rand()*17,rand()*5+2.47,rand()*6.5+2,theme==='basalt'?'black':'peak');
  }
  if(theme==='lagoon'||theme==='rapids')for(let j=0;j<5;j++)lotus(s,10+rand()*8,-10-rand()*2.5,19);
  s.flush();
  const rural=['three','lagoon','bluff','cliff','basalt','dunes','tower','harbour','rapids','winter','fortress','tide'].includes(theme);
  if(!rural){
    for(let d of [-1,1]){
      const b=s.frame(d*2.9,-6.49);
      b.turn(0,0,0,[[.136,0],[.125,2.94]],'624e37','timber',7);
      b.turn(0,1.83,0,[[.163,0],[.168,.244]],'ad925d','weave',9);
      b.stick([0,2.94,0],[d*.93,2.94,0],.044,'44332a');
      b.panel(d*.475,2.36,0,.761,1.14,d===1?'a8422c':'446267','awning');
      s.block(0,0,.26,.26);
    }
    for(let i=0;i<14;i++)s.b.flat(0,.021,i*.23,2.59,.218,'a88356','boards');
  }
}

function hearth(s){
  const {town}=s,{theme}=town.stop;
  s.flush();
  if(theme==='citadel'||theme==='wall'){
    fortress(s,0,-10,theme==='citadel');
    for(const side of [-1,1]){
      s.frame(15.4*side,-5,PI/2);
      wall(s,side>0&&hasDistrict(town.stop.id)?11.879:14,2.68,true);
    }
    if(theme==='wall')for(let j=0;j<12;j++)crock(s.frame(),9+sin(j)*1.06,0,-6+j*.34,.71+.1*(j%3),.31,'664737');
  }else if(theme==='court'){
    lectureHall(s,0,-11,6);
    for(const d of [-1,1]){
      s.frame(12.7*d,-10);
      wall(s,13,2.68);
      lectureHall(s,12*d,-17,4);
    }
  }else if(['pagoda','monastery','hermit','boards','tea'].includes(theme)) {
    const isLibrary=theme==='boards',tea=theme==='tea';
    if(theme==='hermit')pagoda(s,0,-7.73,3);
    if(theme==='pagoda'||theme==='monastery'){
      const tree=theme==='pagoda'?fir:(s,x,z,h,lean)=>plant(s,x,z,h,'pine',lean);
      for(const d of [-1,1])for(let j=0;j<4;j++)
        tree(s,d*(3.42+j*.161),-3.8-j*3.162,7.562+s.rand()*3.16,-d*.066);
    }
    s.flush();
    lectureHall(s,0,tea||isLibrary?-12.3:-17.47,isLibrary?7:5,isLibrary);
    if(isLibrary) {
      printer(s,-.85,-5,0,true);
      lectureHall(s,-11,-12.3,3,true);
      lectureHall(s,11,-12.3,3,true);
    }
    if(tea)for(const d of [-1,1])field(s,10.2*d,-2.5,11.6,14,true);
    for(const d of [-1,1])plant(s,d*5.24,-8.41,7.15,theme==='hermit'?'maple':'pine',-d*.19);
    if(!tea&&theme!=='pagoda'&&theme!=='monastery'){
      for(let i=-1;i<=1;i++){
        s.frame(i*7.82,-3.93);
        garland(s.b,0,4.3);
        for(const d of [-1,1]){
          const x=3.91*d;
          s.b.stick([x,0,0],[x,4.37,0],.068,'4b3b31');
          s.block(x,0,.16,.16);
        }
      }
    }
  }else if(theme==='stars'){
    observatory(s,.46,-8.63);
    for(const [x,z,r,h] of [[9,-13,7.2,4.3],[-12,-17,8.5,5.8],[-15.2,-5,5.24,3.19]]){
      rock(s,x,-.046,z,r,h,'mound',21);
      s.block(x,z,r*1.75,r*1.45);
    }
  }else if(theme==='mask'||theme==='stage'){
    marketStage(s,.7,-6.88,theme==='mask');
    for(let d of [-1,1]) {
      s.frame(d*8,-13);
      house(s,8.3,d===1?'米':'酒',3.4,5,{double:true,pots:true});
    }
    plant(s,-7,-6.74,6.87,'maple');
  }else if(['paper','print','loom'].includes(theme)){
    const cloth=theme==='loom',print=theme==='print';
    s.frame(.37,-11.78);
    if(cloth)thatch(s,0,-13.37);
    else house(s,10.8,print?'書':'紙',3.51,5.8,{board:print?'書畫':undefined,double:true,shade:'957355'});
    if(cloth)loom(s,1.21,-5.34,.2);
    else if(print)printer(s,-.78,-5.41);
    else paperVat(s,0,-5.38);
    if(!print)for(const d of [-1,1])racks(s,d*4.37,-6.75,-d*.37,cloth?'cloth':'paper');
    else printer(s,3.65,-6.3,-.58,true);
    s.flush();
    for(const d of [-1,1])plant(s,d*6.74,-9.81,7,cloth?'pine':'blossom');
  }else if(theme==='grain'){
    for(let d of [-1,1]){
      field(s,d*8.2,-6.96,12.4,18);
      thatch(s,d*8.7,-20.7,-.17*d);
      s.flush();
    }
    plant(s,0,-18,10.6,'pine');
  }else if(theme==='forest'){
    thatch(s,-3,-14,.21);
    for(let i=0;i<18;i++){
      const side=i%2?-1:1;
      if(i%4===0)s.flush();
      plant(s,side*(3+s.rand()*12),-2.72-i,7.8+s.rand()*5,'pine',-.096*side);
    }
  }
  s.flush();
}

function nearShore(s) {
  const {town}=s,{theme}=town.stop;
  if(['basalt','harbour','port','bay','ferry','border','winter'].includes(theme)){
    if(theme==='basalt'){
      for(const d of [-1,1]){
        harubang(s,3.02*d,-2.91,-d*.29);
        dryWall(s,d*8.3,-2.66,8.76,0,true);
        thatch(s,d*13.6,3.66,-d*1.36,true);
        plant(s,d*5.94,-.69,3.81,'orange');
        plant(s,d*9.74,1.74,3.47,'orange');
        s.flush();
      }
    }else {
      const textiles=theme==='border'||theme==='winter';
      racks(s,-7.1,-3.18,.27,textiles?'cloth':'fish');
      racks(s,10.31,-3.02,-.12,textiles?'cloth':'fish');
      if(theme==='bay')for(let i=0;i<4;i++)racks(s,14.46,-4.6+i*2.63,.26);
      if(theme==='port'||theme==='harbour'){
        s.frame(12,2.37,-PI/2);
        house(s,6.38,theme==='port'?'魚':'商',3.4,5.37,{double:true,pots:true});
      }
    }
  }else if(theme==='grove'||theme==='peaks'){
    for(let d of [-1,1])for(let i=0;i<10;i++){
      if(i%5===0)s.flush();
      plant(s,d*(6.6+s.rand()*7.3),-5+i*.99,6.2+s.rand()*3.15,theme==='grove'?'bamboo':'pine',-d*.14);
    }
  }else if(theme==='dunes'){
    for(let i=0;i<20;i++) {
      const u=(i%2?-1:1)*(6.56+s.rand()*13.41),v=s.rand()*10-6;
      rock(s,u,-.05,v,1.45,1.16,'granite');
      s.block(u,v,2.25,2.03);
    }
  }else {
    for(const d of [-1,1]){
      const type=['garden','azalea','lotus','lagoon'].includes(theme)?theme==='garden'?'blossom':theme==='azalea'?'azalea':'willow':
        town.coast?'pine':d===-1?'maple':'pine';
      plant(s,d*(6.07+s.rand()*2.54),-4.78,5.9+s.rand()*2.5,type,-d*.18);
      if(d===1&&theme==='village')field(s,12.1,-2.3,10,7);
    }
    if(['rapids','ferry','tower','fortress','bluff'].includes(theme)){
      s.frame(-11,-1,.73);
      pavilion(s,false);
    }
  }
  s.flush();
}

// The return path is a market with an open edge. A wooded pass gets a tea
// stop, a port gets warehouse yards and a farming village gets thatch.
function returnPath(s){
  const {town,rand}=s,{theme,number}=town.stop;
  const village=fieldThemes.includes(theme)||['basalt','dunes','forest','winter'].includes(theme);
  const forest=wild.includes(theme);
  const city=towns.includes(theme);
  const side=number%2===0?1:-1;
  const z=9.36+(number%3)*.59;
  const w=6.84+(number%3)*.45;
  s.frame(side*6.68,z,-side*PI/2);
  const height=3.18+rand()*.52;
  house(s,w,stalls[number],height,5,{
    double:!forest,pots:!forest,side,...counter(town.stop,side,w,height,!forest)
  });
  town.shop=[side*4.18,z];
  s.flush();
  if(village){
    thatch(s,-side*9.41,9.75,side*PI/2,theme==='basalt');
    opposite(s.b,town.stop,'cottage');
  }
  else if(forest){
    s.frame(-side*10.3,9.37,side*PI/2);
    pavilion(s,false);
    opposite(s.b,town.stop,'pavilion');
    plant(s,-side*6.37,6.8,7.18,'pine',side*.245);
  }else{
    s.frame(-side*7.1,10.12,side*PI/2);
    house(s,7.8,theme==='port'||theme==='harbour'?'酒':'茶',3.26,5.4,{double:true,board:town.coast?'酒家':'茶房',pots:true,simple:'street'});
    opposite(s.b,town.stop,'tea');
  }
  s.flush();
  rest(s,-side*4.27,4.53,side*PI/2);
  town.bench=[-side*4.27,4.53];
  for(const d of [-1,1]){
    s.flush();
    guardian(s,d*2.3,17.17,d===1,PI+d*.18);
    lampPost(s,d*4.37,14.89,2.98,-d);
    if(d===side&&theme!=='tea')lampPost(s,d*4.18,4.6,2.9,-d,.23);
    if(city){
      s.frame(10.74*d,18,PI);
      house(s,7.97,number%2?'布':'客',3.63,5.61,{pots:false,double:true,plain:true,simple:true});
    }else if(!forest)thatch(s,14.7*d,19,-d*PI*.81,theme==='basalt');
    else plant(s,9*d,17.26,8.1,'maple',-d*.16);
    s.flush();
    for(let i=0;i<5;i++)plant(s,d*(19+rand()*2),-5.18+i*5.66,4.23+rand()*6,
      forest&&i%2?'bamboo':i===2&&!town.snow?'maple':'pine',-.18*d);
    s.flush();
    for(let i=0;i<4;i++)plant(s,d*(4.99+i*5.21),22.94+rand()*2.1,6.59+rand()*3.8,
      town.snow||i%2===0?'pine':'maple',.176);
    s.flush();
    if(d===1&&hasDistrict(town.stop.id)){
      s.frame(17.58,11.7,PI/2);
      wall(s,12.94,2.137);
    }else if(city){
      s.frame(d*17.58,8.4,PI/2);
      wall(s,20,2.6);
    }else dryWall(s,d*16.3,9.41,11,PI/2,theme==='basalt');
    s.frame();
    ferns(s,d*14,14.81,14);
  }
  s.flush();
  if(theme==='bay'||theme==='village'||theme==='loom'||theme==='court'||theme==='print'){
    s.frame(13.34*side,3.13);
    well(s);
  }
  // Litter falls beside the path, leaving the central walking route clear.
  s.frame();
  for(let i=0;i<85;i++){
    const u=(rand()>.5?1:-1)*(4.6+rand()*15);
    const v=rand()*23-5.1;
    if(clearAt(town,u,v,.05))grass(s,u,v,.18+rand()*.394);
  }
  s.flush();
}

const origins={
  peaks:[1.43,5.46,-2,-15,.247], stars:[-2.15,5.7,.46,-9,.214],
  citadel:[-3.4,6,0,-10,.19],pagoda:[-3.6,5.77,0,-8,.19],
  garden:[-5.19,-.27,-1.02,-16.23,.081],lotus:[-4.532,-.73,-6.511,-18.61,.051],
  bridge:[-3.68,-2.61,.23,-14,.0],grove:[.24,3.2,-2.6,-14,.055],
  basalt:[-1.23,5.23,1.4,-4.2,.043], three:[-1.67,.39,0,-19,.067],
  fortress:[-2,3,0,-22,.056],cliff:[-1,.6,-5,-17,.18],
  lagoon:[-1,1,4,-16,.054],forest:[.78,4,-2,-13,.163],
  harbour:[-1.97,1.17,3.18,-19.54,.107],port:[-.5,2,4,-15,.016],
  tower:[-2.47,1,4,-16,.081],bluff:[1.24,1.83,5,-18,.089],
  tea:[-1.1,6.75,2.57,-8,.052],grain:[-.37,4,.15,-12,.025],
  winter:[1,2.7,-1,-11,-.021],dunes:[1.9,.1,6,-16,.01],
  rapids:[.77,1.44,.63,-11.04,-.067],ferry:[-2.1,2.018,2.47,-12,.065],tide:[-1.3,1.01,0,-22,.021],
  paper:[1.27,2.33,0,-7,.012], print:[-2.47,2.46,.08,-7,.021],
  loom:[-.94,2.71,.51,-6,.04], mask:[1.2,2.24,0,-6,.083],
  boards:[1.65,2,0,-10,.073], court:[-2.36,4.61,0,-11,.088],
  village:[-2.11,2.16,2,-18,.043], wall:[3.46,4.73,0,-10,.124]
};

export function regionalSurface(town){
  const {landmark}=town.stop;
  town.area=({z})=>z>15?'마을 어귀':z>6?'저잣거리':z<-17?'건너편':landmark;
  const span=town.bridgeKind==='ojak'?moonBridge:bridges.find(s=>s.kind===town.bridgeKind);
  if(!span)town.elevation=()=>0;
  else{
    const [l,t,r,b]=town.crossings[0];
    town.elevation=({x,z})=>x>l-.11&&x<r+.11&&z>t&&z<b?deck(span,z-(b+t)/2):0;
  }
  gallerySurface(town);
}

export function settlement(painting,stop) {
  const {theme,number,landmark}=stop;
  const broad=wide.includes(theme), wet=stream.includes(theme);
  const mountain=wild.includes(theme);
  const view=galleryPlan(stop.id);
  const start=lookout(...(origins[theme]??[(number%2===0?1:-1)*1.17,3.09,0,-11,broad?.04:.119]));
  const town={
    stop, blocks:[], trees:[], figures:[], actors:[],start, places:[{name:landmark,x:0,z:-4.2,arrival:start}],
    water:broad?[-78,-7]:wet?[-17,-7]:null,coast:ocean.includes(theme),
    roofShade:[],galleryPlan:view,shoreX:hasDistrict(stop.id)?21.65:undefined,
    crossings:[],elevation:()=>0, snow:theme==='winter'||theme==='forest',
    haze:theme==='peaks'?.988:theme==='forest'?1.15:theme==='three'?.83:1,
    mapBounds:[-23,view?.remote?-35:broad?-16:-31,23,22],
  };
  regionalSurface(town);
  const s=workshop(painting,town);
  ground(s);
  if(!broad) mountainRange(s,theme,mountain?-32:-38);
  if(broad)waterfront(s);
  else if(wet)riverwalk(s);
  else hearth(s);
  if(broad||wet)nearShore(s);
  else {
    for(let d of [-1,1]){
      for(let j=0;j<4;j++){
        const z=-8-j*5.1;
        const x=d*(14.8+s.rand()*4);
        if(clearAt(town,x,z,.61))plant(s,x,z,6.87+s.rand()*4.57,mountain||j%2?'pine':'maple',-.11*d);
      }
      s.flush();
      if(!mountain)for(let i=0;i<3;i++){
        plant(s,(i*5.79+2)*d,-25.3,6.81+s.rand()*3,'pine',-d*.18);
      }
      s.flush();
    }
  }
  returnPath(s);
  const min=view?.remote?-32:broad?-7:wet?-29.8:towns.includes(theme)?-22.4:-25;
  town.south=[-27,21.62,27,27];
  town.blocks.push([-27,min-5,town.shoreX??27,min],town.south,[-26,-35,-21.14,27],[21.14,-35,26,27]);
  district(s);
  trails(s);
  return town;
}
