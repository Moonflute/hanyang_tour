// Ink paths, ridges, coastal waves and itineraries are drawn once, at map scale.
// This is a travel illustration. It does not depict political boundaries.
import { coast } from './world/coast.js';
import { stops } from './world/gazetteer.js';
import { random } from './art.js';

export const project = ([x,y]) => [(x-127.5)*7.65+48,(43.25-y)*9.54+1.5];
const stopAt = (s) => project([s.lon,s.lat]);
const paper = '#f7e7cd', vermilion='#9d2e20';

function ink(size=1240) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const b = canvas.getContext('2d');
  b.scale(size/100, size/100);
  b.lineJoin = b.lineCap = 'round';
  function trace(points,width,tone,fill,close=false) {
    const p = new Path2D();
    for(const [x,y] of points) p.lineTo(x,y);
    if(close) p.closePath();
    stroke(p,width,tone,fill);
    return p;
  }
  function stroke(p,width,tone,fill) {
    if(fill){ b.fillStyle=fill; b.fill(p); }
    if(width){ b.lineWidth=width; b.strokeStyle=tone; b.stroke(p); }
  }
  function dot(x,y,r,tone,width=0,line='') {
    const p = new Path2D();
    p.arc(x,y,r,0,Math.PI*2);
    stroke(p,width,line,tone);
  }
  return {b,canvas,trace,stroke,dot};
}
let whole;
export function national() {
  if(whole) return whole;
  const {b,canvas,trace,stroke,dot}=ink();
  const rand=random(1802);
  const sea='#3a6c75', mountain='#484734';
  // Faint graticule and little wave crests, broken like a woodcut.
  for(let i=0;i<100;i+=5){
    trace([[3,i],[97,i]],.072,'#876d4733');
    trace([[i,1],[i,99]],.072,'#876d4733');
  }
  for(let i=0;i<95;i++){
    const x=rand()*89+5, y=rand()*88+6;
    if(Math.hypot((x-49)*1.7,y-52)<37)continue;
    for(let j=0;j<2+rand()*3;j++){
      const w=rand()*3+1.2,u=x+rand()*2,v=y+j*.58;
      trace([[u,v],[u+w*.48,v-.32],[u+w,v],[u+w*1.4,v-.22]],.124,'#295c6659');
    }
  }
  const land = new Path2D();
  for(const ring of coast) {
    const p = new Path2D();
    for(const [x,y] of ring.map(project)) p.lineTo(x,y);
    p.closePath();
    stroke(p,1.13,'#6796944d');
    stroke(p,.25,'#3a5e5b','#e7d9bfee');
    land.addPath(p);
  }
  for(const [x,y] of [[130.89,37.5],[131.86,37.24]].map(project))dot(x,y,.35,'#56706b');
  // Topographic hatch marks. A branch is a succession of individually drawn peaks.
  function ridge(points,size=1) {
    const path=points.map(project);
    trace(path,size*1.9,'#62604b2e');
    for(let i=1;i<path.length;i++){
      const [a,c]=path[i-1], [d,e]=path[i];
      const n=Math.ceil(Math.hypot(d-a,e-c)/(1.2*size));
      for(let j=0;j<n;j++){
        const t=j/n,x=a+(d-a)*t+rand()*.5,y=c+(e-c)*t+rand()*.6;
        const h=size*(.8+rand()*1.95),w=size*(.65+rand()*.8);
        trace([[x-w,y+.4],[x-w*.5,y-h*.5],[x,y-h],[x+w*.36,y-h*.74],[x+w,y+.23]],.164,mountain,'#d7cca9');
        trace([[x-w*.85,y+.2],[x,y-h],[x-.2*w,y-.05]],.074,'#77654d','#74735a91');
        for(let k=1;k<4;k++)trace([[x+w*k*.19,y+h*(k*.18-.97)],[x+w*(k*.18-.17),y-.09]],.077,'#686553');
      }
    }
  }
  b.save();
  b.clip(land);
  for(const line of [
    [[128.08,41.94],[128.78,41.14],[127.5,40.65],[127.1,39.54],[126.98,38.62],[128.1,38.39],[128.61,37.92],[129.02,37.19],[128.16,36.92],[127.64,36.47],[127.8,35.32]],
    [[128.7,41.14],[129.5,41.65],[130.41,42.67]],
    [[126.95,40.05],[126.15,40.22],[125.21,39.92]],
    [[126.93,39.19],[126.28,38.74],[125.32,38.53]],
  ])ridge(line,1);
  for(const line of [
    [[127,40.48],[126.66,40.91],[126.53,41.22]],
    [[129,41],[128,40.32],[127.83,39.98]],
    [[125.71,39.13],[126.64,39.63]],
    [[127.3,38.65],[126.6,38.28],[125.17,37.95]],
    [[128.61,37.89],[127.53,37.78],[126.93,37.73]],
    [[128.4,37.35],[127.8,36.92],[126.75,36.79]],
    [[128.94,37.42],[129.22,36.37],[128.99,35.32]],
    [[127.82,36.47],[126.83,36.35]],
    [[128.08,36.02],[128.93,35.88]],
    [[127.79,35.6],[126.79,35.26],[126.58,34.7]],
    [[127.6,35.04],[127.3,34.76]]
  ])ridge(line,.69);
  for(let i=0;i<320;i++)dot(29+rand()*49,6+rand()*81,.07+rand()*.12,'#564b36a0');
  for (const line of [
    [[127.42,40.95],[126.73,40.1],[126.34,39.87],[125.53,39.61],[125.22,39.64]],
    [[126.87,39.9],[126.68,39.39],[125.74,39.03],[125.57,38.7],[125.39,38.85],[125.1,38.69]],
    [[127.94,38.55],[127.57,38.1],[127.74,37.9],[127.4,37.53],[126.99,37.52],[126.7,37.75],[126.3,37.62]],
    [[128.81,37.28],[128.32,36.96],[127.96,37.02],[127.4,37.53]],
    [[127.6,35.9],[127.55,36.48],[127.29,36.46],[127.11,36.43],[126.97,36.21],[126.62,36]],
    [[128.96,37.02],[128.8,36.58],[128.27,36.47],[128.43,35.83],[128.39,35.39],[128.98,35.14]],
    [[127.13,35.76],[127.5,35.2],[127.78,34.93]]
  ])trace(line.map(project),.31,sea);
  // Schematic routes link the stops. The crossing to Jeju is maritime.
  b.setLineDash([.48,.35]);
  for(const chain of [
    [18,19,17,15,10,14,12,11,7,6,8],[15,16,19],[15,22,23,20,21,11],[17,24,21],
    [23,24,20],[10,13,1,0,3],[0,4,2,25,26,27,30,33,31],[25,28,29,27],[33,34,32,30],
    [30,39,35,38,36,37,35],[4,39,5,6],[0,9,5],[9,7],[12,0],[4,25]
  ])trace(chain.map(i=>stopAt(stops[i])),.18,'#933221c7');
  b.restore();
  for(const s of stops)dot(...stopAt(s),.49,paper,.21,vermilion);
  // A small compass rose.
  b.save(); b.translate(13,10);
  for(let k=0;k<4;k++){
    trace([[0,-4.5],[.86,0],[0,0]],.15,'#40352a',k?'#4b4539':vermilion,true);
    trace([[0,-4.5],[-.86,0],[0,0]],.15,'#40352a',paper,true);
    b.rotate(Math.PI/2);
  }
  dot(0,0,2.3,null,.14,'#463a25');
  b.restore();
  whole=canvas.toDataURL('image/png');
  return whole;
}

export function neighbourhood(town,player,locations) {
  const {canvas,b,trace,dot}=ink(900);
  const [left,top,right,bottom]=town.mapBounds;
  const span = Math.max(right-left,bottom-top);
  function coord(x,z){ return [50+(x-(left+right)/2)*92/span,50+(z-(top+bottom)/2)*92/span]; }
  function plot(x1,z1,x2,z2,tone,line){
    trace([coord(x1,z1),coord(x2,z1),coord(x2,z2),coord(x1,z2)],.2,line,tone,true);
  }
  b.save();
  b.beginPath();b.rect(1,1,98,98);b.clip();
  if(town.water){
    const [a,c] = town.water;
    plot(left,a,right,c,'#789c9e72','#476568');
    for(let i=0;i<40;i++){
      const start=coord(left+(right-left)*((i*327)%97)/97,a+(c-a)*((i*13)%41)/41);
      trace([start,[start[0]+1.6+i%3,start[1]-.3]],.35,'#fff9');
    }
  }
  for (const [x,z,u,w] of town.blocks){
    if((u-x<1.1&&w-z<1.1)||x<left-2||u>right+2||z<top-1||w>bottom+1)continue;
    if(town.water && z===town.water[0]&&w===town.water[1])continue;
    plot(x,z,u,w,'#91795e4a','#6a5d4f');
  }
  for(const [x,z,u,w] of town.crossings)plot(x,z,u,w,'#f6ebd5','#704d3c');
  for(const [x,z,h,maple] of town.trees) {
    dot(...coord(x,z),Math.min(2.2,h*.22),maple?'#a55a3dc4':'#566242a6',.18,'#4d513b');
  }
  for(const {x,z} of locations)dot(...coord(x,z),1.22,'#8f3728',.28,paper);
  const [u,v]=coord(player.x,player.z);
  b.translate(u,v);b.rotate(player.yaw);
  trace([[0,-4.6],[2.1,2],[0,.87],[-2.1,2]],.5,paper,'#194948',true);
  b.restore();
  return {image:canvas.toDataURL(), coord};
}
