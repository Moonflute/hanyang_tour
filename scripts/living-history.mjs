import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { stops } from '../src/world/gazetteer.js';
import { clearAt } from '../src/world/workshop.js';
import { routeFinder } from '../src/routes.js';
import { residents } from '../src/world/actors.js';
import { at, chapters, fromAnchor } from '../src/time/years.js';
import { dialStart, choice, dialStops, viewpoint } from '../src/time/turns.js';
import { buildTime } from '../src/time/scene.js';
import { arrange } from '../src/leisure/fair.js';
import { streetLife } from '../src/life/neighbours.js';
import { pick } from '../src/encounters.js';

function studio(){
  return Object.assign(Object.create(Painting.prototype),{
    scene:new THREE.Scene(),ink:new THREE.ShaderMaterial({uniforms:{lights:{value:null}}}),
    shade:new THREE.MeshBasicMaterial(),lamps:[]
  });
}
const pose={x:.68,z:16,yaw:-.023,pitch:.131};
const visit=stop=>{
  const w=studio(),town=buildTime(w,stop);
  w.prepare(town);
  arrange(town);streetLife(town);
  const path=routeFinder(town,town.start);
  for(const {arrival:p,name} of town.places) {
    assert.ok(clearAt(town,p.x,p.z)&&path(p),stop.id+' '+name);
  }
  assert.ok(w.scene.children.every(e=>e.geometry.attributes.position.array.every(Number.isFinite)));
  return {w,town};
};
test('the street dial always offers a valid location and year, without a year zero',()=>{
  for(const home of [...stops,...chapters]) {
    const selected=dialStart(home);
    assert.ok(selected.epoch&&dialStops(home).length,home.id);
    for(const {stop} of dialStops(home))assert.equal(fromAnchor('#'+stop.id)?.id,stop.id);
    for(const y of [-300,-1,1,553,1395,1592,1795,1919,1944]){
      const p=choice(home,y);
      assert.equal(p.year,y);
      if(home.key&&at(y,home.key))assert.equal(home.key,p.key);
    }
  }
  for(const hash of ['#time/1592/seoul/ash','#time/1593/busan/warning','#time/1592/busan/no','#time/0/busan/ash'])assert.equal(fromAnchor(hash),undefined);
});
test('fixed viewpoint, moving procession, wheels and residents at the turning points in Seoul',()=>{
  const base=at(1500,'seoul');
  for(const {stop} of dialStops(base)){
    const {w,town}=visit(stop);
    const {point}=viewpoint(base,pose,town);
    assert.deepEqual(point,pose);
    const inside=town.blocks.find(([x,z,u,v])=>x>-12 && u<12 && z>0 && v<17);
    if(inside){
      const [x,z,u,v]=inside;
      const other=viewpoint(base,{...pose,x:(x+u)/2,z:(z+v)/2},town).point;
      assert.ok(clearAt(town,other.x,other.z,.36));
      assert.equal(other.yaw,pose.yaw);
    }
    if(stop.year===1795){
      assert.ok(town.procession.figures.length>=12);
      assert.ok(!town.fair);
    }
    if(stop.year===1899)assert.equal(town.transport.tram,true);
    if(stop.year===1935)assert.equal(town.motor.wheels.length,2);
    const n=w.scene.children.length;
    for(let i=0;i<40;i++){
      const state={time:i*.37,peopleTime:i*.37,living:true,night:0,dusk:0,rain:0};
      town.chronicle?.(point,state);
      residents(town,point,state,.13);
      for(const m of w.scene.children) {
        m.userData.living?.(m,point,state);
        assert.ok(Number.isFinite(m.position.x+m.position.y+m.position.z));
      }
      assert.equal(w.scene.children.length,n);
    }
    if(town.motor){
      const {vehicle,lane}=town.motor;
      const x=vehicle.position.x;
      vehicle.userData.living(vehicle,{x:x+3,z:lane},{peopleTime:17});
      assert.equal(x,vehicle.position.x);
    }
    w.clear();
  }
});
test('the five moments of one family keep their faces and the street, but change their actions',()=>{
  let first;
  const stories=new Set();
  for(const {stop} of dialStops(at(1591,'busan')).slice(0,5)){
    const {town,w}=visit(stop),{inn}=town;
    assert.equal(!!town.atWar,inn.step==='battle');
    assert.ok(!town.fair&&!town.yards.length);
    const faces=inn.guests.map(a=>[a.name,a.art,a.features,a.variant]);
    first??=faces;
    assert.deepEqual(faces,first);
    stories.add(inn.keeper);
    assert.equal(pick(town,inn.arrival,0,390,840),inn.guests[0]);
    const n=w.scene.children.length;
    const f=town.figures.find(f=>f.actor===inn.guests[0]);
    assert.ok(f.end,inn.step);
    for(let i=0;i<88;i++){
      const state={time:i*.14,peopleTime:i*.14,rain:0,dusk:0,night:0};
      town.chronicle?.(town.start,state);
      residents(town,town.start,state,.14);
      assert.ok(Number.isFinite(f.mesh.position.y));
    }
    assert.equal(n,w.scene.children.length);
    if(inn.step==='battle')assert.ok(f.actor.z>6);
    w.clear();
  }
  assert.equal(stories.size,5);
});
