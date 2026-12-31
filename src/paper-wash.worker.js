// The worker owns only the finishing pass, never a second town or atlas.
// The same kernel is used for synchronous drawing and the offline edition.
let fn, uniforms, grain, sky, sw, sh, light, ink, scratch;
let capacity = 0, previous, front = 0;

// The main thread may replace a pending frame. Compare against the actual
// last job, never the main thread's previous camera or lamp position.
function reusable(job) {
  if (!previous || !job.stable || job.lights || job.serial !== previous.serial ||
      job.w !== previous.w || job.h !== previous.h) return false;
  const a = previous.params, b = job.params;
  if (a[44] || b[44] || a[39] || b[39]) return false;
  for (let i = 0; i <= 43; i++) {
    if ((i >= 24 && i <= 27) || i === 38) continue;
    if (a[i] !== b[i]) return false;
  }
  return true;
}
self.onmessage = ({ data }) => {
  if (data.module) {
    fn = new WebAssembly.Instance(data.module, { env: Math }).exports;
    sw = data.sw;
    sh = data.sh;
    grain = fn.__heap_base.value;
    sky = grain + data.grain.byteLength;
    light = sky + data.sky.byteLength;
    ink = light + 640 * 976;
    scratch = ink + 512;
    fn.memory.grow(Math.ceil((scratch - fn.memory.buffer.byteLength) / 65536));
    const buf = fn.memory.buffer;
    new Uint8Array(buf, grain, data.grain.length).set(data.grain);
    new Float32Array(buf, sky, data.sky.length).set(data.sky);
    self.postMessage({ ready: true });
    return;
  }
  const { w, h, buffer, serial } = data,
    count = w * h;
  if (count > capacity) {
    // Two depth/pigment pairs share a single persistent image.
    const more = scratch + count * 20 - fn.memory.buffer.byteLength;
    if (more > 0) fn.memory.grow(Math.ceil(more / 65536));
    capacity = count;
    previous = null;
    uniforms = new Float64Array(fn.memory.buffer, fn.parameters(), 64);
  }
  const buf = fn.memory.buffer;
  if (data.lights) new Uint8Array(buf, light, 640 * 976).set(data.lights);
  new Uint8Array(buf, ink, 512).set(data.age);
  uniforms.set(data.params);
  const last = scratch + front * capacity * 8;
  front ^= 1;
  const current = scratch + front * capacity * 8;
  const image = scratch + capacity * 16;
  new Uint8Array(buf, current, count * 8).set(new Uint8Array(buffer, 0, count * 8));
  fn.screen(w, h, current, current + count * 4, image);
  fn.wash(grain, sky, sw, sh, light, ink, data.age.length, last, last + count * 4, +reusable(data));
  previous = { w, h, serial, params: data.params };
  new Uint8Array(buffer, 0, count * 4).set(new Uint8Array(buf, image, count * 4));
  self.postMessage({ w, h, buffer, serial }, [buffer]);
};
