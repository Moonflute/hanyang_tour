// Overlay projected brush marks without repainting the whole town every frame.
import {branch} from './world/connections.js';
import {inkWeather} from './leisure/almanac.js';
import * as THREE from 'three';
import { random } from './art.js';
import { TAU, sin, cos } from './geometry.js';
import { isWaterBlock, river, shelter } from './places.js';

export function breeze(camera, town, reduce, state, lamps) {
  const canvas = document.getElementById('breeze');
  const ctx = canvas.getContext('2d');
  const point = new THREE.Vector3();
  const eye = camera.position;
  const rng = random(47882);
  const leaves = [];
  const capital = town.stop.id === 'hanyang';
  const streamZ = capital ? river.z : town.water ? town.water[1]-4.47 : 4.3;
  const foliage = {
    orange:['#795c31','#758239','#b3882e'],
    blossom:['#f7ccba','#fae9d6','#cd746e'],
    azalea:['#dc6385','#d96384','#fc90a3']
  };
  for (const [D, S, M, P, , species] of town.trees)
    if (P && Math.abs(D) < (town.extension?54:22) && Math.abs(S) < 60)
      for (let I = 0; I < 11; I++)
        leaves.push({
          x: D+(Math.abs(D)>22?(rng()-.5)*3:D*(rng()-.997)*.17),
          z: S + rng() * 4 - 2,
          h: M * (0.55 + rng() * 0.47),
          cycle: 4.8 + rng() * 4,
          start: rng(),
          scale: 0.048 + rng() * 0.046,
          phase: rng() * TAU,
          color: foliage[species]?.[I%3] ?? ['#bb391c', '#bf6432', '#893921', '#d7783f'][I % 4],
          petal: species==='blossom'||species==='azalea'
        });
  const solids = town.blocks.filter((D) => !isWaterBlock(D) && !(town.water && D[1]<=town.water[1] && D[3]===town.water[1]) && D[2] - D[0] > 3 && D[3] - D[1] > 2.4);
  // The soft halo is a flat overlay. Cull halos whose centres would be
  // drawn over a nearer walker, using the same eye height as the lens.
  const screeners=[];
  const hiddenByWalker=(x,y,z)=>{
    const u=x-eye.x, v=z-eye.z;
    const distance=u*u+v*v;
    if(distance<.03)return false;
    for(const f of screeners){
      const p=f.mesh.position;
      const dx=p.x-eye.x,dz=p.z-eye.z;
      const t=(dx*u+dz*v)/distance;
      if(t<=0||t>=1)continue;
      const h=(eye.y+(y-eye.y)*t-p.y)/f.mesh.scale.y;
      if(h<0||h>1.935)continue;
      const r=(h<1.47?.32:.205)*f.mesh.scale.x;
      if((dx-t*u)**2+(dz-t*v)**2<r*r)return true;
    }
    return false;
  };
  const project = (D, S, M) => {
    point.set(D, S, M).project(camera);
    if (Math.abs(point.x) > 1.1 || Math.abs(point.y) > 1.1 || point.z > 1 || point.z < 0) return 0;
    const P = D - eye.x;
    const I = S - eye.y;
    const O = M - eye.z;
    const X = Math.hypot(P, I, O);
    if (X < 1.1) return 0;
    for (let G = 0; G < solids.length; G++) {
      const [z, W, C, q] = solids[G];
      const j = (z - eye.x) / P;
      const re = (C - eye.x) / P;
      const de = (W - eye.z) / O;
      const be = (q - eye.z) / O;
      const Ge = Math.max(Math.min(j, re), Math.min(de, be), 0);
      const ze = Math.min(Math.max(j, re), Math.max(de, be), 1);
      if (Ge < ze && eye.y + I * Ge < 4.3) return 0;
    }
    ctx.setTransform(1, 0, 0, 1, (point.x + 1) * canvas.width * 0.5, (1 - point.y) * canvas.height * 0.5);
    return (canvas.height * 0.5 * camera.projectionMatrix.elements[5]) / X;
  };
  const bird = (D, S) => {
    const M = sin(S) * 0.31 - 0.19;
    ctx.scale(D, D);
    ctx.rotate(sin(S * 0.17) * 0.18);
    ctx.beginPath();
    ctx.moveTo(-0.64, M * 0.69);
    ctx.quadraticCurveTo(-0.32, M - 0.111, 0, -0.046);
    ctx.quadraticCurveTo(0.31, M - 0.129, 0.52, M);
    ctx.quadraticCurveTo(0.27, M + 0.02, 0.052, 0.039);
    ctx.lineTo(0.081, 0.12);
    ctx.lineTo(-0.091, 0.077);
    ctx.quadraticCurveTo(-0.29, M + 0.017, -0.64, M * 0.69);
    ctx.fill();
  };
  let last = -1000;
  let time = 0;
  const glow = document.createElement('canvas');
  glow.width = glow.height = 128;
  const glowContext = glow.getContext('2d');
  const gradient = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#ffd988ed');
  gradient.addColorStop(0.26, '#ffad5487');
  gradient.addColorStop(0.53, '#ff8c342e');
  gradient.addColorStop(1, '#ff802100');
  glowContext.fillStyle = gradient;
  glowContext.fillRect(0, 0, 128, 128);
  const fireflies = Array.from(
    {
      length: 68
    },
    () => [rng() * 44 - 22, streamZ + (rng() < 0.5 ? -1 : 1) * (3.8 + 2 * rng()), rng() * TAU]
  );
  for(const friend of [town.sage,town.fable,town.spirit].filter(Boolean))
    for(let i=0;i<13;i++)fireflies.push([friend.x+(rng()-.5)*3,friend.z+(rng()-.5)*2,rng()*TAU]);
  for(const [x,z,u,w] of town.pools??[])for(let j=0;j<24;j++)fireflies.push([x+(u-x)*rng(),z+(w-z)*rng(),rng()*TAU]);
  const drops = Array.from(
    {
      length: 1200
    },
    () => [rng(), rng(), 0.66 + 0.73 * rng(), rng() * 0.05]
  );
  const rain = (D, S, M) => {
    const P = Math.min(1,state.rain+(state.magic?.kind==='shower'?Math.sin(Math.PI*state.magic.elapsed/8.6):0)) * (state.aloft?1:1-.93*shelter(eye,town.roofShade));
    if (P < 0.002) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const I = 0.132 + 0.037 * sin(time * 1.24);
    const O = Math.min(drops.length, Math.max(240, (D * S) / (M * M * 1150)));
    const X = Math.min(S, M * 900);
    for (let G = 0; G < 4; G++) {
      const z = 0.66 + 0.53 * G;
      ctx.beginPath();
      for (let W = G; W < O; W += 4) {
        const [C, q, j, re] = drops[W];
        const de = (q + time * z * j) % 1;
        const be = I + re;
        const Ge =
          ((C + z * (0.18 + 0.73 * j) + sin(Math.floor(q + time * z * j) * 73 + W) * 0.18 + 1) % 1) *
            (D + 0.3 * S) -
          0.27 * S +
          de * be * S;
        const ze = de * 1.16 * S - 0.08 * S;
        const K = X * j * (0.013 + 0.009 * G);
        ctx.moveTo(Ge, ze);
        ctx.lineTo(Ge + be * K, ze + K);
      }
      ctx.lineWidth = (0.57 + 0.16 * G) * M;
      ctx.strokeStyle = G === 0 ? '#3a474d' : '#f7f6eb';
      ctx.globalAlpha = P * (0.159 + 0.044 * G);
      ctx.stroke();
    }
  };
  const formation = [
    [0, 0, 0, 1.06],
    [1.71, 0.63, -0.2, 0.83],
    [2.04, -0.26, 1.1, 0.91],
    [3.22, 0.81, 0.3, 0.65],
    [4.24, 1.37, 0.6, 0.83],
    [3.9, 0.11, -0.94, 0.61]
  ];
  const leafPath = new Path2D(
    'M0 -.7 L.093 -.26 L.34 -.42 L.28 -.13 L.6 -.16 L.31 .15 L.37 .24 L.045 .27 L.04 .55 L0 .53 L-.013 .27 L-.43 .27 L-.31 .14 L-.58 -.14 L-.26 -.12 L-.34 -.43 L-.079 -.24Z'
  );
  const petal=new Path2D('M0 .64Q-.7 -.24 -.16 -.64L0 -.5L.18 -.64Q.65 -.23 0 .64Z');
  const motes=Array.from({length:96},()=>[rng(),rng(),rng(),rng()*TAU]);
  // All particles live in scene coordinates so they can pass behind roofs.
  function charm(scale) {
    const {kind,x,z,yaw,elapsed:t}=state.magic;
    const age=t/8.6;
    if(kind==='shower')return;
    const side=cos(yaw),cross=sin(yaw);
    const scatter=kind==='leaves'||kind==='petals';
    const flying=kind==='birds';
    const end=flying?8:motes.length;
    for(let i=0;i<end;i++){
      const [a,b,c,d]=motes[i];
      const phase=reduce?.45:age;
      const cycle=(a+phase*(.85+b*.68))%1;
      let across,height,depth;
      if(scatter){
        height=3.91*(1-cycle);
        across=(b-.5)*6+sin(phase*8+d+cycle*4)*.44;
        depth=(c-.5)*3.3;
      }else if(flying) {
        across=-.7-b+phase*3.8+sin(d)*.5;
        height=1.13+phase*5.5+a*.38;
        depth=-.4-phase*7+c;
      }else {
        const radius=(.18+Math.min(1,phase*5))*(.48+b*2.46);
        across=sin(d+phase*4.13)*radius;
        height=.66+phase*1.9+1.14*a+sin(d*3+phase*8)*.46;
        depth=cos(d+phase*4.13)*radius*.72;
      }
      const density=project(x+across*side-depth*cross,height,z+across*cross+depth*side);
      if(!density)continue;
      ctx.globalAlpha=Math.max(0,Math.min(1,age*10,(1-age)*4));
      if(scatter) {
        const r=density*(.06+c*.04);
        ctx.globalAlpha*=Math.min(1,cycle*8,(1-cycle)*8);
        ctx.fillStyle=kind==='petals'?foliage.blossom[i%3]:['#a5b56d','#f5bd55','#d96b37'][i%3];
        ctx.rotate(phase*8+d);
        ctx.scale(r,.33*r+.62*r*cos(cycle*17));
        ctx.fill(kind==='petals'?petal:leafPath);
      }else if(flying) {
        ctx.fillStyle=i%2?'#f7f3df':'#161726';
        bird(density*.37,d+phase*44);
      }else{
        const r=Math.min(6*scale,density*(.006+c*.013));
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha*=.64+.36*sin(d+phase*19);
        ctx.drawImage(glow,-5*r,-5*r,10*r,10*r);
        ctx.fillStyle=kind==='drum'&&i%3===0?'#d49164':'#f9df88';
        ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
        ctx.globalCompositeOperation='source-over';
      }
    }
  }
  return function (now, force = false) {
    if (!force && ((reduce && last > 0) || now - last < 41)) return;
    if (!reduce && last > 0) {
      time += Math.min(0.14, (now - last) * 0.001);
    }
    last = now;
    const scale = Math.min(1.6, devicePixelRatio, Math.sqrt(2450000 / Math.max(1, innerWidth * innerHeight)));
    const width = Math.max(1, Math.round(innerWidth * scale));
    const height = Math.max(1, Math.round(innerHeight * scale));
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    inkWeather(ctx,town,eye,project,state,time,scale);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#302e28';
    const birds = town.indoor?0:(1 - state.rain) * (1 - state.night) * (1 - 0.87 * state.fog);
    for (let z = 0; birds > 0.01 && z < 3; z++) {
      const W = -0.121 + time * 0.039 + z * Math.PI;
      for (let C = 0; C < formation.length; C++) {
        const [q, j, re, de] = formation[C];
        const be =
          z === 2
            ? project(
                sin(W + 1.112) * 29 + q,
                11.6 + j + sin(time * 0.47 + C) * 0.19,
                streamZ - cos(W + 1.112) * 29 + re
              )
            : project(sin(W) * 27 + q, 20.89 + j + sin(time * 0.57 + C) * 0.166, -cos(W) * 25 + re);
        if (be) {
          ctx.globalAlpha = (0.51 + de * 0.32) * birds;
          bird(be * 0.96 * de, time * (3.32 + C * 0.1) + 2.8 * C);
        }
      }
    }
    if(state.season!=='winter') for (const z of leaves) {
      const W = (time / z.cycle + z.start) % 1;
      const C = W * TAU + z.phase;
      const q = cos(1.6 * C) * 0.81 + 1.43 * W + sin(time * 0.5) * W;
      const j = project(z.x + q, 0.015 + z.h * (1 - W) + 0.115 * sin(C * 4), z.z + sin(C * 2) * 0.78);
      if (j) {
        ctx.globalAlpha =
          0.91 *
          Math.min(1, W * 9, (1 - W) * 12) *
          (1 - 0.51 * state.rain - 0.25 * state.fog) *
          (1 - 0.7 * state.night);
        ctx.fillStyle = state.season==='spring'?'#ffded3':state.season==='summer'?'#71903f':state.season==='autumn'?'#ac4214':z.color;
        ctx.rotate(C * 1.42);
        ctx.scale(j * z.scale, j * z.scale * (0.27 + 0.69 * cos(3 * C)));
        ctx.fill(z.petal||state.season==='spring'?petal:leafPath);
      }
    }
    const power = 0.22 * state.dusk + 0.53 * state.night + 0.08 * state.rain;
    if (power > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      screeners.length=0;
      for(const f of town.extras??town.figures){
        if(!f.mesh.visible)continue;
        const {x,z}=f.mesh.position;
        if(!f.actor.night && (eye.x-x)**2+(eye.z-z)**2<81)screeners.push(f);
      }
      const added=town.tableLamp??town.movingLamp;
      const total=lamps.length+(added?1:0);
      for(let i=0;i<total;i++){
        const [z,W,C,q]=lamps[i]??added;
        const j = Math.hypot(eye.x - z, eye.z - C);
        if (j > 22) continue;
        const re = project(z, W, C);
        if (!re||hiddenByWalker(z,W,C)) continue;
        const de = re * q * (3.46 + state.fog);
        const be = 1 + sin(time * 4 + z) * 0.04 + sin(time * 7.6 + C) * 0.024;
        ctx.globalAlpha = power * be * Math.min(1, (22 - j) / 9);
        ctx.drawImage(glow, -de, -de, 2 * de, 2 * de);
      }
      if (state.night > 0.01)
        if(state.season!=='winter')for (const [z, W, C] of fireflies) {
          const q = Math.hypot(z - eye.x, W - eye.z);
          if (q > 8.5) continue;
          const j = project(
            z + 0.46 * sin(time * 0.77 + C),
            0.74 + 0.57 * sin(C) + 0.24 * sin(time + C),
            W + 0.49 * sin(time * 0.63 + C)
          );
          if (!j) continue;
          const re = Math.min(2.2 * scale, j * 0.009);
          ctx.globalAlpha =
            state.night * (1 - state.rain) * (0.56 + 0.43 * sin(time * 1.7 + C)) * Math.min(1, 8.5 - q);
          ctx.drawImage(glow, -6 * re, -6 * re, 12 * re, 12 * re);
          ctx.fillStyle = '#fff3a2';
          ctx.beginPath();
          ctx.arc(0, 0, re, 0, TAU);
          ctx.fill();
        }
      ctx.globalCompositeOperation = 'source-over';
    }
    const alpine = eye.z>25 && branch(town,eye);
    if(!town.indoor&&(state.season==='winter'||((alpine?alpine.kind==='snow':town.snow)&&state.season==='local'))&&state.rain<.33) {
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle='#fffcf1';
      for(const [a,b,c,d] of motes){
        ctx.globalAlpha=.4+c*.51;
        const y=(b+time*(.065+c*.102))%1*height;
        const x=((a+1+sin(d+time*.68)*.038+time*.023)%1)*width;
        ctx.beginPath();ctx.arc(x,y,scale*(.72+c*1.34),0,TAU);ctx.fill();
      }
    }
    if(state.magic)charm(scale);
    if(!town.indoor)rain(width, height, scale);
    ctx.globalAlpha = 1;
  };
}
