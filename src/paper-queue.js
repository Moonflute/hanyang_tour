// Only one frame may be in flight. Never queue up old camera inputs.
// A resize, a teleport, a conversation or a synchronous frame invalidates it.
export class WashQueue {
  constructor(worker, paper, module) {
    this.worker = worker;
    this.serial = 0;
    this.ready = false;
    this.busy = false;
    this.paper = paper;
    worker.onmessage = ({ data }) => {
      if (data.ready) {
        this.ready = true;
        clearTimeout(this.timeout);
        return;
      }
      this.busy = false;
      this.buffer = data.buffer;
      clearTimeout(this.timeout);
      if (this.pending) {
        const pending = this.pending;
        this.pending = null;
        this.send(pending);
      }
      if (data.serial !== this.serial) return;
      const { w, h } = data;
      const rgba = new Uint8ClampedArray(data.buffer, 0, w * h * 4);
      try {
        this.paper.present(new ImageData(rgba, w, h));
      } catch {
        this.stop();
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      this.stop();
    };
    worker.onmessageerror = () => this.stop();
    try {
      const { wash: sky, w: sw, h: sh } = paper.mountains;
      // Copy only the two views out of the WASM heap, then transfer ownership
      // instead of cloning those copies again in the worker.
      const grain = paper.grain.slice();
      const wash = sky.slice();
      worker.postMessage({ module, grain, sky: wash, sw, sh }, [grain.buffer, wash.buffer]);
      this.timeout = setTimeout(() => this.stop(), 6500);
    } catch {
      this.stop();
    }
  }
  cancel() {
    if (this.pending) this.buffer = this.pending.buffer;
    this.pending = null;
    this.serial++;
  }
  stop() {
    this.cancel();
    this.ready = this.busy = false;
    clearTimeout(this.timeout);
    this.worker.terminate();
    this.worker.onmessage = null;
    this.buffer = this.field = null;
    this.refresh?.();
  }
  submit(paper, kernel) {
    if (!this.ready) return false;
    const { w, h, depth, pigment } = paper;
    const bytes = w * h * 8;
    const available = this.pending?.buffer ?? this.buffer;
    const buffer = available?.byteLength >= bytes ? available : new ArrayBuffer(bytes);
    if (!this.pending) this.buffer = null;
    new Float32Array(buffer, 0, w * h).set(depth);
    new Uint32Array(buffer, w * h * 4, w * h).set(pigment);
    const job = {
      w,
      h,
      serial: this.serial,
      stable: kernel.stable,
      buffer,
      field: paper.field,
      params: kernel.uniforms.slice(),
      age: kernel.inkTime.slice()
    };
    if (!this.busy) return this.send(job);
    this.pending = job;
    return true;
  }
  send({ field, ...job }) {
    const lights = field === this.field ? null : field;
    this.field = field;
    this.busy = true;
    try {
      this.worker.postMessage({ ...job, lights }, [job.buffer]);
      this.timeout = setTimeout(() => this.stop(), 1800);
      return true;
    } catch {
      this.stop();
      return false;
    }
  }
}
