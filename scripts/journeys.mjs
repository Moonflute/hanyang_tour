import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop, approach } from '../src/world/visits.js';
import { clearAt } from '../src/world/workshop.js';
import { byId,provinces,stops } from '../src/world/gazetteer.js';
import { journal,offer } from '../src/journal.js';
import { routeFinder, stroll } from '../src/routes.js';
import { walk } from '../src/town.js';
import { pick } from '../src/encounters.js';
import { marks,prints } from '../src/plates.js';
import { coverage } from '../src/world/coverage.js';
import { districts } from '../src/world/district.js';
import { statSync } from 'node:fs';

test('eight provinces, forty travel records and their full-size historical sheets', () => {
  assert.equal(byId.size,40);
  assert.equal(provinces.length,8);
  for(const p of provinces)assert.equal(stops.filter(s=>s.province===p.id).length,5);
  for(const stop of stops){
    assert.ok(stop.guide<16&&stop.guide>=0);
    assert.ok(stop.story.length>40&&stop.voice.length>18);
    assert.ok(stop.price>0);
    const [x,y]=marks[stop.number];
    assert.ok(x>=0&&x<prints.daedong[0]&&y>=0&&y<prints.daedong[1]);
    assert.ok(coverage.daedong[6][Math.floor(y/768)]&(1<<Math.floor(x/768)),stop.name);
  }
  for(const [name,levels] of Object.entries(coverage)){
    levels.forEach((rows,l)=>rows.forEach((cols,y)=>{
      for(let i=0;1<<i<=cols;i++){
        if(cols&(1<<i))assert.ok(statSync('public/plates/'+name+'/'+l+'/'+i+'_'+y+'.webp').size>0);
      }
    }));
  }
});

// Rasterise the same block list used by walk(). Inflate it by 30 cm before
// walking on a quarter-metre grid, then search all four directions. The
// rectangular margin makes this conservative even at rounded corners.
function reachable(town){
  const [left,top,right,bottom]=town.mapBounds;
  const width=Math.ceil((right-left+2)*4),height=Math.ceil((bottom-top+2)*4);
  const cells=new Uint8Array(width*height),todo=new Int32Array(cells.length);
  const u=x=>(x-left+1)*4,v=z=>(z-top+1)*4;
  for(const [l,t,r,b] of town.blocks){
    if(u(r+.3)<0||u(l-.3)>width-1)continue;
    for(let k=Math.max(0,Math.ceil(v(t-.3)));k<=Math.min(height-1,Math.floor(v(b+.3)));k++)
      cells.fill(1,k*width+Math.max(0,Math.ceil(u(l-.3))),k*width+Math.min(width,1+Math.floor(u(r+.3))));
  }
  let length=0;
  const start=Math.round(v(town.start.z))*width+Math.round(u(town.start.x));
  cells[start]=2;
  todo[length++]=start;
  for(let j=0;j<length;j++){
    for(const i of [todo[j]-1,todo[j]+1,todo[j]+width,todo[j]-width]){
      if(cells[i]!==0)continue;
      cells[i]=2;
      todo[length++]=i;
    }
  }
  return (x,z,r=.5)=>{
    for(let a=Math.floor(u(x-r));a<=Math.ceil(u(x+r));a++)
      for(let b=Math.floor(v(z-r));b<=Math.ceil(v(z+r));b++)
        if(cells[b*width+a]===2&&Math.hypot(a-u(x),b-v(z))<=r*4)return true;
    return false;
  };
}
// Collision boxes keep feet on a path. A neighbouring bay can still
// protrude into a court, so check the view against the actual triangles.
function views(world,town) {
  const cast=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(),.001,2.28);
  const props=world.scene.children.filter(q=>q.material===world.ink && q.userData.actor==null);
  world.ink.side=THREE.DoubleSide;
  world.scene.updateMatrixWorld();
  return (p)=>{
    const {x,z,yaw,pitch}=p.arrival;
    cast.ray.origin.set(x,town.elevation(p.arrival)+1.605,z);
    const near=props.filter(q=>q.geometry.boundingBox.distanceToPoint(cast.ray.origin)<2.42);
    const sight=(dx,dz)=>{
      cast.ray.direction.set(Math.sin(yaw+dx),Math.tan(pitch+dz),-Math.cos(yaw+dx)).normalize();
      return cast.intersectObjects(near,false)[0]?.distance??3;
    };
    if(sight(0,0)<(p.district?2.28:.71))return false;
    if(!p.district)return true;
    let blocked=0;
    for(const d of [-.16,0,.16])for(const a of [-.17,0,.17])if(sight(a,d)<1.48)blocked++;
    return blocked<4;
  };
}
test('every location is walkable and previous geometry is disposed when leaving',()=>{
  const world=Object.assign(Object.create(Painting.prototype),{
    scene:new THREE.Scene(),
    ink:new THREE.ShaderMaterial({uniforms:{lights:{value:null}}}),
    shade:new THREE.ShaderMaterial(),lamps:[]
  });
  let total=0,events=0;
  const faults=[];
  for(const stop of stops){
    const town=createStop(world,stop);
    world.prepare(town);
    const path=reachable(town);
    const check=(ok,d)=>{if(!ok)faults.push(stop.id+' / '+d);};
    const find=routeFinder(town,town.start);
    const clearView=views(world,town);
    if(districts[stop.id]){
      check(town.special?.name===districts[stop.id][0],'landmark');
      check(!town.blocks.some(([l,t,r,b])=>l>21.65&&r<55&&t<21.62&&b>=27&&r-l>4),'road bank inside the garden');
      check(town.area(town.special.arrival)===town.special.name,'district');
      const keepers=town.figures.filter(f=>f.actor.venue===town.special.name+'에서 만난 사람');
      check(keepers.length===1 && keepers[0].end===keepers[0].actor.beat,'keeper route');
      check(town.actors.find(a=>a.code===town.reading.code),'district note');
      for(const point of town.insights??[]){
        const actor=town.actors.find(c=>c.code===point.code);
        check(actor,'missing detail '+point.code);
        if(!actor)continue;
        const selected=town.places.some(({arrival})=>[0,1,-1].some(q=>{
          const p={...arrival,x:arrival.x+q*.3};
          const pitch=Math.atan2(town.elevation(actor)-town.elevation(p)-.385,Math.hypot(actor.x-p.x,actor.z-p.z));
          const yaw=Math.atan2(actor.x-p.x,p.z-actor.z);
          return clearAt(town,p.x,p.z,.294)&&pick(town,{...p,pitch,yaw},0,390,820,{x:195,y:410})===actor;
        }));
        if (!selected) {
          const ideal=approach(town,actor,0,2.03);
          check(ideal && pick(town,ideal,0,390,820,{x:195,y:410})===actor,'tap '+point.code);
        }
      }
      if(stop.id==='andong'){
        const x=town.extension.x;
        let level=0;
        for(let z=5;z>-5;z-=.077){
          const y=town.elevation({x,z});
          check(clearAt(town,x,z,.34)&&Math.abs(y-level)<.052,'pavilion slope');
          if(Math.abs(z)<2)check(y>1.2,'pavilion deck');
          level=y;
        }
      }
      if(stop.id==='suwon'){
        const x=town.extension.x;
        for(const q of [-1,1]){
          let h=0;
          for(let z=0;z>-6.3;z-=.18){
            const p={x:x+q*11.83,z};
            const y=town.elevation(p);
            check(y>=h && y-h<.115 && clearAt(town,p.x,z,.291),'steps');
            h=y;
          }
          check(h>1.46,'stair landing');
        }
      }
    }
    if(town.galleryPlan){
      const p=town.galleryPlan;
      check(town.area(town.gallery.arrival)===p.name,'gallery title');
      const t=town.elevation(town.gallery.arrival);
      check(t>=p.h&&t<p.h+.28,'gallery height');
      const route=find(town.gallery.arrival);
      if(route){
        let height=0;
        for(let i=1;i<route.waypoints.length;i++){
          const a=route.waypoints[i-1], b=route.waypoints[i];
          const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);
          for(let j=1;j<=n;j++){
            const y=town.elevation({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n});
            check(Math.abs(y-height)<.129,'gallery step');
            height=y;
          }
        }
      }
    }
    for(const p of town.places)check(clearView(p),p.name+' sight line');
    const screens=[[320,700],[390,820],[1140,740]];
    for (const [w,h] of screens)check(pick(town,town.start,0,w,h)===town.guide,w+' guide not in view');
    for(const {name,x,z,arrival:a} of town.places){
      const route=find(a);
      check(route,name+' no walking route');
      if(route)for(const dt of [.033,.225]){
        const start={...town.start};
        const trip=stroll(start,()=>{},()=>{},{querySelector:()=>({})});
        trip.go({name,arrival:a},route);
        let n=0;
        while(trip.active&&++n<4500){
          const {dx,dz}=trip.read(dt,{dx:0,dz:0,turn:0});
          walk(start,dx,dz,town.blocks);
        }
        check(n<4500&&Math.hypot(start.x-a.x,start.z-a.z)<.05,name+' walk interrupted');
        check(Math.cos(start.yaw-a.yaw)>.999,name+' facing away');
      }
      const actor=town.actors.find(c=>c.x===x&&c.z===z);
      if(actor)for(const [w,h] of screens){
        check(pick(town,a,+!!actor.night,w,h)===actor,name+' scene selection '+w);
        if(actor.night)check(pick(town,a,0,w,h)!==actor,'story visible in daylight');
      }
      check(clearAt(town,a.x,a.z,.294),name+' obstructed');
      check(path(a.x,a.z),name+' disconnected');
      total++;
    }
    for(const actor of town.actors){
      check(path(actor.x,actor.z,2.45),actor.name+' unreachable');
      events++;
    }
    check(town.stall.kind==='shop'&&town.fable.night&&town.sage.night,'missing interaction');
    const n=world.scene.children.length;
    let disposed=0,triangles=0,royal=0,roads=0;
    for(const mesh of world.scene.children){
      const box=mesh.geometry.boundingBox;
      check([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),'mesh');
      if(mesh.userData.palace)royal+=mesh.geometry.index.count/3;
      else if(mesh.userData.wayside)roads+=mesh.geometry.index.count/3;
      else triangles+=mesh.geometry.index.count/3;
      mesh.geometry.addEventListener('dispose',()=>disposed++);
    }
    if(royal)console.log('Palace',royal,'triangles / remaining city',triangles);
    check(royal<210000,'palace geometry');
    check(roads>0&&roads<4000+11500*town.exits.length,'countryside geometry');
    check(triangles<(stop.number===0?370000:155000),'too many triangles');
    check(world.lamps.length>=3&&world.lamps.flat().every(Number.isFinite),'lamps');
    world.clear();
    assert.equal(disposed,n);
    assert.equal(world.scene.children.length,0);
    assert.equal(world.ink.uniforms.lights.value,null);
  }
  console.log(total+' map destinations, '+events+' interactions checked');
  assert.deepEqual(faults,[]);
});

test('local and provincial trade, persistence, invalid actions and disabled storage',()=>{
  let json;
  const store={getItem:()=>json,setItem:(key,value)=>{json=value;}};
  const j=journal(store);
  assert.equal(j.coins,30);
  assert.ok(!j.sell('jeju','hanyang')&&!j.buy('nothing'));
  assert.equal(j.coins,30);
  assert.ok(j.buy('hanyang'));
  assert.equal(j.coins,25);
  j.visit(byId.get('jeju'));
  assert.equal(offer(byId.get('hanyang'),j.last),8);
  assert.equal(offer(byId.get('hanyang'),byId.get('suwon')),6);
  assert.ok(j.sell('hanyang','jeju'));
  assert.equal(j.coins,33);
  assert.ok(!j.sell('hanyang','jeju'));
  for(let i=0;i<6;i++)assert.ok(j.buy('jeju'));
  assert.equal(j.coins,3);
  assert.ok(!j.buy('jeju'));
  assert.equal(j.quantity('jeju'),6);
  j.remember('jeju');
  j.light();
  const k=journal(store);
  assert.ok(k.lamp&&k.has('jeju')&&k.last.id==='jeju');
  assert.deepEqual(k.entries,['jeju']);
  assert.equal(k.coins,3);
  assert.equal(k.inventory[0].n,6);
  for(const faulty of [undefined,{getItem(){throw new Error();}},{getItem:()=>'{'}]){
    const r=journal(faulty);
    assert.ok(r.buy('hanyang')&&r.sell('hanyang','hanyang'));
    assert.ok(!r.saved);
    assert.equal(r.coins,30);
  }
});
test('a scenic bookmark can be kept, cleared or ignored in an old journal',()=>{
  let data;
  const store={getItem:()=>data,setItem:(_key,s)=>{data=s;}};
  const initial=journal(store);
  initial.visit(byId.get('hanyang'));
  initial.buy('hanyang');
  assert.equal(initial.bookmark,null);
  initial.mark('royal',2);
  const saved=journal(store);
  assert.deepEqual(saved.bookmark,{id:'royal',index:2});
  assert.equal(saved.quantity('hanyang'),1);
  saved.mark(null);
  assert.equal(journal(store).bookmark,null);
  const restored=JSON.parse(data);
  for (const [id,index,moved] of [['river',2,2],['river',4,5],['stars',1,1],['stars',2,3],['stars',3,5]]){
    data=JSON.stringify({...restored,routes:undefined,mark:{id,index}});
    const updated=journal(store);
    assert.deepEqual(updated.bookmark,{id,index:moved});
    updated.visit(byId.get('andong'));
    assert.deepEqual(journal(store).bookmark,{id,index:moved});
  }
  for(const mark of [undefined, 'evil',{id:'constructor',index:-1},{id:'royal',index:NaN},{id:35,index:3}]){
    data=JSON.stringify({...restored,mark});
    assert.equal(journal(store).bookmark,null);
    assert.equal(journal(store).quantity('hanyang'),1);
  }
  const off=journal(null);
  off.mark('royal',3);
  assert.equal(off.saved,false);
  assert.equal(off.bookmark.index,3);
});
