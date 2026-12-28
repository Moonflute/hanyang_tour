import { cragInk } from './lettering.js';
import { PI, TAU, sin, cos, tint, mix } from '../geometry.js';
import { tree, grass } from '../nature.js';
import { bamboo, willow } from '../river.js';

const basalt=['605d57','514f48','403f3b','685f55','595250'];
const limestone=['a89f8e','b8b3a1','99907c','8d8a7a','c2b9a4'];

// Broken strata are wrapped round a leaning axis. Adjacent faces share
// their contour, so the peaks have no seams or cracks when seen from behind.
export function rock(s,x,y,z,r,h,kind='granite',sides=9) {
  const {b,rand,pick}=s;
  const c=pick(kind==='black'?basalt:kind==='iron'?['a15438','ad6048','844535','b67459','9c5b45']:limestone);
  const steep=kind==='peak', large=h>3;
  const lean=(rand()-.5)*r*.82;
  const shape=steep?[[1,0],[.95,.25],[.73,.47],[.68,.69],[.44,.91],[.09,1]]:
    kind==='mound'?[[1,0],[.87,.45],[.66,.72],[.36,.94],[.1,1]]:
    [[.88,0],[1,.44],[.76,.8],[.29,1]];
  const colors=Array.from({length:sides},(_,i)=>.84+rand()*.25+.145*cos(i*TAU/sides+.76));
  const outline=colors.map(()=>.84+rand()*.3);
  let previous;
  for(const [level,[size,up]] of shape.entries()){
    const ring=[];
    for(let i=0;i<sides;i++){
      const a=TAU*(i+level*.065)/sides;
      const q=size*r*outline[i]*(.89+rand()*.19);
      const v=up*h+(level?rand()*.07*h:0);
      ring.push([x+lean*up+sin(a)*q,y+v,z+cos(a)*q*.88]);
    }
    if(previous)for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      const p=previous[i],q=previous[j],u=ring[i],v=ring[j];
      let tone=kind==='mound'?'a1a06b':c;
      if(s.town.snow&&up>.76)tone='eae9e2';
      b.quad(u,v,q,p,tint(tone,colors[i]+.08*up),'paper');
      if(large&&kind!=='mound'){
        const brush=(i+Math.abs(Math.floor(29*x+13*z)))%4;
        cragInk(b,brush,shape[level-1][1],up,i%2);
        // Long, dry "axe-cut" strokes follow the face of a crag.
        for(let k=0;k<3;k++) {
          const t=rand()*.83;
          const a=u.map((n,l)=>mix(n,v[l],t));
          const end=p.map((n,l)=>mix(n,q[l],Math.max(0,t-.1+rand()*.2)));
          for(const d of [0,2]) {
            const centre=d===0?x:z;
            a[d]=centre+(a[d]-centre)*1.01;
            end[d]=centre+(end[d]-centre)*1.01;
          }
          b.tri(a,end,a.map((n,l)=>mix(n,v[l],.03+rand()*.074)),tint(tone,.43+rand()*.24));
        }
      }
    }
    previous=ring;
  }
  for(let i=0;i<sides;i++)b.tri(previous[i],previous[(i+1)%sides],[x+lean,y+h*1.03,z],s.town.snow?'efebdf':tint(kind==='mound'?'a4a864':c,1.13));
}

export function plant(s,x,z,h,kind='pine',lean=.12) {
  const {town,rand}=s;
  s.frame();
  const flower=kind==='blossom'||kind==='orange'||kind==='azalea';
  const crown=kind==='maple'||flower;
  town.trees.push([x,z,h,crown,lean,kind]);
  if(kind==='bamboo')bamboo(s,x,z,h);
  else if(kind==='willow')willow(s,x,z,h,lean<0?-1:1);
  else {
    const palette=kind==='blossom'?['e0adaf','edc6bb','f7d3cd']:
      kind==='azalea'?['db6086','ce5d7e','fa9bb3']:
      kind==='orange'?['576548','5b7149','858959']:
      town.snow?['aab0a9','b1b3af','7b8883']:null;
    tree(s,x,z,h,crown,lean,palette);
    if(kind==='orange'){
      for(let i=0;i<42;i++){
        const a=TAU*rand(),y=(.44+rand()*.5)*h,d=h*(1.15-y/h)*.4;
        const u=x+lean*y+sin(a)*d,v=z+cos(a)*d;
        s.b.turn(u,y,v,[[.024,0],[.091,.073],[.057,.133]],'f9901b','paper',6);
      }
    }
  }
  for(let i=0;i<4;i++)grass(s,x+rand()-.5,z+rand()-.5,.13+rand()*.27);
}

export function mountainRange(s,profile,near=-32) {
  const {rand}=s;
  const narrow=profile==='peaks'||profile==='forest';
  const n=narrow?25:17;
  for(let j=0;j<n;j++){
    let x=74*(j/(n-1)-.5);
    // Leave the lake basin clear. Keep the same series of random draws
    // for the town, and spend the surplus crags on its far right bank.
    if(s.town.stop.id==='gapsan'&&x<-18.5)x=22-x*.56;
    if(j%6===0)s.flush();
    const height=narrow?10+rand()*16:6+rand()*11;
    rock(s,x,-2,near-rand()*10,narrow?2.5+rand()*3:5.5+rand()*4,height,'peak');
    if(narrow)rock(s,x+rand()*2,-2,near+rand()*4,1.7+rand()*2,height*(.37+rand()*.42),'peak',7);
  }
  s.flush();
}

export function dryWall(s,x,z,length,yaw=0,volcanic=false,height=1.06){
  const b=s.frame(x,z,yaw);
  const {rand}=s;
  const layers=Math.ceil(height/.26);
  for(let j=0;j<layers;j++){
    const count=Math.floor(length*(1.43+rand()*.65));
    for(let i=0;i<count;i++){
      const width=length/count;
      const u=width*(i+.5)-length/2;
      const c=s.pick(volcanic?basalt:limestone);
      const h=height/layers;
      b.box(u,(j+.54)*h,rand()*.07,width*.977,h*(.96+rand()*.12),.49+rand()*.2,c,'stone',false);
      if(volcanic&&rand()<.56)rock(s,u,h*(j+.08),.225,.19,.205,'black',5);
    }
  }
  s.block(0,0,length,.62);
  s.shadow(0,0,length+1.7,1.8,.52);
}

export function shore(s,z,sandy=false,black=false) {
  const {b,rand}=s;
  for(let i=-34;i<34;i+=2){
    const x=i+1,col=black?'514f47':sandy?'e2cfaa':'b0aa98';
    if(s.town.shoreX && b.world(x,z)[0]>s.town.shoreX)continue;
    b.box(x,-.89,z+.16,2,1.78,.33,col,sandy?'paper':'stone');
    if(sandy)b.quad([i,.002,z+.24],[i+2,.002,z+.24],[i+2,-1.14,z-3],[i,-1.14,z-3],col,'earth');
    if(Math.abs(i)>1&&!sandy&&!(s.town.galleryPlan?.remote&&Math.abs(x-s.town.galleryPlan.path)<2.19)){
      rock(s,x,-1.16,z-rand()*.65,.45+rand()*.74,.44+rand()*.94,black?'black':'granite',7);
      if(rand()<.55)grass(s,x,z+.37,.4);
    }
  }
}

export function field(s,x,z,w,d,tea=false) {
  const b=s.frame(x,z);
  const {rand,pick}=s;
  const beds=Math.max(3,Math.floor(d/1.22));
  b.flat(0,.014,0,w,d,tea?'998968':'9d956e','earth');
  for(let i=0;i<beds;i++){
    const v=d*((i+.5)/beds-.5);
    if(tea) {
      const level=.16*(beds-i);
      b.box(0,level/2,v,w,level,d/beds,'847c5a','stone');
      for(let k=0;k<w/.4;k++){
        const a=k*.4-w/2;
        const h=.32+rand()*.23;
        const col=pick(['596043','747846','506443','798257']);
        b.turn(a,level,v,[[.31,0],[.56,h*.58],[.38,h]],col,'paper',6);
        for(let m=0;m<3;m++)b.panel(a+rand()*.31-.15,h+level-.04,v+rand()*.41,.95,.48,tint(col,1.28),'pine');
      }
    }else{
      b.box(0,.051,v,w,.1,.19,'89734b','earth',false);
      for(let k=0;k<w/.28;k++){
        const a=k*.28-w/2;
        for(let m=0;m<7;m++){
          const g=a+(rand()-.5)*.57,y=.55+rand()*.38,r=v+rand()*.71;
          const stem=pick(['bca453','b3a05c','987d40','d0b04d']);
          const grain=pick(['edd387','c49636','b69544']);
          if (s.town.stop.id==='hwangju') continue;
          b.tri([a,.013,r],[g,y,r],[a+.055,.015,r+.055],stem);
          b.tri([g,y,r],[g+.104,y-.08,r+.07],[g+.119,y-.18,r],grain);
        }
      }
    }
  }
  s.block(0,0,w,d);
}

export function lotus(s,x,z,n){
  const {b,rand}=s;
  for(let i=0;i<n;i++){
    const u=x+(rand()-.5)*4.2,v=z+(rand()-.5)*3.8,h=-1.05+rand()*.18;
    const radius=.28+rand()*.39;
    b.stick([u,-1.1,v],[u,h,v],.014,'51603f');
    b.flat(u,h,v,radius,radius,'627750','disc');
    if(i%4)continue;
    b.stick([u,h,v],[u,h+.27,v],.014,'536942');
    for(let j=0;j<9;j++) {
      const a=j*TAU/9;
      b.tri([u-.065,h+.24,v],[u+.07,h+.22,v+.03],[u+sin(a)*.16,h+.38+(j%2)*.046,v+.16*cos(a)],j%2?'e0a09d':'ffdece');
    }
  }
}

export function ferns(s,x,z,n){
  const {rand}=s;
  for(let i=0;i<n;i++){
    const u=x+rand()*4-2,v=z+rand()*4-2;
    grass(s,u,v,rand()*.44+.136);
    if(i%3===0)rock(s,u,0,v,rand()*.17+.07,rand()*.23,'granite',5);
  }
}
