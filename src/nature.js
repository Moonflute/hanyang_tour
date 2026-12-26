// Vegetation and household positions in the streets of Hanyang.
import { TAU, sin, cos, PI, tint, mix } from './geometry.js';

export function tree(scene, x, z, height, maple = false, lean = 0.12, palette = null) {
  const { b: batch, rand, pick } = scene;
  const wood = pick(['403a32', '504336', '363431']);
  const foliage = pick(palette ?? (maple ? ['d45633', 'c64a2b', 'd05a35'] : ['525849', '3e4a44', '596256', '444c43']));
  const branch = (m, f, E, y) => {
    batch.stick(m, f, E, wood, y, E<.044?3:E<.085?4:6, 'timber');
    if (E < 0.06) return;
    const v = rand() * TAU;
    batch.stick(
      [m[0] + E * 0.94 * sin(v), m[1], m[2] + E * 0.94 * cos(v)],
      [f[0] + y * 0.89 * sin(v), f[1], f[2] + y * 0.89 * cos(v)],
      E * 0.12,
      '252620',
      y * 0.046,
      3
    );
  };
  const leaves = (m, f) => {
    for (let y = 0; y < 3; y++) {
      const v = (rand() - 0.5) * 1.91 + (y === 2 ? PI * 0.49 : 0);
      const b = f * (0.58 + rand() * 0.53);
      const A = b * (maple ? 0.64 : 0.26);
      const R = cos(v) * b;
      const D = sin(v) * b;
      const S = m[0] + (rand() - 0.5) * f;
      const M = m[2] + (rand() - 0.5) * f;
      const P = m[1] + (rand() - 0.21) * f * 0.43;
      const I = (rand() - 0.51) * A * 0.41;
      const O = tint(foliage, rand() * 0.66 + 0.81);
      batch.quad(
        [S - R, P + A - I, M - D],
        [S + R, P + A + I, M + D],
        [S + R, P - A + I, M + D],
        [S - R, P - A - I, M - D],
        O,
        maple ? 'maple' : 'pine'
      );
    }
  };
  let p = [x, 0, z];
  let g = rand() * PI;
  const _ = maple ? 7 : 9;
  for (let m = 1; m <= _; m++) {
    let f = m / _;
    const E = [
      x + lean * height * f + sin(f * 7) * height * 0.04,
      height * f,
      z + sin(f * 9) * height * 0.041
    ];
    const y = height * (0.035 * (1 - f) + 0.004);
    branch(p, E, y + 0.027, y);
    if (f > 0.31)
      for (let v = 0; v < 2; v++) {
        g += 1.31 + rand() * 1.244;
        const b = (1 - f * 0.71) * height * (0.34 + rand() * 0.26);
        const A = [
          E[0] + sin(g) * b * 0.46,
          E[1] + (0.03 + rand() * 0.12) * height,
          E[2] + cos(g) * b * 0.46
        ];
        branch(E, A, y * 0.75, y * 0.49);
        for (let R = -1; R <= 1; R++) {
          const D = g + R * 0.77;
          const S = b * (0.4 + rand() * 0.43);
          const M = [
            A[0] + sin(D) * S,
            A[1] + S * ((maple ? 0.53 : 0.14) + rand() * 0.38),
            A[2] + cos(D) * S
          ];
          const P = [mix(A[0], M[0], 0.61), mix(A[1], M[1], 0.36), mix(A[2], M[2], 0.5)];
          branch(A, P, y * 0.42, y * 0.21);
          branch(P, M, y * 0.24, 0.006);
          leaves(M, height * (maple ? 0.146 : 0.155));
          if (R === 0) {
            leaves(P, height * 0.118);
          }
        }
      }
    p = E;
  }
  leaves(p, height * 0.19);
  scene.shadow(x, z, height * 0.96, height * 0.79, 0.32);
  scene.shadow(x, z, height * 0.37, height * 0.24, 0.51);
  scene.block(x, z, height * 0.063, height * 0.065);
}

export function grass(scene, x, z, height = 0.32) {
  const { b: batch, rand, pick } = scene;
  for (let o = 0; o < 18; o++) {
    const l = rand() * TAU;
    const c = rand() * 0.27;
    const h = x + sin(l) * c;
    const d = z + cos(l) * c;
    const u = sin(l) * height * (0.22 + rand() * 0.7);
    const p = cos(l) * height * 0.31;
    const g = height * (0.19 + rand() * 0.88);
    const _ = 0.019;
    const m = pick(['655e46', '433e30', '797555', '999069', '4b4a39']);
    batch.tri([h - _, 0, d - _], [h + _, 0, d + _], [h + u, g, d + p], m);
  }
  scene.shadow(x, z, 1.21, 0.631, 0.3);
}
export function person(scene,x,z,index,flip=1,scale=1) {
  scene.residents.push({x,z,index,flip,scale});
}

// Flat fans of needles grow on tapering whorls around a single straight
// trunk. Reuse the painter's existing pine wash for the small sprays.
export function fir(s,x,z,h,lean=.043){
  const b=s.frame(x,z);
  s.town.trees.push([x,z,h,false,lean,'fir']);
  s.block(0,0,h*.055,h*.055);
  s.shadow(0,0,h*.651,h*.463,.447);
  s.shadow(0,0,h*.234,h*.207,.67);
  b.stick([0,0,0],[h*lean,h,0],h*.027,'4a3e36',h*.004,7,'timber');
  for(let j=0;j<10;j++){
    const m=(.305+.071*j),y=h*m, r=h*(1.19-m)*.213;
    for(let k=0;k<6;k++){
      const t=k*PI/3+j*1.358+.274*s.rand(),u=cos(t)*r,v=sin(t)*r;
      const cx=lean*y,alt=y+r*(.066+s.rand()*.185);
      const end=[cx+u,alt,v];
      if(k%2===0)b.stick([cx,y,0],end,.042,'4e463b',.012,3);
      const ink=tint('354d43',.87+s.rand()*.47);
      const w=1.291;
      b.quad([cx,y+r*.421,0],[cx+u*.764+v*.541,alt+r*.218,v*.764-u*.541],
        [cx+w*u,alt-r*.568,w*v],[cx+u*.683-v*.66,alt-r*.26,v*.683+u*.66],ink,'pine');
      b.quad([cx+u*.473,alt+r*.323,v*.473],[cx+u*1.19,alt+r*.289,v*1.19],
        [cx+u*1.22,alt-r*.393,v*1.22],[cx+u*.357,alt-r*.357,v*.357],ink,'pine');
    }
  }
  s.frame();
  for(let j=0;j<6;j++)grass(s,x+s.rand()-.5,z+s.rand()-.5,.15+.24*s.rand());
}
