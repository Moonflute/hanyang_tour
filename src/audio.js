// Procedural wind, water, rainfall, birds and footfalls.
import { river, shelter, bridges } from './places.js';

export class Ambience {
  enabled = false;
  muted = false;
  constructor(state, player) {
    this.state = state;
    this.player = player;
  }
  setup() {
    const ctx = (this.context = new AudioContext());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    const noise = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate));
    const data = noise.getChannelData(0);
    for (let h = 0; h < data.length; h++) data[h] = Math.random() * 2 - 1;
    const air = ctx.createBufferSource();
    air.buffer = noise;
    air.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    const gain = ctx.createGain();
    gain.gain.value = 0.063;
    air.connect(filter).connect(gain).connect(this.master);
    const lfo = ctx.createOscillator();
    const amount = ctx.createGain();
    amount.gain.value = 260;
    lfo.frequency.value = 0.082;
    lfo.connect(amount).connect(filter.frequency);
    lfo.start();
    air.start();
    const water = (h, d, u, p) => {
      const g = ctx.createBufferSource();
      const _ = ctx.createBiquadFilter();
      const m = ctx.createGain();
      g.buffer = noise;
      g.loop = true;
      g.playbackRate.value = u;
      _.type = 'bandpass';
      _.frequency.value = h;
      _.Q.value = d;
      const f = ctx.createOscillator();
      const E = ctx.createGain();
      f.frequency.value = p;
      E.gain.value = h * 0.21;
      f.connect(E).connect(_.frequency);
      m.gain.value = 0;
      g.connect(_).connect(m).connect(this.master);
      g.start(0, Math.random());
      f.start();
      return m.gain;
    };
    this.stream = water(917, 1.23, 0.74, 0.187);
    this.spray = water(2360, 2.62, 1.21, 0.35);
    this.rain = water(3950, 0.77, 0.95, 0.131);
    this.drops = water(1470, 0.53, 1.08, 0.271);
    this.sing();
  }
  async toggle() {
    if (!this.context) {
      this.setup();
    }
    await this.context.resume();
    this.enabled = !this.enabled;
    this.fade();
    this.update(true);
  }
  update(force = false) {
    if (!this.enabled || this.muted) return;
    const time = this.context.currentTime;
    if (!force && this.changed != null && time - this.changed < 0.07) return;
    this.changed = time;
    const near = Math.max(0, 1 - Math.max(0, Math.abs(this.player.z - river.z) - river.half) / 10);
    const under = shelter(this.player);
    this.stream.setTargetAtTime(0.09 * near * near, time, 0.21);
    this.spray.setTargetAtTime(0.047 * near * near, time, 0.27);
    this.rain.setTargetAtTime(0.074 * this.state.rain * (1 - 0.85 * under), time, 0.17);
    this.drops.setTargetAtTime(0.116 * this.state.rain * (1 - 0.38 * under), time, 0.27);
  }
  pause(muted) {
    this.muted = muted;
    this.fade();
  }
  fade() {
    if (this.context) {
      this.master.gain.setTargetAtTime(
        this.enabled && !this.muted ? 0.67 : 0,
        this.context.currentTime,
        0.13
      );
    }
  }
  sing() {
    if (this.enabled && !this.muted && this.state.rain < 0.35 && this.state.night < 0.38) {
      const e = this.context;
      const t = 1560 + Math.random() * 1150;
      for (let n = 0; n < 3; n++) {
        const r = e.createOscillator();
        const s = e.createGain();
        const a = e.currentTime + 0.21 * n;
        r.frequency.setValueAtTime(t * (n === 2 ? 1.25 : 1), a);
        r.frequency.exponentialRampToValueAtTime(t * 1.37, a + 0.051);
        r.frequency.exponentialRampToValueAtTime(t * (n === 2 ? 0.81 : 1.07), a + 0.167);
        s.gain.setValueAtTime(0.0001, a);
        s.gain.exponentialRampToValueAtTime(0.017, a + 0.035);
        s.gain.exponentialRampToValueAtTime(0.0001, a + 0.172);
        r.connect(s).connect(this.master);
        r.start(a);
        r.stop(a + 0.18);
      }
    }
    setTimeout(() => this.sing(), 4000 + Math.random() * 9700);
  }
  step() {
    if (!this.enabled || this.muted) return;
    const ctx = this.context;
    const time = ctx.currentTime;
    const span = bridges.find(
      (l) => Math.abs(this.player.x - l.x) < l.half && Math.abs(this.player.z - river.z) < l.span
    );
    const wood = span?.kind === 'timber';
    const noise = ctx.createBufferSource();
    noise.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime((span ? (wood ? 650 : 2120) : 1170) + Math.random() * 520, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + (span ? 0.066 : 0.115));
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.28, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.192);
    noise.connect(filter).connect(gain).connect(this.master);
    noise.start(time, Math.random());
    noise.stop(time + 0.21);
    if (wood) {
      const l = ctx.createOscillator();
      const c = ctx.createGain();
      l.frequency.setValueAtTime(191 + Math.random() * 31, time);
      l.frequency.exponentialRampToValueAtTime(94, time + 0.086);
      c.gain.setValueAtTime(0.062, time);
      c.gain.exponentialRampToValueAtTime(0.0001, time + 0.125);
      l.connect(c).connect(this.master);
      l.start(time);
      l.stop(time + 0.13);
    }
  }
}
