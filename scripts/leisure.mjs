import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { buildTime } from '../src/time/scene.js';
import { at } from '../src/time/years.js';
import { neighbours } from '../src/leisure/living.js';
import { residents } from '../src/world/actors.js';
function studio(){
 return Object.assign(Object.create(Painting.prototype),{
  scene:new THREE.Scene(),ink:new THREE.ShaderMaterial({uniforms:{lights:{value:null}}}),shade:new THREE.MeshBasicMaterial(),lamps:[]
 });
}
test('animals, exchanges and shelter across a downpour and sunset',()=>{
 let species=new Set(),nods=0,sheltered=0;
 for(const stop of [byId.get('hanyang'),byId.get('namwon'),at(552,'han'),at(1919,'seoul')]){
 const world=studio(),town=stop.epoch?buildTime(world,stop):createStop(world,stop);
 const n=world.scene.children.length;
 neighbours(world,town);neighbours(world,town);
 const extra=world.scene.children.slice(n);
 assert.ok(extra.length<=10&&extra.length>1);
 assert.ok(extra.reduce((a,m)=>a+m.geometry.index.count/3,0)<5800);
 for(let i=0;i<480;i++){
 const state={night:+(i>340),rain:+(i>150&&i<290),dusk:0,peopleTime:i/12,living:true};
 residents(town,town.start,state,1/12);
 for(const f of town.figures){
   if(f.nod>0)nods++;
   if(f.detour?.mode==='cover'&&f.walk===0)sheltered++;
   assert.ok(Number.isFinite(f.mesh.position.y+f.yaw));
 }
 for(const m of extra){
   m.userData.living(m,town.start,state);
   if(m.userData.species)species.add(m.userData.species);
   if(i%60===0)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 }
 }
 world.clear();
 }
 assert.equal(species.size,5);
 assert.ok(nods>0&&sheltered>0);
});

import {seasonInk,homesteads,boughs} from '../src/leisure/almanac.js';
test('winter, summer, blossom and autumn washes restore the exact local painting',()=>{
 const w=studio(),town=createStop(w,byId.get('hanyang'));
 homesteads(town,w);boughs(w,town);
 assert.ok(town.eaves.length && town.screens.length);
 const raw=w.scene.children.map(o=>o.geometry.attributes.tint.array.slice());
 for(const season of ['winter','summer','spring','autumn','local']){
   seasonInk(w,season);
   const dirty=w.scene.children.filter((o,i)=>!Buffer.from(raw[i]).equals(Buffer.from(o.geometry.attributes.tint.array)));
   if(season==='local')assert.equal(dirty.length,0);
   else assert.ok(dirty.length>2);
   const version=w.scene.children.map(o=>o.geometry.attributes.tint.version);
   seasonInk(w,season);
   assert.deepEqual(w.scene.children.map(o=>o.geometry.attributes.tint.version),version);
 }
 w.clear();
});

import {chapters} from '../src/time/years.js';
import {inscription} from '../src/leisure/crossing.js';
test('every time crossing has a legible inscription and the court changes through war and rebuilding',()=>{
 for(const stop of chapters){
   const info=inscription(stop);
   for(const t of [info.poem,info.detail])assert.ok(t.length>2&&!t.includes('undefined'),stop.id);
 }
 const court=y=>inscription(at(y,'seoul')).detail;
 assert.match(court(1600),/그을린/);
 assert.match(court(1867),/중건/);
 assert.match(court(1935),/동쪽/);
});
