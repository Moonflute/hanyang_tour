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
    this.initial = true;
  }
  rotate(radians){
    const count=this.age.length;
    const offset=Math.round(radians*count/(Math.PI*2));
    if(offset%count===0)return;
    const before=this.age.slice();
    for(let i=0;i<count;i++)this.age[(i+offset+2*count)%count]=before[i];
  }
  update(camera, player, dt) {
    const { age, data } = this;
    const width = (camera.getFilmWidth() / camera.getFocalLength()) * 0.5;
    const bound = Math.cos(Math.atan(width) + 0.052 + Math.abs(player.pitch) * 0.41);
    let drying = false;
    for (let c = 0; c < age.length; c++) {
      const h = (c / age.length - 0.5) * Math.PI * 2;
      const d = Math.cos(h - player.yaw) > bound;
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
      data[c] = age[c] * 255;
    }
    this.texture.needsUpdate = true;
    this.initial = false;
    this.drying = drying;
  }
}
