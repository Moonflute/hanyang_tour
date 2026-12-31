import { WashQueue } from './paper-queue.js';

// Optional, self-contained acceleration for Canvas 2D. Vite embeds the
// checked-in module so the single-file edition needs no separate request.
// A browser that disables WebAssembly keeps the JS rasterizer.
export function paperKernel(paper) {
  if (typeof __PAPER_WASM__ !== 'string' || typeof WebAssembly !== 'object') return null;
  try {
    const bytes = Uint8Array.from(atob(__PAPER_WASM__), (c) => c.charCodeAt(0));
    const module = new WebAssembly.Module(bytes);
    const { exports } = new WebAssembly.Instance(module, { env: Math });
    const kernel = new Kernel(exports, paper);
    if (
      typeof Worker !== 'undefined' &&
      navigator.hardwareConcurrency >= 3 &&
      !window.inkTiles &&
      location.protocol !== 'file:'
    ) {
      try {
        const worker = new Worker(new URL('./paper-wash.worker.js', import.meta.url), { type: 'module' });
        kernel.queue = new WashQueue(worker, paper, module);
      } catch {
        /* Synchronous Canvas 2D remains available. */
      }
    }
    return kernel;
  } catch (error) {
    console.warn('Using JavaScript for Canvas 2D', error);
    return null;
  }
}

const MiB = 1024 * 1024;
const maxVertices = 65536;
// Room for two alternating frames plus one copy of the static street.
const frameBytes = 28;
const maxPixels = 1050000;

class Kernel {
  constructor(wasm, paper) {
    this.fn = wasm;
    const small = globalThis.navigator?.deviceMemory <= 4;
    const limit = small ? 530000 : maxPixels;
    const textures = [paper.atlas, paper.atlas.small, paper.letters, paper.letters.small];
    const sources = [...textures.map((tex) => tex.data), paper.grain, paper.mountains.wash];
    const size = sources.reduce((bytes, tex) => bytes + tex.byteLength, 0);
    const heap = wasm.__heap_base.value;
    // Fixed arena. Growing memory later would detach existing ImageData views.
    // Reserve a bounded cache of mesh data, independent of trip duration.
    const bytes = heap + size + limit * frameBytes + (small ? 16 : 36) * MiB + 2 * MiB;
    wasm.memory.grow(Math.ceil((bytes - wasm.memory.buffer.byteLength) / 65536));
    this.buffer = wasm.memory.buffer;
    this.end = this.buffer.byteLength;
    this.uniforms = new Float64Array(this.buffer, wasm.parameters(), 64);
    this.transforms = new Float64Array(this.buffer, wasm.matrices(), 13 * 16);
    this.cursor = heap;
    this.projected = this.allocate(Float32Array, maxVertices * 3);
    this.field = this.allocate(Uint8Array, 640 * 976);
    this.inkTime = this.allocate(Uint8Array, 512);
    this.grain = this.copy(paper.grain);
    this.sky = this.copy(paper.mountains.wash);
    const tiles = textures.map((tex) => this.copy(tex.data));
    this.maxPixels = limit;
    this.frameStart = this.cursor;
    this.meshStart = this.cursor + frameBytes * limit + 64;
    this.reset();
    // Share texture storage with the fallback renderer.
    for (const [i, tex] of textures.entries()) {
      tex.data = tiles[i];
      wasm.texture(i, tex.w, tex.h, tex.data.byteOffset);
    }
    paper.grain = this.grain;
    paper.mountains.wash = this.sky;
  }
  allocate(Type, count) {
    const offset = this.cursor;
    this.cursor = (offset + Type.BYTES_PER_ELEMENT * count + 7) & ~7;
    return new Type(this.buffer, offset, count);
  }
  copy(source, Type = source.constructor) {
    const view = this.allocate(Type, source.length);
    view.set(source);
    return view;
  }
  reset() {
    this.cursor = this.meshStart;
    this.lap = 0;
    this.buffers = new WeakMap();
  }
  resize(paper, w, h) {
    if (w * h > this.maxPixels) throw new RangeError('Paper frame capacity');
    const saved = this.cursor;
    this.cursor = this.frameStart;
    const pair = () => ({
      depth: this.allocate(Float32Array, w * h),
      pigment: this.allocate(Uint32Array, w * h)
    });
    this.previous = pair();
    Object.assign(paper, pair());
    const street = pair();
    paper.backDepth = street.depth;
    paper.backPigment = street.pigment;
    this.output = this.allocate(Uint8ClampedArray, w * h * 4);
    this.cursor = saved;
    this.valid = false;
    // Test environments and older engines may only provide createImageData.
    try {
      paper.image = new ImageData(this.output, w, h);
    } catch {
      paper.image = paper.ctx.createImageData(w, h);
    }
    this.select(paper);
  }
  select(paper) {
    this.fn.screen(
      paper.w,
      paper.h,
      paper.depth.byteOffset,
      paper.pigment.byteOffset,
      this.output.byteOffset
    );
  }
  begin(paper, painting, stable) {
    if (this.scene !== painting.scene || this.lights !== paper.field) {
      this.queue?.cancel();
      this.valid = false;
      this.scene = painting.scene;
      this.lights = paper.field;
      this.field.set(paper.field);
      this.reset();
    }
    this.stable = stable;
    // Compare against exactly the preceding frame, including the positions
    // vacated by a moving figure. No allocation or full colour copy.
    if (stable) {
      const prev = this.previous;
      const depth = paper.depth,
        pigment = paper.pigment;
      paper.depth = prev.depth;
      paper.pigment = prev.pigment;
      prev.depth = depth;
      prev.pigment = pigment;
      this.select(paper);
    } else this.valid = false;
  }
  upload(geometry) {
    const { position, uv, tint, joint } = geometry.attributes;
    const index = geometry.index;
    const bytes =
      position.array.byteLength +
      uv.array.byteLength +
      tint.array.byteLength +
      (joint?.array.byteLength ?? 0) +
      index.count * 2 +
      40;
    if (position.count > maxVertices || this.meshStart + bytes > this.end) return null;
    // Reuse the arena as a ring. Turning a corner on a small device need
    // only evict the overwritten blocks, even after many costume changes.
    if (this.cursor + bytes > this.end) {
      this.lap++;
      this.cursor = this.meshStart;
    }
    const info = {
      lap: this.lap,
      position: this.copy(position.array),
      uv: this.copy(uv.array).byteOffset,
      tint: this.copy(tint.array),
      colourVersion: tint.version,
      joint: joint ? this.copy(joint.array).byteOffset : 0,
      indices: this.copy(index.array, Uint16Array).byteOffset,
      version: position.version
    };
    this.buffers.set(geometry, info);
    return info;
  }
  mesh(paper, geometry, actor, shadow, spirit, frustum) {
    let entry = this.buffers.get(geometry);
    if (entry?.lap !== this.lap) {
      const intact = entry?.lap === this.lap - 1 && entry.position.byteOffset >= this.cursor;
      if (!intact) entry = this.upload(geometry);
    }
    if (!entry) return false;
    const { position, tint: colours } = geometry.attributes;
    const stream = geometry.userData.quadStream;
    const count = stream ? geometry.drawRange.count : geometry.index.count;
    const vertices = stream ? count / 6 * 4 : position.count;
    if (entry.colourVersion !== colours.version) {
      entry.tint.set(stream ? colours.array.subarray(0, vertices * 4) : colours.array);
      entry.colourVersion = colours.version;
    }
    if (entry.version !== position.version) {
      entry.position.set(stream ? position.array.subarray(0, vertices * 3) : position.array);
      entry.version = position.version;
    }
    if (actor) {
      for (let j = 0; j < paper.transforms.length; j++)
        this.transforms.set(paper.transforms[j].elements, j * 16);
    } else this.transforms.set(paper.model.elements);
    const mode = (shadow ? 1 : 0) | (actor ? 2 : 0) | (spirit ? 4 : 0);
    const points = entry.position.byteOffset,
      projected = this.projected.byteOffset;
    const { uv, joint, indices } = entry;
    const tint = entry.tint.byteOffset;
    const draw = this.fn.draw;
    if (!stream && frustum && count > 768) {
      // Adjacent visible blocks can be projected in one pass.
      let start = -1,
        end,
        low,
        high;
      for (const g of paper.sections(geometry)) {
        if (!frustum.intersectsBox(g.box)) continue;
        const { min, max } = g.box;
        if (this.fn.hidden(min.x, min.y, min.z, max.x, max.y, max.z)) continue;
        if (g.i !== end) {
          if (start >= 0) draw(points, uv, tint, joint, indices, projected, start, end, low, high, mode);
          start = g.i;
          low = g.low;
          high = g.high;
        } else {
          low = Math.min(low, g.low);
          high = Math.max(high, g.high);
        }
        end = g.end;
      }
      if (start >= 0) draw(points, uv, tint, joint, indices, projected, start, end, low, high, mode);
    } else {
      if (count) draw(points, uv, tint, joint, indices, projected, 0, count, 0, vertices - 1, mode);
    }
    return true;
  }
  finish(paper, painting, state) {
    const { dusk, night, rain, fog, motion, turn, intro, strength, time } = state;
    const { camera, settings, inkTime, ink } = painting;
    const { climate, track, pass } = settings;
    const { x, y, z, w } = ink.uniforms.movingLamp.value;
    const moving = w > 0 && (dusk || night || rain);
    const drying = !!(strength && (motion || turn || intro || inkTime.drying));
    const lens = camera.projectionMatrix.elements;
    const dx = 2 / paper.w / lens[0],
      dy = -2 / paper.h / lens[5];
    const angle = 0.114 + (dusk + night) * 0.646,
      sy = 0.414 - 0.056 * dusk - 0.037 * night,
      scale = 1 / Math.sqrt(1 + sy * sy);
    // Shared with wash() in native/paper.c. Slots 0–15 are the camera,
    // 16–38 the lens, weather, drying, region, sun and time, 39–44 the
    // current lights and drying flag, 45–51 the moving lamp and reuse bounds.
    const u = this.uniforms;
    const reuse =
      this.valid &&
      u[20] === dusk &&
      u[21] === night &&
      u[22] === rain &&
      u[23] === fog &&
      u[43] === +!!state.lamp;
    this.valid = true;
    u[51] = +(drying || !!u[44]);
    u.set(u.subarray(39, 43), 45);
    u[49] = u[50];
    const view = camera.matrixWorldInverse.elements;
    u[50] = -(x * view[2] + y * view[6] + z * view[10] + view[14]);
    u.set(camera.matrixWorld.elements);
    u.set(
      [
        dx,
        dy,
        (lens[8] - 1) / lens[0] + 0.5 * dx,
        (1 + lens[9]) / lens[5] + 0.5 * dy,
        dusk,
        night,
        rain,
        fog,
        motion,
        turn,
        intro,
        strength,
        climate.value.y,
        climate.value.z,
        climate.value.w,
        pass.value.x,
        pass.value.y,
        track.value.x,
        track.value.y,
        scale * Math.sin(angle),
        scale * sy,
        -scale * Math.cos(angle),
        time,
        +!!moving,
        x,
        y,
        z,
        +!!state.lamp,
        +drying
      ],
      16
    );
    // Three water highlights, each containing a point and a direction.
    u.set(settings.glints.value,52);
    this.inkTime.set(inkTime.data);
    if (paper.pipeline && this.queue?.submit(paper, this)) {
      this.valid = false;
      return true;
    }
    this.queue?.cancel();
    this.fn.wash(
      this.grain.byteOffset,
      this.sky.byteOffset,
      paper.mountains.w,
      paper.mountains.h,
      this.field.byteOffset,
      this.inkTime.byteOffset,
      inkTime.data.length,
      this.previous.depth.byteOffset,
      this.previous.pigment.byteOffset,
      +reuse
    );
    if (paper.image.data.buffer !== this.buffer) paper.image.data.set(this.output);
  }
}
