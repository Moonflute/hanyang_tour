import { route } from '../life/roads.js';
import { historyScene } from '../life/events.js';
import { battle } from './land.js';
import { waterBattle } from './sea.js';
import { civic } from './town.js';
import { ink } from './ink.js';
import { fieldByKey } from './catalog.js';
import { walk } from '../town.js';

const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
// All choreography, including impacts and the flag wind, is a function of
// absolute time. Scrubbing never starts timers or creates extra meshes.
export function fieldScene(painting, key) {
  const info = fieldByKey.get(key);
  if (!info) throw new Error('Unknown scene');
  if (info.kind === 'existing') {
    const event = historyScene(painting, key);
    event.info = info;
    event.duration = key === 'hwaseong' ? 137.7 / 1.38 : key === 'envoy' ? 27 : 18.28;
    if (key !== 'hwaseong') {
      const tram = key === 'streetcar';
      const spots = tram
        ? [
            ['종로 거리', event.start],
            ['정류장', { x: 8, z: 4.57, yaw: -0.89, pitch: -0.04 }],
            ['선로 옆', { x: 12, z: 2.68, yaw: -1.39, pitch: 0.012 }]
          ]
        : [
            ['부두', event.start],
            ['방파제', { x: -4.3, z: 3.72, yaw: 0.45, pitch: 0.07 }]
          ];
      event.chapters = spots.map(([name]) => name);
      event.jump = (i, p) => {
        event.index = i;
        Object.assign(p, spots[i][1]);
        event.place(p);
      };
      event.index = 0;
    }
    event.speed = 1;
    event.seek = (t, p) => {
      t = clamp(t, 0, event.duration);
      if (key === 'hwaseong') event.timeline(t, p);
      else {
        event.elapsed = t;
        event.place(p);
      }
      event.active = t < event.duration;
    };
    event.reset = (p) => {
      if (key === 'hwaseong') event.jump(0, p);
      else {
        event.jump(0, p);
        event.seek(0, p);
      }
    };
    return event;
  }
  const trip = route(painting, key, info.year, -1, 1, 6, null, 0, true);
  trip.dense = !painting.paper && !painting.display?.slow;
  const capacity = info.kind === 'navy' ? 1000 : ['field', 'siege'].includes(info.kind) ? 520 : 112;
  trip.fx = ink(painting, capacity);
  trip.capacity = capacity;
  const play =
    info.kind === 'navy'
      ? waterBattle(trip, info)
      : ['field', 'siege'].includes(info.kind)
        ? battle(trip, info)
        : civic(trip, info);
  const { views, stages } = play;
  const length = 36;
  Object.assign(trip, {
    info,
    war: !!play.war,
    title: info.title,
    label: info.year + ' · ' + info.title,
    season: play.season ?? 'spring',
    hour: play.hour ?? 'day',
    verse: info.verse,
    notes: info.when + ' · ' + info.story,
    start: { ...views[0][1] },
    chapters: views.map((v) => v[0]),
    duration: length,
    speed: 1,
    active: true,
    secondary: '현장 해설',
    index: 0,
    elapsed: 0,
    setView(i) {
      this.index = i;
      this.lift = views[i][2] ?? 0;
      play.setView?.(i);
    },
    jump(i, p) {
      this.drawnAt = null;
      this.setView(i);
      Object.assign(p, views[i][1]);
      this.place(p);
    },
    seek(t, p) {
      this.elapsed = clamp(t, 0, length);
      if (this.elapsed === length) this.active = false;
      this.place(p);
    },
    reset(p) {
      this.elapsed = 0;
      this.active = true;
      this.jump(0, p);
    },
    action(which, p, show) {
      if (which) return show();
      if (this.elapsed >= length) return this.reset(p);
      this.active = !this.active;
      this.place(p);
    },
    step(dt, p, dx, dz) {
      if (this.active) {
        this.elapsed = Math.min(length, this.elapsed + dt);
        if (this.elapsed >= length) this.active = false;
      }
      const [l, r, lo, hi] = this.bounds;
      walk(p, dx, dz, this.world.blocks);
      p.x = clamp(p.x, l, r);
      p.z = clamp(p.z, lo, hi);
    },
    place(p) {
      const t = this.elapsed;
      // Free look while paused only needs fresh ribbons when the camera turns.
      this.primary = t >= length ? '다시 보기' : this.active ? '멈춰 보기' : '이어 보기';
      if (
        this.drawnAt === t &&
        this.drawnYaw === p.yaw &&
        this.drawnIndex === this.index &&
        this.drawnDense === this.dense
      )
        return;
      this.drawnAt = t;
      this.drawnYaw = p.yaw;
      this.drawnIndex = this.index;
      this.drawnDense = this.dense;
      this.phase = stages[t < 6 ? 0 : t < 16 ? 1 : t < 28 ? 2 : 3];
      this.fx.begin(p);
      play.animate(t, p);
      this.used = this.fx.end();
    }
  });
  trip.setView(0);
  return trip;
}
