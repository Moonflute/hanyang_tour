// Store pigment density per direction. Newly visible areas take about two seconds to fill in.
import * as THREE from 'three';

export class InkTime {
  constructor(size = 512) {
    this.data = new Uint8Array(size).fill(255);
    this.age = new Float32Array(size).fill(1);
    this.texture = new THREE.DataTexture(this.data, size, 1, THREE.RedFormat);
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.RepeatWrapping;
    this.texture.needsUpdate = true;
    this.drying = false;
    this.horizontal = new Float32Array(size * 2);
    for (let i = 0; i < size; i++) {
      const angle = (i / size - 0.5) * Math.PI * 2;
      this.horizontal[i * 2] = Math.sin(angle);
      this.horizontal[i * 2 + 1] = Math.cos(angle);
    }
    this.initial = true;
  }
  rotate(radians) {
    const count = this.age.length;
    const offset = Math.round((radians * count) / (Math.PI * 2));
    if (offset % count === 0) return;
    this.settled = false;
    const before = this.age.slice();
    for (let i = 0; i < count; i++) this.age[(i + offset + 2 * count) % count] = before[i];
  }
  update(camera, player, dt) {
    const { age, data } = this;
    const width = (camera.getFilmWidth() / camera.getFocalLength()) * 0.5;
    const bound = Math.cos(Math.atan(width) + 0.052 + Math.abs(player.pitch) * 0.41);
    if (this.settled && !this.initial && this.bound === bound && this.yaw === player.yaw) return;
    this.bound = bound;
    this.yaw = player.yaw;
    const x = Math.sin(player.yaw),
      z = Math.cos(player.yaw);
    let drying = false,
      settled = true,
      changed = false;
    for (let c = 0; c < age.length; c++) {
      const d = this.horizontal[c * 2] * x + this.horizontal[c * 2 + 1] * z > bound;
      if (this.initial) {
        age[c] = d ? 1 : 0;
      }
      if (d) {
        age[c] = Math.min(1, age[c] + dt * 0.46);
        if (age[c] < 1) {
          drying = true;
        }
      } else {
        age[c] = Math.max(0, age[c] - dt * 1.3);
      }
      const t = age[c];
      if (d ? t < 1 : t > 0) settled = false;
      // Pale outlines settle first and the denser wash follows.
      const value = (255 * t * t * (3 - 2 * t) + 0.5) | 0;
      if (data[c] !== value) {
        data[c] = value;
        changed = true;
      }
    }
    if (changed) this.texture.needsUpdate = true;
    this.settled = settled;
    this.initial = false;
    this.drying = drying;
  }
}
