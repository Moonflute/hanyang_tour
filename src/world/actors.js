import * as THREE from 'three';

export const paintings = ['./art/friends.webp', './art/neighbours.webp', './art/tales.webp'];
export const occupations = [
  '과실 장수 순덕',
  '선비 윤서',
  '보부상 길수',
  '부채 든 연화',
  '어부 돌석',
  '훈장 송 노인',
  '포목상 금례',
  '대장장이 무쇠',
  '수문군 갑돌',
  '해금잡이 초희',
  '행각승 도현',
  '농부 만석',
  '약방 주인 백 선생',
  '잠녀 오름',
  '화원 묵재',
  '옹기장 막례',
  '방망이 도깨비',
  '솔숲 산신령',
  '도사 전우치',
  '연못의 선녀',
  '까치와 호랑이',
  '달등 할멈',
  '바다의 용왕',
  '장구 도깨비'
];
import { costume, distantCostume, pivots, cuffs } from './costume.js';
import { InkBatch, sin, cos, PI, TAU } from '../geometry.js';
import { setVisit, dailyStep, planOfDay } from './daily.js';
import { walkWithLamp } from './lamplighter.js';
import { manners, quicken, shelterStep } from '../leisure/rounds.js';
import { clearAt } from './workshop.js';

export function portrait(index) {
  return `<div class="portrait" style="background-image:url('${paintings[index >> 3]}');background-position:${((index % 4) * 100) / 3}% ${((index % 8) >> 2) * 100}%" aria-hidden="true"></div>`;
}
const scales = [
  0.937, 0.999, 1.01, 0.978, 0.974, 1, 0.927, 1.015, 1.049, 0.957, 0.988, 0.967, 0.993, 0.945, 1.002, 0.93,
  0.929, 1.071, 1.028, 1.033, 1.053, 0.957, 1.08, 0.889
];
const lampCenter = new THREE.Vector3();
const rotation = new THREE.Euler(),
  delta = new THREE.Matrix4();

function dance(turn, t, role, partner, glance, pitch, conversation) {
  // Settle both feet to greet the traveller. The painted mask moves with
  // the head, while the loose cloth hangs independently of the shoulders.
  if (conversation) {
    turn(0, 0.046 + 0.012 * sin(1.7 * t), 0.064 * glance);
    turn(1, pitch - 0.046, glance * 0.74, 0.026 * sin(1.137 * t));
    for (const q of [-1, 1]) {
      const leg = q < 0 ? 4 : 5,
        arm = q < 0 ? 2 : 3;
      turn(leg, 0, q * 0.134, q * 0.037, leg);
      turn(leg + 2, 0, 0, 0, leg);
      turn(arm, -0.231 + 0.049 * sin(t * 1.73 + q), q * 0.057, q * 0.096);
      turn(q < 0 ? 8 : 10, 0.079 + 0.072 * sin(t * 1.73 + q - 0.63), 0, -0.36 * q, arm);
    }
    turn(9);
    return;
  }
  // Knees, shoulders and turning head answer one another. The loose white
  // cuffs sweep outwards, and a single foot takes the weight at a time.
  const stamp = (role === 'bongsan' ? 3.08 : 2.47) * t + (partner ? PI : 0.12);
  const rock = sin(stamp * 0.5);
  turn(0, 0.128 + 0.121 * cos(stamp), rock * 0.31, rock * 0.132);
  turn(1, 0.113 * sin(stamp - 0.7), 0.373 * cos(stamp * 0.5) + glance * 0.43, -rock * 0.167);
  for (const q of [-1, 1]) {
    const k = q < 0 ? 4 : 5;
    const lift = Math.max(0, q * rock);
    const arm = sin(stamp + q * 1.18);
    turn(k, -0.584 * lift - 0.024, 0.12 * q, 0.043 * q, k);
    turn(k + 2, 0.79 * lift + 0.022, 0, 0, k);
    turn(
      q < 0 ? 2 : 3,
      -0.451 + arm * 0.857,
      q * (0.474 + 0.356 * rock),
      q * (0.737 + 0.329 * cos(stamp * 0.5 + q * 0.65))
    );
    const sweep = sin(stamp - 0.723 + q * 1.18);
    turn(
      q < 0 ? 8 : 10,
      0.263 * (sweep - arm),
      q * 0.22 * sin(stamp - 0.891),
      q * (0.368 * sweep - 0.223),
      q < 0 ? 2 : 3
    );
  }
  turn(9, 0.055, 0.161 * rock, 0);
}

function workingPose(turn, f, t, speed, look, pitch, conversation) {
  const { actor } = f,
    { job } = actor;
  const dx = actor.x - f.home.x,
    dz = actor.z - f.home.z;
  const atEnd = f.end && Math.hypot(f.end.x - actor.x, f.end.z - actor.z) < 0.09;
  // Open street routes have no workbench to face at the turnaround.
  const duty = (atEnd ? f.end.heading : actor.heading) ?? f.yaw;
  const bend = 1 - speed;
  const stationed = atEnd || Math.hypot(dx, dz) < 0.09;
  const active = stationed ? bend * Math.max(0, cos(duty - f.yaw)) ** 5 : 0;
  const w = active * (conversation ? 0.13 : atEnd ? 0.47 : 1);
  const beat = sin(t * 2.93),
    wave = sin(t * 1.44),
    slow = sin(t * 0.785);
  const tap = job === 'stone' || job === 'inkstone' || job === 'mask';
  const water = job === 'paper' || job === 'grain' || job === 'salt' || job === 'tea';
  const painting = ['paint', 'fan', 'round', 'ledger', 'stars', 'shell', 'lacquer'].includes(job);
  const loom = job === 'loom' || job === 'hemp' || job === 'silk';
  const dip = tap ? 0.5 + 0.5 * beat : water ? 0.5 + 0.5 * wave : 0.5 + 0.5 * slow;
  const gait = cos(f.gait) * speed;
  const focus = look ? Math.max(0.15, 1 - Math.abs(look)) : 1;
  const bow = (actor.art === 4 ? 0.025 + 0.041 * dip : 0.124 + (water ? 0.14 : 0.084) * dip) * w;
  turn(0, bow + 0.024, wave * (water ? 0.124 : 0.043) * w + gait * 0.082, slow * 0.024);
  turn(1, pitch + (actor.art === 4 ? 0.042 : 0.21) * w * focus, look * 0.76 + slow * 0.124, beat * 0.037);
  const right = 0.108 * gait + 0.023 * slow;
  const left = -0.102 * gait + 0.021 * wave;
  if (water) {
    const tilt = (-0.182 + 0.478 * dip) * w + 0.05 * slow;
    turn(2, tilt);
    turn(3, tilt);
  } else if (tap) {
    turn(2, left + (-0.81 + 0.935 * dip) * w, 0.271 * w, 0);
    turn(3, right + 0.042 * w, -0.067 * w, 0);
  } else if (painting) {
    turn(2, left + (0.064 * wave - 0.081) * w, (0.28 + 0.327 * sin(1.79 * t)) * w, beat * 0.057);
    turn(3, right + 0.083 * w, -0.141 * w, 0);
  } else if (loom) {
    turn(2, left + (0.085 + 0.131 * beat) * w, (0.308 + 0.499 * wave) * w, -0.041);
    turn(3, right + 0.036 * w, -0.122 * w, -0.123 * beat);
  } else if (job === 'type' || job === 'print') {
    turn(2, left + (0.045 + 0.074 * wave) * w, (0.265 + 0.319 * beat) * w, 0);
    turn(3, right + 0.083 * w, -0.167 * w, 0);
  } else if (job === 'pot') {
    turn(2, left + (0.099 + 0.116 * wave) * w, 0.096 * w, 0.079 * beat);
    turn(3, right + (0.037 + 0.137 * wave) * w, -0.129 * w, 0);
  } else if (['fish', 'net', 'kelp', 'light'].includes(job)) {
    turn(2, left + (-0.56 + 0.416 * beat) * w, 0.121 * wave * w, 0);
    turn(3, right - 0.309 * w, -0.162 * w, 0.199 * beat);
  } else {
    turn(2, left + (-0.211 + 0.29 * beat) * w, (0.15 + 0.18 * wave) * w, 0);
    turn(3, right + (-0.168 - 0.191 * wave) * w, -0.131 * w, 0);
  }
  turn(8);
}

// A short closure folds the ink line over the pupil. Two tiny joints
// inherit the neck, so the brush strokes stay on the face in profile.
function expression(f, time, talking = 0, still = false) {
  const m = f.bones,
    phase = f.phase;
  const period = 3.167 + 0.28 * phase;
  const blink = still ? 0 : Math.max(0, 1 - Math.abs(((time + phase * 0.831) % period) - 0.51) * 8.271);
  const speech = talking > 0 ? Math.max(0, Math.min(1, talking * 5, (3.719 - talking) * 3)) : 0;
  const syllable =
    speech *
    Math.max(0, sin(talking * 19.8 + 0.68 * sin(7.438 * talking)) + 0.33) *
    (0.78 + 0.22 * cos(13 * talking));
  // Scale about the lower lid and the upper lip, rather than the neck.
  const fold = (k, r, z) => {
    m[k].makeScale(1, r, 1);
    m[k].setPosition(0, pivots[k][1] * (1 - r), z);
    m[k].premultiply(m[1]);
  };
  fold(11, 1 - blink * 0.891, blink * 0.0007);
  fold(12, 1 + 0.849 * syllable, 0.00157 * syllable);
}

function pose(f, gait, time, speed, look, pitch, near, conversation = false) {
  const { bones, actor } = f,
    i = actor.art;
  const dancing = actor.job === 'bongsan' || actor.job === 'sandae';
  function turn(k, x = 0, y = 0, z = 0, parent = 0) {
    const [u, v, w] =
      dancing && (k === 8 || k === 10)
        ? cuffs[k === 8 ? 0 : 1]
        : k === 8 && actor.parcel
          ? pivots[2]
          : pivots[k];
    const m = bones[k].makeRotationFromEuler(rotation.set(x, y, z, 'YXZ'));
    m.premultiply(delta.makeTranslation(u, v, w));
    m.multiply(delta.makeTranslation(-u, -v, -w));
    if (k !== parent) m.premultiply(bones[parent]);
  }
  const breath = sin(time * 1.85);
  const relaxed = 1 - speed;
  const gesture = sin(time * (i === 7 ? 3.63 : i === 9 ? 3.23 : 1.38));
  const work = relaxed * (near ? 0.6 : 1);
  const walk = cos(gait) * speed;
  if (dancing) return dance(turn, time, actor.job, actor.variant, look, pitch, conversation);
  const lift = sin(time * 1.12);
  if(actor.job==='forge'){
    const strike=f.effort??0;
    turn(0,.217-.21*strike,-.058);
    turn(1,.217+.067*strike,look*.33);
    turn(2,.38-1.31*strike,.2,-.09*strike);
    turn(3,.139,-.227);
  }else if(actor.job==='student'){
    const dip=f.effort??0;
    turn(0,.172+.095*dip);
    turn(1,.153+.056*dip,look*.34);
    turn(2,.16*dip,.1+.24*dip);
    turn(3,.07,-.15);
  }else if(actor.job==='give'){
    const stretch=f.effort??0;
    turn(0,.167*stretch);
    turn(1,.169-.121*stretch,look*.25);
    turn(2,-.051-.314*stretch,.162);
    turn(3,-.016-.264*stretch,-.162);
  }else if(actor.job==='carry'){
    turn(0,.016+.022*walk);
    turn(1,.064,look*.45);
    turn(2,.037*walk);
    turn(3,.21*walk-.24*(f.effort??0),0,-.104);
  }else if(actor.job==='circle'){
    turn(0,.019*sin(time*1.9));
    turn(1,.041,-.381+.073*gesture);
    turn(2,.013);turn(3,.013);
  }else if(actor.job==='whip'||actor.job==='rinse'){
    const beat=Math.sin(time*(actor.job==='whip'?3.4:4.32));
    turn(0,.162+.1*beat,.17*lift);
    turn(1,.17-.09*beat,look*.45);
    turn(2,-.28+beat*.63,.21);
    turn(3,.14*walk,-.19,.08);
  }else if(actor.job==='parent'||actor.job==='child'||actor.job==='sort'||actor.job==='sew'){
    const fold=actor.job==='sew'||actor.job==='sort';
    const chat=f.voice?sin(time*6):0;
    turn(0,fold?.133+.064*gesture:.025+.035*chat,gesture*.094);
    turn(1,fold?.213+.04*chat:actor.job==='parent'?.28:-.145+chat*.058,look*.32+lift*.19);
    turn(2,fold?-.18+.216*sin(time*3.397):-.03-.32*Math.max(0,chat)-.61*(f.effort??0),fold?.25:.1);
    turn(3,fold?-.05+.118*lift:-.11+.118*lift,fold?-.17:-.06);
  }else if(actor.job==='ssireum'){
    turn(0,.083+.037*sin(time*2.3),0,.044*cos(time*2.3));
    turn(1,-.21,.17*sin(time*3.1),0);
    turn(2,-.089,.032,.09);
    turn(3,.071,-.055,-.085);
  }else if(actor.job==='march'||actor.job==='cheer'){
    const cheer = actor.cheer ?? 0;
    turn(0,.025,walk*.072);
    turn(1,-.18*cheer,look*.27);
    turn(2,actor.job==='march'?-.16-.21*cheer:walk*.23-cheer*2.55,.03,.14*cheer);
    turn(3,-walk*.23-cheer*2.48,0,-.39*cheer);
  }else if(actor.job==='drummer'){
    turn(0,.04+.05*gesture);
    turn(1,-.05+gesture*.08);
    turn(2,.61*sin(time*6)-.25);
    turn(3,.06,-.03,.05);
  }else if (actor.job === 'lamp') {
    turn(0, 0.014 + 0.011 * breath, walk * 0.066, 0.02 * walk);
    turn(1, pitch + 0.019 * breath, look * 0.83 + 0.053 * lift);
    turn(2, walk * -0.087 + 0.036 * lift, -0.032 * gesture, -0.016 * walk);
    turn(3, walk * 0.28 + 0.061 * gesture, 0.011 * breath, 0.041 * lift);
    turn(8);
  } else if (actor.job) workingPose(turn, f, time, speed, look, pitch, conversation);
  else {
    const bends = i === 7 || i === 15 || i === 11;
    const handling = actor.reached
      ? Math.max(0, Math.min(1, (f.wait - 0.24) * 2, (f.callDuration - f.wait) * 1.3)) * relaxed
      : 0;
    const nod = f.nod > 0 ? .104 * sin(PI*f.nod/1.3) : 0;
    const wash = actor.visiting==='well' ? handling * (.5+.5*sin(time*3.82)) : 0;
    const offer = handling * 0.5 * (1 + sin(time * 1.714));
    const bow =
      actor.visits && f.greeting > 0
        ? 0.136 * Math.sin(Math.PI * Math.max(0, Math.min(1, 1.726 - f.greeting)))
        : 0;
    const concentration =
      actor.visiting === 'light'
        ? -0.12
        : actor.visiting === 'tea'
          ? 0.14
          : actor.visiting === 'stall' || actor.visiting === 'well'
            ? 0.108
            : 0;
    turn(
      0,
      0.015 + nod + wash*.17 + bow + 0.074 * offer + 0.011 * breath + (bends ? 0.074 * (1 - gesture) * work : 0),
      walk * 0.067 + sin(0.513 * time) * 0.027,
      0.016 * walk
    );
    turn(
      1,
      pitch + nod*.44 + bow * 0.56 + concentration * handling + 0.031 * breath + (bends ? 0.12 * work : 0),
      look * 0.84 + 0.093 * endedLook(time, look),
      0.036 * sin(0.796 * time)
    );
    const fan = [1, 3, 18].includes(i);
    const p = sin(time * 2.713 + 0.23);

    const basket = [0, 5, 6, 10, 13, 15, 19].includes(i);
    const swaying = [2, 8, 17].includes(i);
    const raised = fan
      ? (0.19 * p - 0.066) * work
      : i === 21 || i === 22
        ? 0.104 * lift
        : i === 12
          ? 0.184 * walk
          : i === 8
            ? 0.011
            : walk * 0.071;
    // The handles and both forearms move about the same shoulder axis
    // to keep the basket level and the carried objects inside it.
    const carrying = -.41*wash + 0.057 * lift - (actor.parcel ? 0.231 : 0.058) * offer;
    turn(3, basket ? carrying : raised - .32*wash, fan ? 0.092 * p * work : 0, basket ? 0 : 0.023 * lift);
    turn(8, basket ? carrying : 0, 0, i === 20 ? 0.037 * lift : 0);
    const pounding = i === 7 || i === 16 || i === 23;
    const write = i === 14 || i === 9;
    turn(
      2,
      basket
        ? carrying
        : pounding
          ? (0.097 + gesture * 0.61) * work
          : write
            ? 0.084 * gesture * work
            : -0.11 * walk - .32*wash,
      write ? -0.277 * gesture * work : i === 4 ? 0.088 * lift : 0,
      swaying ? 0 : write ? -0.126 * gesture * work : -0.018 * lift
    );
  }
  // Almost constant backward travel of the stance leg near mid-stride.
  const reach = Math.min(.335, 1.27 / ((f.stride || 6.36) * f.mesh.scale.y * .796));
  const swing = reach * walk * (.79 + .21 * walk * walk);
  for (const d of [-1, 1]) {
    const k = d === -1 ? 4 : 5;
    const knee = Math.max(0, d * sin(gait)) * speed;
    if(actor.job==='equestrian'){
      turn(k,-.76,0,.381*d,k);
      turn(k+2,.95,0,0,k);
      continue;
    }
    turn(k, d * swing - 0.189 * knee, 0, -d * 0.019, k);
    turn(k + 2, 0.464 * knee, 0, 0, k);
  }
  turn(9, 0.012 * breath + 0.042 * walk, 0.051 * walk, -0.013 * walk);
  turn(10, 0, 0.087 * lift, 0);
}

function endedLook(t, a) {
  return sin(t * 0.726) * Math.max(0, 1 - Math.abs(a));
}

function groundHeight(town, actor) {
  return town.elevation(actor) + (actor.platform ?? 0) + 0.007;
}

// Measure the lower heel or toe in the current pose. The correction lasts
// exactly as long as the shin matrices, even when the route advances faster.
function shoeLift(f) {
  if (!f.walk) return 0;
  let low = Infinity;
  for (let k = 6; k <= 7; k++) {
    const a = f.bones[k].elements;
    low = Math.min(
      low,
      a[1] * (k === 6 ? -0.1 : 0.1) + a[5] * 0.004 + Math.min(a[9] * -0.097, a[9] * 0.187) + a[13]
    );
  }
  return f.mesh.scale.y * (0.004 - low);
}

export function drawActor(s, actor) {
  const { x, z, art, night = false, kind } = actor;
  const { town, painting } = s;
  if (!painting.reassemble && (kind === 'shop' || kind === 'guide')) s.block(x, z, 0.396, 0.34);
  if (painting.survey) return;
  const index = town.figures.length;
  // Only the distant outfit is made eagerly. The detailed one is fitted on approach.
  const mesh = new THREE.Mesh(
    distantCostume(art, actor.variant, actor.job, actor.parcel, actor.features, actor.cut),
    painting.figment?.[+night] ?? painting.ink
  );
  mesh.position.set(x, groundHeight(town, actor), z);
  mesh.scale.setScalar(scales[art] * (actor.scale ?? 1));
  mesh.userData = { night, actor: art, dayOnly:actor.dayOnly };
  if (actor.kind === 'wayfarer') Object.assign(mesh.userData, { road: actor.road, wayside: true });
  const phase = (index * 6.854 + town.stop.number * 0.471) % TAU;
  const home = { x, z };
  const yaw =
    kind === 'guide'
      ? Math.atan2(town.start.x - x, town.start.z - z)
      : (actor.heading ?? (kind === 'shop' || Math.abs(x) > 3 ? (x > 0 ? -1 : 1) * 1.228 : phase - PI));
  const f = {
    mesh,
    far: mesh.geometry,
    actor,
    bones: pivots.map(() => new THREE.Matrix4()),
    phase,
    home,
    yaw,
    walk: 0,
    wait: index % 4 === 1 ? 1.5 : 0,
    target: 0,
    pace: 0.668 + 0.28 * (1 + sin(phase * 3)) * 0.5,
    gait: phase,
    shoeLift: 0,
    lastPose: -1,
    last: 0,
    turn: 0
  };
  mesh.onBeforeRender = (_renderer, _scene, _camera, _geometry, material) => {
    if (!material.uniforms.bones) return;
    material.uniforms.bones.value = f.bones;
    material.uniformsNeedUpdate = true;
  };
  f.far.computeBoundingBox();
  mesh.userData.baseMesh = f.far;
  mesh.rotation.y = yaw;
  pose(f, 0, phase, 0, 0, 0, false);
  expression(f, phase, 0, true);
  painting.scene.add(mesh);
  s.figures.push(f);
}

// Give each passer-by a small beat along a real, unobstructed street. Keep
// map hosts and sellers at the places where their services are signposted.
function canWalk(town, start, end) {
  const n = Math.ceil(Math.hypot(end.x - start.x, end.z - start.z) / 0.18);
  if (n === 0) return false;
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      x = start.x + (end.x - start.x) * t,
      z = start.z + (end.z - start.z) * t;
    if (!clearAt(town, x, z, 0.352)) return false;
  }
  return true;
}
function errand(town, f) {
  const { home, actor, phase } = f;
  if (actor.platform || (actor.kind !== 'neighbour' && actor.kind !== 'wayfarer')) return null;
  const { x, z } = home;
  if (actor.beat && canWalk(town, home, actor.beat)) return actor.beat;
  const radius = [7, 8, 9, 5, 5, 5, 6, 3, 12, 4, 9, 7, 5, 4, 6, 4][actor.art];
  let end = null,
    score = -1;
  for (let k = 0; k < 12; k++) {
    const angle = (k * PI) / 6;
    const sx = sin(angle),
      sz = cos(angle);
    let length = 0;
    for (let d = 0.327; d <= radius; d += 0.327) {
      const u = x + sx * d,
        v = z + sz * d;
      if (
        !clearAt(town, u, v, 0.393) ||
        (town.water &&
          u < (town.shoreX ?? Infinity) &&
          v > town.water[0] &&
          v < town.water[1] &&
          !town.crossings.some(([a, c, b, e]) => u > a + 0.33 && u < b - 0.33 && v > c && v < e))
      )
        break;
      length = d;
    }
    const rank = length * (1 + 0.33 * cos(phase - k)) * (k % 3 === 0 ? 1.2 : 1);
    if (length > 1.25 && rank > score) {
      end = { x: x + sx * length, z: z + sz * length };
      score = rank;
    }
  }
  return end;
}

export function beginDay(town, painting, eye = town.start) {
  const b = new InkBatch();
  for (const f of town.figures) {
    if (f.actor.visits) setVisit(f, 0);
    else f.end = errand(town, f);
    if (f.end) {
      const face = f.end.points?.[1] ?? f.end;
      f.yaw = f.mesh.rotation.y = Math.atan2(face.x - f.home.x, face.z - f.home.z);
      f.wait = f.actor.art === 7 ? 3.7 : f.phase * 0.77;
      if (f.actor.visits) f.pace = 0.846 + 0.207 * (0.5 + 0.5 * sin(f.phase * 4));
      if (f.actor.beat === f.end && f.actor.heading != null) {
        f.wait = (f.actor.job ? 9.23 : f.actor.kind === 'wayfarer' ? 4.73 : 1.18) + f.phase * 0.71;
        f.yaw = f.mesh.rotation.y = f.actor.heading;
      }
    }
    quicken(f);
    if(f.actor.urgent || (f.actor.thread==='inn'&&town.inn?.step==='battle')) {
      f.wait=f.phase*.19;
      f.pace=f.actor.urgent?2.1:1.61;
    }
    if (f.actor.night||f.actor.dayOnly) continue;
    f.shadowStart = b.count * 3;
    b.flat(0, 0, 0, 1.47, 0.87, '3f3329', 'shade', 0.46);
    b.flat(0, 0, 0, 0.87, 0.49, '241b15', 'shade', 0.7);
  }
  if (!b.count) return;
  const shade = painting.add(b, true);
  shade.frustumCulled = false;
  town.footprints = shade;
  const pos = shade.geometry.attributes.position;
  pos.setUsage(THREE.DynamicDrawUsage);
  town.printTemplate = pos.array.slice();
  residents(town, eye, { time: 0, night: 1 }, 0, true);
}

function putFeet(town, f, ground) {
  const attr = town.footprints.geometry.attributes.position;
  const { x, z } = f.mesh.position,
    j = f.shadowStart;
  const source = town.printTemplate;
  for (let i = j; i < j + 24; i += 3) {
    attr.array[i] = source[i] + x;
    attr.array[i + 1] =
      f.actor.kind === 'wayfarer' || (town.trail && x < -21) || (f.actor.visits && town.water)
        ? town.elevation({ x: x + source[i], z: z + source[i + 2] }) + 0.034
        : ground + 0.021;
    attr.array[i + 2] = source[i + 2] + z;
  }
}

const clamp = (x, w) => Math.max(-w, Math.min(w, x));
const diff = (a) => Math.atan2(sin(a), cos(a));

function step(town, f, dt, player, distance) {
  const { actor, home, end } = f;
  const dest = f.target ? home : end;
  const dx = dest.x - actor.x,
    dz = dest.z - actor.z;
  const remaining = Math.hypot(dx, dz);
  let advance = 0;
  f.wait = Math.max(0, f.wait - dt);
  if (f.wait > 0 && end === actor.beat) {
    const heading = f.target ? end.heading : actor.heading;
    if (heading != null) f.yaw += clamp(diff(heading - f.yaw), dt * 1.726);
  }
  if (distance >= (actor.job ? 1.87 : 1.52) && f.wait <= 0) {
    const angle = diff(Math.atan2(dx, dz) - f.yaw);
    f.yaw += clamp(angle, dt * 2.18);
    if (Math.abs(angle) < 0.65 && remaining > 0.025) {
      const length = Math.min(remaining, dt * f.pace * (f.hurry ?? 1));
      const x = actor.x + (dx * length) / remaining,
        z = actor.z + (dz * length) / remaining;
      const blocked = town.figures.some((other) => {
        if (other === f || other.actor.night || other.actor.patrol) return false;
        const u = x - other.actor.x,
          v = z - other.actor.z;
        return u * u + v * v < 0.486 && u * dx + v * dz < 0;
      });
      if (blocked) {
        f.stuck = (f.stuck ?? 0) + dt;
        if (f.stuck > 0.71 + f.phase * 0.186) {
          f.wait = 0.644;
          f.stuck = 0;
          f.target ^= 1;
        }
      } else {
        f.stuck = 0;
        actor.x = x;
        actor.z = z;
        advance = length;
        f.gait += length * (f.stride ?? 6.36);
      }
    } else if (remaining <= 0.025) {
      f.target ^= 1;
      f.wait = actor.job
        ? (f.target ? 4.22 : 11.21) + 0.49 * f.phase
        : (1.88 + 0.41 * f.phase) * (actor.art === 7 || actor.art === 14 ? 1.57 : 1);
    }
  }
  f.walk += ((advance > 0 ? 1 : 0) - f.walk) * (1 - Math.exp(-9 * dt));
  if (f.walk < 0.009) f.walk = 0;
  return advance;
}

export function residents(town, player, state, dt, force = false) {
  const time = state.peopleTime ?? state.time;
  const eye = town.elevation(player) + 1.605;
  const facingX = sin(player.yaw), facingZ = cos(player.yaw);
  let changed = false,
    feet = false;
  for (const f of town.figures) {
    const { actor: a, mesh } = f;
    if ((a.night && state.night < 0.29)||(a.dayOnly&&state.night>.31)) continue;
    // The first visit may start at dusk, including with reduced motion.
    if (a.visits && !f.begun && state.dusk != null) {
      setVisit(f, planOfDay(state));
      f.begun = true;
    }
    const dx = player.x - a.x,
      dz = player.z - a.z;
    const squared = dx * dx + dz * dz;
    if (!force && squared > 34 * 34 && !a.patrol && !f.detail) continue;
    const distance = Math.sqrt(squared);
    const close = distance < (mesh.geometry === f.far ? 7.75 : 9.35);
    if (close && mesh.geometry === f.far) {
      f.detail = costume(a.art, a.variant, a.job, a.parcel, a.features, a.cut);
      f.detail.computeBoundingBox();
      mesh.geometry = f.detail;
    } else if (!close && f.detail) {
      f.detail.dispose();
      f.detail = null;
      mesh.geometry = f.far;
    }
    if (!force && distance > 34 && !a.patrol) continue;
    const lapse = time - f.lastPose;
    const visible =
      force || distance < 2.4 || -dx * facingX + dz * facingZ > -0.19 * distance;
    if(state.living && dt>0 && distance<28) manners(town,f,time,dt);
    const cover = state.living && dt>0 ? shelterStep(town,f,state,dt,player) : null;
    const moved = cover ?? (a.patrol
      ? walkWithLamp(town, f, dt, player, distance)
      : f.end &&
        dt > 0 &&
        (a.visits ? dailyStep(town, f, state, dt, player) : step(town, f, dt, player, distance)));
    const poseInterval = distance < 5 ? 1 / 31 : distance < 13 ? 0.065 : 0.146;
    const updatePose = force || (visible && lapse >= poseInterval);
    if (!moved && !updatePose) continue;
    const ground = groundHeight(town, a);
    if (moved) mesh.position.set(a.x, ground + f.shoeLift, a.z);
    if ((moved || force) && f.shadowStart != null) {
      putFeet(town, f, ground);
      feet = true;
    }
    if (!updatePose) {
      if (a.patrol) {
        // Keep illumination registered to the hand even outside the view.
        town.movingLamp[0] = a.x + f.handX;
        town.movingLamp[1] = mesh.position.y + f.handY;
        town.movingLamp[2] = a.z + f.handZ;
      }
      continue;
    }
    const working = f.walk < 0.04;
    const near = distance < (a.job ? 2.285 : f.end ? 1.69 : a.kind === 'guide' ? 5.7 : 3.84);
    const face = diff(Math.atan2(dx, dz) - f.yaw);
    // A visitor can circle someone and get a genuine rear and profile view.
    // Only the face follows a nearby traveller, within a human neck's range.
    const look = near && working && Math.abs(face) < 1.81 ? clamp(face, 0.734) : 0;
    f.turn += (look - f.turn) * (force ? 1 : 1 - Math.exp(-3.1 * lapse));
    const t = a.job === 'bongsan' || a.job === 'sandae' ? time : time + f.phase;
    mesh.rotation.y = f.yaw + (working ? 0.053 * sin(0.81 * t) : 0);
    mesh.position.y = ground + (a.night ? 0.02 * (1 + sin(1.72 * t)) : 0);
    pose(
      f,
      f.gait,
      t,
      f.walk,
      f.turn,
      near && Math.abs(face) < 1.81
        ? clamp(Math.atan2(mesh.position.y + 1.51 * mesh.scale.y - eye, distance + 0.18), 0.262)
        : 0.01,
      near
    );
    f.shoeLift = shoeLift(f);
    mesh.position.y += f.shoeLift;
    expression(f, t, f.voice || 0, dt === 0 && force && !f.voice);
    if (a.patrol) {
      const loc = lampCenter
        .set(-0.345, 0.947, 0.346)
        .applyMatrix4(f.bones[2])
        .multiplyScalar(mesh.scale.x)
        .applyQuaternion(mesh.quaternion);
      f.handX = loc.x;
      f.handY = loc.y;
      f.handZ = loc.z;
      const light = (town.movingLamp ??= [0, 0, 0, 0.171]);
      light[0] = a.x + loc.x;
      light[1] = mesh.position.y + loc.y;
      light[2] = a.z + loc.z;
    }
    f.lastPose = time;
    changed = true;
  }
  if (feet) town.footprints.geometry.attributes.position.needsUpdate = true;
  return changed;
}

// Only the speaker moves while a scroll is open. Never advance their
// route, goods, trading state or home position in the background.
export function speak(f, player, eye, elapsed, speech) {
  const { mesh, actor } = f;
  // The greeting pose replaces the walking legs with two planted feet.
  mesh.position.y -= f.shoeLift;
  f.shoeLift = 0;
  const dx = player.x - actor.x,
    dz = player.z - actor.z;
  const height = mesh.position.y + 1.51 * mesh.scale.y;
  const desired = Math.atan2(dx, dz);
  const facing = diff(desired - f.yaw);
  const waiting = elapsed === 0 || elapsed > 0.982;
  const nod = waiting ? 0 : 0.114 * sin((PI * elapsed) / 0.982) ** 2;
  const reply = speech > 0 ? Math.max(0, 1 - speech * 0.247) : 0;
  const now = elapsed + f.phase;
  const glance = clamp(facing, 0.363);
  const head =
    clamp(Math.atan2(height - eye, Math.hypot(dx, dz)), 0.38) + nod + 0.029 * reply * sin(speech * 7);
  const turn = desired - glance * 0.76;
  const still = elapsed === 0;
  const sweep = still ? 1 : Math.min(1, 0.423 + elapsed * 1.36);
  mesh.rotation.y = f.yaw + diff(turn - f.yaw) * (sweep * (2 - sweep));
  // Let a craftsperson look up, keeping both tools at their normal pivots.
  pose(f, f.gait, now, 0, glance, head, true, true);
  expression(f, now, speech, still);
}
export function part(f) {
  f.mesh.rotation.y = f.yaw;
  f.lastPose = -1;
}
