// Never go below the previous compatibility mode's pixel budgets.
// Measure completed frames, including the worker and browser scheduling.
const steps = [
  [105000, 480000],
  [151200, 518400],
  [207360, 640000],
  [279936, 768000],
  [373248, 921600]
];

export class PaperQuality {
  constructor(accelerated) {
    this.accelerated = accelerated;
    this.set('auto');
  }

  set(mode) {
    this.mode = mode;
    this.level = 0;
    this.reset();
  }

  reset() {
    this.last = 0;
    this.total = this.frames = 0;
  }

  area(moving) {
    const i = moving ? 0 : 1;
    if (this.mode === 'detail') return steps[3][i];
    if (this.mode === 'smooth' || (!this.accelerated && !this.level)) return moving ? 105000 : 334000;
    return steps[this.level][i];
  }

  sample(now) {
    if (this.mode !== 'auto') return;
    const dt = now - this.last;
    if (!this.last || dt > 250) this.reset();
    else {
      this.total += dt;
      this.frames++;
      // Two thresholds keep the picture from pulsing at the boundary.
      if (this.frames >= 12 && this.total >= 500) {
        const mean = this.total / this.frames;
        if (mean < 25 && this.level < steps.length - 1) this.level++;
        if (mean > 41 && this.level > 0) this.level--;
        this.reset();
      }
    }
    this.last = now;
  }
}
