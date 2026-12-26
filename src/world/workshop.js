import { InkBatch } from '../geometry.js';
import { random } from '../art.js';

// A small number of world-space batches keeps draw calls independent of
// the number of roof tiles, brush strokes, branches and market goods.
export function workshop(painting,town) {
  const rand=random(7235+town.stop.number*37);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const s={painting,rand,pick,figures:town.figures,town};
  const flush=()=>{
    if(s.b) {
      painting.add(s.b);
      painting.add(s.shadows,true);
    }
    s.b=new InkBatch();
    s.shadows=new InkBatch();
  };
  s.flush=flush;
  s.frame=(x=0,z=0,angle=0,y=0)=>{
    s.b.frame(x,z,angle,y);
    s.shadows.frame(x,z,angle);
    return s.b;
  };
  s.block=(x,z,w,d)=>{
    const [u,v]=s.b.world(x,z);
    const width=Math.abs(s.b.c)*w+Math.abs(s.b.s)*d;
    const depth=Math.abs(s.b.c)*d+Math.abs(s.b.s)*w;
    town.blocks.push([u-width/2,v-depth/2,u+width/2,v+depth/2]);
  };
  s.shadow=(x,z,w,d,opacity=.55)=>s.shadows.flat(x,.009,z,w,d,'3d3022','shade',opacity);
  flush();
  return s;
}

export function lookout(x,z,tx,tz,pitch=.025) {
  return {x,z,yaw:Math.atan2(tx-x,z-tz),pitch};
}

export function clearAt({blocks},x,z,margin=.312) {
  for(const [l,t,r,b] of blocks){
    if(x>l-margin&&x<r+margin&&z>t-margin&&z<b+margin)return false;
  }
  return true;
}
