import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { buildTime } from '../src/time/scene.js';
import { at } from '../src/time/years.js';
import { InkBatch } from '../src/geometry.js';
import { ornament } from '../src/life/ornaments.js';
import { survey } from '../src/world/parcel.js';

function studio(){
  return Object.assign(Object.create(Painting.prototype),{
    scene:new THREE.Scene(),ink:new THREE.ShaderMaterial({uniforms:{lights:{value:null}}}),
    shade:new THREE.MeshBasicMaterial(),lamps:[]});
}
test('decorative band has separate bounded UVs, and worker transport preserves the ink',()=>{
  const b=new InkBatch();
  for(const n of ['lotus','stone','door','bars','end','batten','blossom'])ornament(b,n,0,2,0,1,1);
  const g=b.geometry();
  assert.equal(g.index.count,42);
  const cells=new Set();
  for(let i=0;i<28;i++){
    const u=g.attributes.uv.getX(i), v=g.attributes.uv.getY(i);
    assert.ok(u>2&&u<3&&v>0&&v<1);
    if(!(i%4))cells.add([u,v].join());
  }
  assert.equal(cells.size,7);
  const {body}=survey('hanyang');
  let hits=0;
  for(const part of body.meshes){
    const uv=part.attributes.uv.array;
    for(let i=0;i<uv.length;i+=2)if(uv[i]>2&&uv[i+1]>g.attributes.uv.getY(0)&&uv[i+1]<=g.attributes.uv.getY(6))hits++;
  }
  assert.ok(hits>300);
});
