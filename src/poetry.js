import { advance, branch } from './world/connections.js';
import { localVerses, occasions, poemById, roadLines } from './verses.js';

// The player is never stopped by writing. Keep a single pending scene,
// replace it when the weather changes and leave long stretches of silence.
const roads = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
const temples = {hapcheon:'vents',pyeongchang:'chimes',myohyang:'manse'};
const specialPlaces = new Set([
  ...Object.values(temples),
  'palace',
  'garden',
  'pass',
  'crossing',
  'gallery',
  'courtyard',
  'dance',
  'lion',
  'sheet',
  'thread',
  'hands',
  ...Object.keys(roadLines).map(k=>'way'+k),
  ...roads,
  ...roads.map((_,i)=>'path'+i)
]);
const tiedToScene = new Set(['bridge', 'market', 'river', 'sea', ...specialPlaces]);
function placeAt(town, { x, z }) {
  if(town.trail && x<-33 && z<20)return town.stop.id==='bongsan'?'lion':'path'+town.stop.province;
  if (z > 24) {
    const road = branch(town, { x, z });
    if (road) {
      const d = advance(road, { x, z });
      if (road.water) return 'crossing';
      if(d>=54&&Object.hasOwn(roadLines,road.kind))return 'way'+road.kind;
      if (d > 17 && d < 54) return roads[town.stop.province];
      return 'pass';
    }
  }
  if (town.palace && z < -62) {
    if ((x < -15 && z < -119) || z < -154) return 'garden';
    return 'palace';
  }
  if (town.galleryPlan) {
    const p = town.galleryPlan;
    if (Math.abs(p.x - x) < p.half && Math.abs(p.z - z) < p.d * 0.5 + 0.397) return 'gallery';
  }
  if (town.extension && x > 22.21 && z < 21.63)
    return town.extension.id === 'suwon' && Math.abs(z + 6.3) < 2.26 ? 'bridge' : temples[town.extension.id] ?? 'courtyard';
  if (town.workplace && Math.hypot(x - town.workplace.x, z - town.workplace.z) < 3.65) {
    const job = town.worker.job;
    if (job === 'bongsan' || job === 'sandae') return 'dance';
    if (['paper', 'type', 'print'].includes(job)) return 'sheet';
    if (['loom', 'mat', 'silk', 'hemp', 'sachet'].includes(job)) return 'thread';
    return 'hands';
  }
  if (town.crossings.some(([a, b, c, d]) => x >= a && x <= c && z > b && z < d)) return 'bridge';
  if (town.water && x < (town.shoreX ?? Infinity) && z > town.water[0] - 3 && z < town.water[1] + 3)
    return town.coast ? 'sea' : 'river';
  if (Math.hypot(x - town.stall.x, z - town.stall.z) < 4.3) return 'market';
  return null;
}

export function passages() {
  let stop, sky, hour, lamp, aloft, place, pending;
  let clock = 0,
    last = -100,
    since = 0;
  const spoken = new Set(),
    offsets = new Map();
  const schedule = (id, delay, limit, pause) => {
    pending = { id, time: Math.max(clock + delay, last + pause), until: clock + limit };
  };
  function reset() {
    pending = null;
    since = clock;
  }
  return {
    reset,
    check(dt, town, player, state, scene, enabled) {
      clock += Math.min(0.75, dt);
      const here = placeAt(town, player),
        at = town.stop.id;
      const arrived = at !== stop;
      if (arrived) {
        reset();
        if (specialPlaces.has(here)) schedule(here, 4.8, 40, 15);
        else if (!spoken.has(at)) schedule(at, 4.8, 40, 15);
      } else if (state.tea) {
        schedule('tea', 1.6, 24, 14);
      } else if (aloft !== state.aloft && state.aloft) {
        schedule('flight', 1.7, 24, 14);
      } else if (sky !== scene.sky || hour !== scene.hour) {
        schedule(scene.sky === 'clear' ? scene.hour : scene.sky, 3, 30, 20);
      } else if (!lamp && state.lamp && scene.hour === 'night' && !pending) {
        schedule('lamp', 1.35, 24, 18);
      } else if (here && here !== place && !pending && clock - last > 24 && clock - since > 7) {
        schedule(here, 0.68, 11, 27);
      }
      if (state.tea) delete state.tea;
      stop = at;
      sky = scene.sky;
      hour = scene.hour;
      lamp = state.lamp;
      aloft = state.aloft;
      place = here;
      if (!enabled) {
        reset();
        return;
      }
      if (
        pending &&
        (clock > pending.until ||
          (pending.id === 'flight' && !aloft) ||
          (pending.id === 'lamp' && !lamp) ||
          (tiedToScene.has(pending.id) && pending.id !== here))
      )
        pending = null;
      if (!pending && clock - last > 62 && clock - since > 27) {
        const cue = sky === 'clear' ? hour : sky;
        const next = here && (offsets.get(here) ?? 0) < occasions[here].length ? here : cue;
        if ((offsets.get(next) ?? 0) < (occasions[next]?.length??0)) schedule(next, 3, 14, 60);
        else since = clock;
      }
      if (!pending || clock < pending.time || state.intro > 0.1 || state.magic || state.turn > 0.28) return;
      let { id } = pending;
      pending = null;
      if (!Object.hasOwn(localVerses, id)) {
        const lines = occasions[id];
        const n = offsets.get(id) ?? 0;
        if (!lines || n >= lines.length) {
          since = clock;
          return;
        }
        offsets.set(id, n + 1);
        id += '-' + n;
      }
      if (spoken.has(id)) return;
      last = clock;
      spoken.add(id);
      return id;
    }
  };
}

export function poetry(town, player, state, record, storage) {
  const element = document.querySelector('#verse');
  const enabled = document.querySelector('#verses');
  const key = 'paldo-show-verses';
  try {
    enabled.checked = storage.getItem(key) !== 'off';
  } catch {}
  const cycle = passages();
  let visited,elapsed;
  function hide() {
    if (element.hidden) return;
    element.hidden = true;
    element.replaceChildren();
  }
  enabled.onchange = () => {
    try {
      storage.setItem(key, enabled.checked ? 'on' : 'off');
    } catch {}
    if (!enabled.checked) hide();
  };
  element.onanimationend = (e) => {
    if (e.target === element) hide();
  };
  return {
    hide,
    update(dt) {
      if(visited!==town.stop.id){visited=town.stop.id;elapsed=0;hide();}
      let id,text;
      if(town.history){
        if(!enabled.checked||elapsed>6)return;
        elapsed+=dt;
        if(elapsed<=6)return;
        text=town.stop.epoch.poem;
      }else{
        id = cycle.check(dt, town, player, state, document.body.dataset, enabled.checked);
        if(!id)return;
        text = poemById(id);
      }
      if (!text) return;
      const lines = text.split('/').map((words) => {
        const s = document.createElement('span');
        s.textContent = words;
        return s;
      });
      const stamp = document.createElement('i');
      stamp.ariaHidden = 'true';
      stamp.textContent = '遊';
      element.replaceChildren(...lines, stamp);
      element.hidden = false;
      if(id)record.remember('poem:' + id);
    }
  };
}
