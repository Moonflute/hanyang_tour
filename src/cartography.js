// Local bird’s-eye brush map. Roof and path footprints come from the same
// geometry as the walk. Historical sheets live in plates.js.
import { random } from './art.js';
const paper = '#f7e7cd';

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
export function neighbourhood(town,player,locations) {
  const {canvas,b,trace,dot}=ink(1120);
  const rand=random(600+town.stop.number);
  const inkLine='#4f4434';
  const [left,top,right,bottom]=town.mapBounds;
  const span = Math.max(right-left,bottom-top);
  function coord(x,z){ return [50+(x-(left+right)/2)*92/span,50+(z-(top+bottom)/2)*92/span]; }
  function plot(x1,z1,x2,z2,tone,line){
    trace([coord(x1,z1),coord(x2,z1),coord(x2,z2),coord(x1,z2)],.2,line,tone,true);
  }
  b.save();
  b.beginPath();b.rect(1,1,98,98);b.clip();
  // Surround the settlement with individually hatched ridgelines and pines.
  for(const side of [-1,1])for(let i=0;i<31;i++) {
    const x=50+side*(44+rand()*3),z=i*3.5;
    const height=rand()*5+1.9,l=rand()*2+1.6;
    trace([[x-l,z+.8],[x-l*.6,z-height*.45],[x,z-height],[x+l*.35,z-height*.78],[x+l,z+.12]],.14,inkLine,'#ccbd945e');
    for(let j=0;j<4;j++)trace([[x-.56*l+j*l*.3,z-height*(.36+j*.113)],[x-l*.9+j*l*.34,z]],.085,inkLine);
  }
  for(const {x,z,arrival:a} of locations) {
    trace([coord(x,z),coord(a.x,a.z)],.32,'#9a3b236b');
  }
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
    const [a,c]=coord(x,z),[d,e]=coord(u,w);
    if(Math.min(d-a,e-c)<1.4){
      plot(x,z,u,w,'#74543f83','#473c2c');
      continue;
    }
    // A raised ink ridge, curled eaves, tile courses and a row of small doors.
    const mid=(a+d)/2,roof=c+(e-c)*.54;
    plot(x,z,u,w,'#dbc69b',inkLine);
    const front=roof+(e-roof)*.25;
    for(let i=a+.44;i<d;i+=.78)trace([[i,front],[i,e-.11]],.15,'#654537');
    trace([[a-.56,roof-.4],[a+.5,c-.35],[d-.5,c-.35],[d+.56,roof-.4],[d,roof+.28],[mid,roof+.6],[a,roof+.28]],.18,inkLine,'#807868',true);
    for(let i=a+.69;i<d;i+=.61)trace([[i,c+.25],[i+(i-mid)*.15,roof]],.11,'#e8dfcb');
    trace([[a+.08,c-.55],[mid,c-.26],[d-.08,c-.55]],.25,'#44362a');
  }
  for(const [x,z,u,w] of town.crossings) {
    plot(x,z,u,w,'#f6ebd5','#704d3c');
    for(let i=0;i<11;i++)trace([coord(x,z+(w-z)*i/11),coord(u,z+(w-z)*i/11)],.16,'#665543');
  }
  for(const [x,z,h,maple] of town.trees) {
    const [a,c]=coord(x,z),r=Math.min(2.6,h*.37);
    trace([[a,c],[a-.1,c-r*.75],[a+.1,c-r]],.28,'#4f402c');
    for(let i=0;i<8;i++){
      const w=a+r*(rand()-.5),v=c-r*(.56+rand());
      trace([[a,c-r*.52],[w,v]],.135,inkLine);
      dot(w,v,.12+r*rand()*.25,maple?'#ae5e47ab':'#40524190',.114,'#4d513b');
    }
  }
  for(const {x,z} of locations)dot(...coord(x,z),1.22,'#8f3728',.28,paper);
  const [u,v]=coord(player.x,player.z);
  b.translate(u,v);b.rotate(player.yaw);
  trace([[0,-4.6],[2.1,2],[0,.87],[-2.1,2]],.5,paper,'#194948',true);
  b.restore();
  return {image:canvas.toDataURL(), coord};
}
