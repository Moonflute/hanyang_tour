// Local ink maps use the same trees, doorways, river banks, walls and
// crossings as the simulation. Historical sheets are handled by plates.js.
import { forkWidth, bankSide, forked } from './world/slopes.js';
import { isSpan } from './world/waybook.js';
import { byId } from './world/gazetteer.js';
import { branch,advance,world,bend,junction,length } from './world/connections.js';
import { random } from './art.js';
const fold = '#644b35',
  ink = '#3c382e',
  cream = '#f7e8c9',
  red = '#9f4028';
const { sin, cos, PI } = Math;
export function neighbourhood(town, player, locations) {
  const exit=branch(town,player);
  const far=!!exit&&(advance(exit,player)>17||exit.water&&advance(exit,player)>12);
  const size = matchMedia('(pointer:coarse)').matches ? 1536 : 2048;
  // Keep just one drawing for the active stop. The view and walking
  // route change independently, so they don't invalidate the artwork.
  const night = document.body.dataset.hour === 'night';
  let drawing = town.localDrawing;
  if (!drawing || drawing.size !== size || drawing.night !== night || drawing.far!==far) {
    if (drawing) drawing.canvas.width = drawing.canvas.height = 1;
    drawing = town.localDrawing = paintVillage(town, size, night,far);
  }
  const { xy } = drawing;
  return { ...drawing, points: locations.map(xy), position: xy(player), yaw: player.yaw, magnify:far?1.32:town.palace?2.33:1 };
}
function paintVillage(town, size, night,far) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const b = canvas.getContext('2d', { willReadFrequently: true, alpha: false });
  b.scale(size / 100, size / 100);
  b.lineJoin = b.lineCap = 'round';
  const rand = random(600 + town.stop.number);
  const range = (a, d) => a + (d - a) * rand();
  const { theme } = town.stop;
  const capital = theme === 'capital';
  const port = town.water && town.water[0] < -35;
  const [left, top, right, bottom] = far?town.mapBounds:(town.chartBounds??town.mapBounds);
  const span = Math.max(right - left, bottom - top);
  const unit = 89 / span;
  const coord = (x, z) => [50 + (x - (left + right) / 2) * unit, 51 + (z - (top + bottom) / 2) * unit];
  const toXY = ([x, y]) => [(x * size) / 100, (y * size) / 100];
  function path(points, width = 0.13, color = ink, fill = null, close = false) {
    const p = new Path2D();
    for (const [x, y] of points) p.lineTo(x, y);
    if (close) p.closePath();
    if (fill) {
      b.fillStyle = fill;
      b.fill(p);
    }
    if (width) {
      b.lineWidth = width;
      b.strokeStyle = color;
      b.stroke(p);
    }
    return p;
  }
  function line(x, y, u, v, width = 0.12, color = ink) {
    path(
      [
        [x, y],
        [(x + u) / 2 + range(-0.04, 0.04), (y + v) / 2 + range(-0.043, 0.043)],
        [u, v]
      ],
      width,
      color
    );
  }
  function ellipse(x, y, r, h, fill, color = null, stroke = 0.116, angle = 0) {
    b.beginPath();
    b.ellipse(x, y, r, h, angle, 0, 2 * PI);
    if (fill) {
      b.fillStyle = fill;
      b.fill();
    }
    if (color) {
      b.strokeStyle = color;
      b.lineWidth = stroke;
      b.stroke();
    }
  }
  function rectangle(x, y, w, h, fill, stroke = fold, l = 0.13) {
    path(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h]
      ],
      l,
      stroke,
      fill,
      true
    );
  }
  function wash(x, y, w, h, color) {
    b.save();
    b.translate(x, y);
    b.scale(w, h);
    const tint = b.createRadialGradient(0, 0, 0, 0, 0, 1);
    tint.addColorStop(0, color);
    tint.addColorStop(1, '#fff0');
    b.fillStyle = tint;
    b.fillRect(-1, -1, 2, 2);
    b.restore();
  }
  function peak(x, y, w, h, tone = '#928666') {
    wash(x, y - h * 0.52, w * 1.5, h, tone + '66');
    const u = x + range(-0.25, 0.25) * w;
    const ridge = path(
      [
        [x - w, y],
        [x - w * 0.63, y - h * 0.34],
        [u - w * 0.3, y - h * 0.77],
        [u - w * 0.1, y - h * 0.88],
        [u, y - h],
        [u + w * 0.19, y - h * 0.87],
        [u + w * 0.38, y - h * 0.5],
        [x + w * 0.75, y - h * 0.19],
        [x + w, y + 0.08]
      ],
      range(0.105, 0.21),
      ink + 'e0',
      '#d8c9a2bc'
    );
    b.save();
    b.clip(ridge);
    for (let i = 0; i < 21; i++) {
      const f = (i / 21) * 2 - 1,
        hatch = range(0.1, 0.8);
      const X = u + f * w * 0.57;
      path(
        [
          [X, y - h * 0.91],
          [X + f * w * 0.06, y - h * 0.61],
          [x + f * w * 0.76, y - h * 0.23],
          [x + f * w * 0.96, y + 0.16]
        ],
        range(0.044, 0.19),
        f < 0 ? '#3c3b2b7c' : hatch < 0.44 ? '#665a40aa' : '#fff9dfb3'
      );
    }
    path(
      [
        [u, y - h],
        [u + w * 0.08, y - h * 0.63],
        [u - w * 0.08, y - h * 0.55],
        [x, y - 0.61],
        [x - w, y]
      ],
      0.18,
      fold + '70',
      '#3e3d2d2f'
    );
    b.restore();
    for (let k = 0; k < 8; k++)
      ellipse(x + range(-w, w), y + range(-0.3, 0.4), range(0.03, 0.19), 0.063, ink + '81');
  }
  function pine(x, y, h, kind) {
    b.save();
    b.translate(x, y);
    b.scale(h / 4, h / 4);
    const d = rand() > 0.5 ? 1 : -1;
    const floral = ['blossom', 'azalea'].includes(kind);
    const leaf =
      kind === 'maple' ? '#b65d38' : floral ? '#c77268' : kind === 'orange' ? '#8c853f' : '#445541';
    path(
      [
        [-0.19, 0],
        [0.08, -1.31],
        [-d * 0.18, -2.35],
        [0.16, -3.5],
        [0.13, -2.3],
        [0.27, -1.43],
        [0.04, 0]
      ],
      0.11,
      ink,
      '#7f5435',
      true
    );
    for (let j = 0; j < 5; j++) {
      const v = -1.48 - 0.47 * j;
      const q = j === 4 ? 0 : (j % 2 ? 1 : -1) * d * (1.21 - 0.13 * j);
      path(
        [
          [0, v],
          [q * 0.61, v + 0.12],
          [q * 0.91, v - 0.42]
        ],
        0.137,
        ink
      );
      if (kind === 'willow') {
        for (let k = 0; k < 4; k++)
          path(
            [
              [q, v - 0.48],
              [q + range(-0.5, 0.5), v - 0.21],
              [q + 0.58, v + range(0.4, 1.2)]
            ],
            0.085,
            '#495441b3'
          );
      }
      const r = range(0.64, 1);
      ellipse(q, v - 0.49, r, 0.36, leaf + 'ad', ink + '91');
      for (let k = 0; k < 9; k++) {
        const xx = q + range(-r, r),
          yy = v + range(-0.93, -0.32);
        if (kind === 'bamboo') line(xx, yy, xx + 0.27, yy - 0.7, 0.119, leaf);
        else
          ellipse(
            xx,
            yy,
            range(0.07, 0.31),
            range(0.064, 0.19),
            k === 3 && kind === 'orange' ? '#cf6c22' : k % 4 ? leaf + '97' : '#303225a8'
          );
      }
    }
    b.restore();
  }
  function tiles(x, y, w, h, thatch = false) {
    const mid = x + w / 2;
    const roof = path(
      [
        [x - 0.56, y + h - 0.43],
        [x + 0.17, y + h * 0.51],
        [x + w * 0.13, y],
        [mid, y + 0.09],
        [x + w * 0.87, y],
        [x + w - 0.28, y + h * 0.58],
        [x + w + 0.56, y + h - 0.47],
        [x + w, y + h + 0.03],
        [mid, y + h + 0.36],
        [x, y + h]
      ],
      0.174,
      ink,
      thatch ? '#c8ac68' : '#68645b',
      true
    );
    b.save();
    b.clip(roof);
    for (let i = -0.34; i < w + 0.7; i += thatch ? 0.204 : 0.38) {
      const v = (i - w / 2) * 0.25;
      path(
        [
          [x + i, y - 0.1],
          [x + i + 0.25 * v, y + h * 0.48],
          [x + i + v, y + h + 0.56]
        ],
        0.077,
        thatch ? '#60411d99' : '#f9edcdcc'
      );
      line(x + i + 0.08, y, x + i + v + 0.1, y + h + 0.37, 0.066, ink + 'af');
    }
    if (thatch)
      for (let i = 0; i < 2; i++)
        line(x, y + h * (0.32 + i * 0.39), x + w, y + h * (0.32 + i * 0.39), 0.124, fold);
    b.restore();
    path(
      [
        [x - 0.48, y + h - 0.23],
        [x + w * 0.17, y + h + 0.14],
        [mid, y + h + 0.36],
        [x + w * 0.84, y + h + 0.17],
        [x + w + 0.46, y + h - 0.23]
      ],
      0.21,
      ink
    );
    path(
      [
        [x + 0.36, y - 0.32],
        [mid, y - 0.036],
        [x + w - 0.36, y - 0.32]
      ],
      0.234,
      ink
    );
    for (let i = 0.4; i < w - 0.08; i += 0.51)
      ellipse(x + i, y + h + 0.24, 0.13, 0.082, '#ddd0af', ink, 0.06);
  }
  function building(x, y, w, h, thatched = false) {
    const front = y + h * 0.52;
    rectangle(x + 0.44, y + 0.5, w, h, '#6c533030', null, 0);
    rectangle(x, y, w, h, '#ecd9ab');
    const count = Math.max(2, Math.floor(w / 1.64)),
      step = w / count;
    const floor = h * 0.46;
    rectangle(x - 0.16, y + h - 0.22, w + 0.34, 0.36, '#bcab81');
    for (let i = 0; i < count; i++) {
      const p = x + i * step;
      rectangle(
        p + 0.13,
        front,
        step - 0.26,
        floor - 0.38,
        i === count >> 1 ? '#8f6245' : '#dac49a',
        ink,
        0.117
      );
      for (let j = 1; j < 5; j++)
        line(p + j * step * 0.2, front, p + j * step * 0.2, y + h - 0.63, 0.061, ink);
      for (let j = 1; j < 4; j++)
        line(p + 0.16, front + j * floor * 0.18, p + step - 0.16, front + j * floor * 0.18, 0.068, fold);
      line(p, y + h - 0.1, p, front, 0.18, '#854127');
    }
    tiles(x - 0.13, y - 0.28, w + 0.26, h * 0.59, thatched);
    for (const d of [-1, 1])
      line(x + w * 0.5 + d * 0.86, y + h + 0.14, x + w * 0.5 + d * 0.86, y + h + 0.53, 0.099, fold);
    line(x + w * 0.5 - 0.96, y + h + 0.47, x + w * 0.5 + 0.96, y + h + 0.47, 0.12, fold);
  }
  function boat(x, y, scale) {
    b.save();
    b.translate(x, y);
    b.scale(scale, scale);
    path(
      [
        [-3.3, -0.24],
        [-2.1, 0.14],
        [2.4, 0.1],
        [3, -0.23],
        [2, 0.92],
        [-1.86, 0.89]
      ],
      0.18,
      ink,
      '#946d48',
      true
    );
    line(-2.4, 0.42, 2.15, 0.47, 0.13, cream);
    line(0.24, 0, 0.26, -4.17, 0.19, ink);
    path(
      [
        [-1.13, -3.9],
        [0.86, -4.11],
        [1.2, -0.78],
        [-1.21, -0.52]
      ],
      0.125,
      ink,
      '#f7edda',
      true
    );
    for (let i = 1; i < 6; i++) line(-1.16, -3.91 + i * 0.54, 1, -4.09 + i * 0.53, 0.107, fold);
    for (const d of [-1, 1]) line(0.26, -4.1, 2.8 * d, 0.12, 0.073, fold);
    line(1.7, 0.12, 3.61, 1.26, 0.145, ink);
    b.restore();
  }
  function road(points, k = 1) {
    const p = points.map(([x, z]) => coord(x, z));
    path(p, k * 2.18, '#ab844d9e');
    path(p, k * 1.84, '#fff3ce');
    b.setLineDash([0.38, 0.31]);
    path(p, 0.121, '#81392e85');
    b.setLineDash([]);
  }
  function label(x, y, text, vertical = false) {
    const n = text.length;
    b.font = '1.83px Batang,serif';
    b.fillStyle = ink;
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    if (vertical) {
      rectangle(x - 1.47, y - 1.67, 2.94, n * 2.3 + 1.22, '#fff2d3d6', fold, 0.12);
      b.fillStyle = ink;
      for (let i = 0; i < n; i++) b.fillText(text[i], x, y + 2.3 * i);
    } else {
      b.lineWidth = 0.76;
      b.strokeStyle = '#fbefcf';
      b.strokeText(text, x, y);
      b.fillText(text, x, y);
    }
  }
  // Ink contour, blue water wash, market lanes and the cartographer's rule.
  b.fillStyle = '#f7ebd2';
  b.fillRect(0, 0, 100, 100);
  b.save();
  b.beginPath();
  b.rect(1.1, 1.1, 97.8, 97.8);
  b.clip();
  for (let i = 0; i < 310; i++)
    wash(rand() * 100, rand() * 100, 3 + rand() * 11, 3 + rand() * 7, i % 2 ? '#ac81340e' : '#fffceb30');
  for (let i = 0; i < 1900; i++) {
    const x = rand() * 100,
      y = rand() * 100;
    line(x, y, x + rand() * 1.66, y + rand() * 0.21, 0.053, '#a67e4129');
  }
  // Broken grey mountain chains frame the view without moving the landmarks.
  const edge = capital ? 19 : port ? 3 : 9;
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      let y = range(2, 6);
      while (y < 108) {
        const h = range(3.4, 9.67),
          w = h * range(0.43, 1.06);
        const x = 50 + side * (50 - edge + range(-0.91, 5.2) + j * 3.5 + sin(y * 0.211) * 2.16);
        peak(x, y, w, h);
        if (rand() > 0.19) pine(x + range(-0.85, 0.85) * w, y + 0.14, range(1.9, 3.66), 'pine');
        y += range(2.66, 5.56);
      }
    }
  if (!port) for (let i = 0; i < 22; i++) peak(i * 5.12, range(4.22, 8.57), range(4.1, 8.63), range(3, 7.52));
  if (town.water) {
    const [a, c] = town.water;
    const z0 = coord(0, a)[1],
      z1 = coord(0, c)[1];
    rectangle(0, z0, 100, z1 - z0, '#aec8bf', '#395855', 0.26);
    const shore = (y, sign) => {
      for (let k = 0; k < 4; k++) {
        const arr = [];
        for (let i = -3; i < 104; i += 0.68)
          arr.push([i, y + sign * (k * 0.22 + range(0.069, 0.25) + 0.26 * sin(i * 0.44))]);
        path(arr, range(0.079, 0.16), k % 2 ? '#4a675ead' : '#354d48b5');
      }
    };
    shore(z0, 1);
    shore(z1, -1);
    for (let i = 0; i < 520; i++) {
      const x = rand() * 100,
        y = range(Math.max(z0, 0), z1);
      const r = range(0.3, 2.34);
      path(
        [
          [x, y],
          [x + r * 0.39, y - 0.14],
          [x + r * 0.62, y + 0.064],
          [x + r, y - 0.11]
        ],
        0.089,
        i % 3 ? '#fffce4cf' : '#32646b7f'
      );
    }
    if (port) {
      const title=town.stop.id;
      if(title==='tongyeong') {
        const [a,c]=coord(1.81,-13.423);
        boat(a-3.091,c+.019,1.341);boat(a+3.467,c+.214,1.47);
        rectangle(a-6.2,c-.416,13.47,1.512,'#ae593b',ink);
        for(let j=0;j<10;j++){
          rectangle(a-5.74+j*1.28,c-.184,.72,.52,ink);
          line(a-5.62+j*1.28,c+.871,a-4.96+j*1.28,c+2.113,.159,fold);
        }
        building(a-1.15,c-3.419,3.381,3.137);
      }else if(title==='chuncheon'){
        for(const [x,z] of [[1.371,-11.15],[-10.732,-15.79]]){
          const [a,c]=coord(x,z);
          for(let i=0;i<8;i++)rectangle(a-5,c-1.55+i*.398,10.121,.394,'#986740',ink,.059);
          for(const q of [-1,0,1])line(a+q*3.01,c-1.711,a+q*3.01,c+1.629,.177,ink);
          line(a-3.91,c+1.341,a+4.154,c-1.651,.177,fold);
        }
      }else if(title==='ganghwa'||title==='gongju'){
        const [a,c]=coord(-2,-16);
        for(let j=-2;j<=2;j++)peak(a+j*4.1,c+5.5,7.624,6.981);
        const rise=title==='gongju';
        for(let j=-7;j<=7;j++){
          const h=rise?sin(j*.562)*1.512:0;
          rectangle(a+j*1.631,c+1.391+h,1.65,2.813,'#978771',ink,.127);
          rectangle(a+j*1.631+.13,c+.764+h,1.36,1.14,'#cebf9e',ink,.094);
          rectangle(a+j*1.631+.61,c+1.1+h,.413,.38,ink);
        }
        if(rise)building(a-6,c-3,5.17,3.78);
        boat(...coord(-5,-11),.787);
      }else if(title==='hoeryeong'){
        for(let j=0;j<71;j++)ellipse(range(3,96),range(z1-15,z1-1.16),range(.62,2.615),.53,'#f0f3e8',fold,.068);
      }else if(town.galleryPlan){
        boat(...coord(town.galleryPlan.cliff?9.41:-9.61,-16.91),.962);
      }else{
        boat(17, z1 - 4.3, 1.23);
        boat(37, z1 - 7.3, 0.79);
        if(!town.extension)boat(83,z1-5.21,.88);
      }

      if (theme === 'three') for (let i = 0; i < 3; i++) peak(coord(0,-15)[0]-8 + 8 * i, z1 - 4.25, 6.12, 10 + 4 * sin(i));
    } else if (capital) {
      boat(...coord(-10.8, -35.3), 0.74);
      boat(...coord(11, -35.7), 0.52);
    } else if (['garden', 'lotus'].includes(theme)) {
      for (let i = 0; i < 108; i++) {
        const a = rand() > 0.5 ? range(7, 40) : range(60, 90),
          z = range(z0 + 1, z1 - 1);
        ellipse(a, z, range(0.61, 1.09), 0.48, '#668056ad', '#334938', 0.09);
        if (i % 4 === 0) ellipse(a, z - 0.72, 0.49, 0.46, '#d78679', '#914127', 0.09);
      }
    }
  }
  if (theme === 'peaks') {
    for (let i = 0; i < 20; i++) {
      const [kx, ky] = coord((i % 2 ? -1 : 1) * (6 + Math.floor(i / 2) * 1.92), -11 + sin(i) * 2);
      peak(kx, ky, range(2.94, 5.63), range(6.8, 15.5), '#77694b');
    }
  }
  if (capital) {
    road(
      [
        [0, -137],
        [0, -42]
      ],
      1.6
    );
    road(
      [
        [0, -30],
        [0, 17]
      ],
      1.6
    );
    for (let d of [-1, 1]) {
      road(
        [
          [d * 13.7, -15.7],
          [d * 13.4, 9.9],
          [d * 13.7, 19]
        ],
        0.96
      );
      road(
        [
          [17 * d, -61],
          [17 * d, -42]
        ],
        0.83
      );
      road(
        [
          [17 * d, -30],
          [17 * d, -27.64]
        ],
        0.83
      );
    }
    for (const z of [-44.2, -29.1, -7.75, 11.78])
      road(
        [
          [-21, z],
          [-10, z + 0.21],
          [5, z - 0.22],
          [21, z]
        ],
        1
      );
  } else {
    const x = town.bridgeKind ? (town.crossings[0][0] + town.crossings[0][2]) / 2 : 0;
    road(
      [
        [x, port || town.bridgeKind ? -7 : -4],
        [0, -3],
        [0, 5],
        [0.3, 11],
        [0, 21]
      ],
      1.51
    );
    road(
      [
        [-14, 2.23],
        [-5, 1.91],
        [5, 2.23],
        [15, 2.69]
      ],
      0.73
    );
    road(
      [
        [-14, 15.36],
        [-4, 15.42],
        [4, 14.96],
        [13, 15.12]
      ],
      0.88
    );
  }

  if (town.extension) {
    const {id,x,z,boundary}=town.extension;
    const [l,t]=coord(21.53,boundary),[r,v]=coord(54.7,21.63);
    // A garden reached through the east wall. Draw the grounds as a
    // whole so water barriers and individual columns do not become houses.
    rectangle(l,t,r-l,v-t,'#f3e5c4',port?'#516655':fold,.193);
    for(let j=0;j<100;j++) {
      const u=range(l+.1,r-.81), y=range(t,v);
      line(u,y,u+range(.23,.73),y,.064,'#ba8b5347');
    }
    road([[15,2.69],[18,3.16],[21.51,3.37],[24.13,3.47]],.73);
    for(const [start,end] of [[boundary,1.48],[5.31,21.6]]) {
      const [a,c]=coord(21.36,start), [,y]=coord(21.36,end);
      rectangle(a-.394,c,.815,y-c,'#8b7159',ink,.114);
      for(let i=c;i<y;i+=.325)line(a-.38,i,a+.379,i,.081,ink);
    }
    const [door,dz]=coord(21.33,3.41);
    tiles(door-1.38,dz-1.89,2.76,1.41);
    for(const q of [-1,1])ellipse(door+q*1.14,dz-.41,.253,.237,red,ink,.082);
    const [cx,cy]=coord(x,z);
    function hall(center,depth,w,d,stack=false){
      const w0=unit*w,h=unit*d;
      building(center-w0/2,depth-h/2,w0,h);
      if(stack) tiles(center-w0*.361,depth-.85*h,w0*.722,h*.61);
    }
    function spire(z,stories){
      const [,a]=coord(x,z);
      const h=(stories>10?.576:.679)*unit;
      rectangle(cx-1.927*unit,a-unit*.726,3.854*unit,1.541*unit,'#b5ab95',ink,.12);
      for(let i=0;i<stories;i++){
        const w=(2.12-i*.989/(stories-1))*unit,y=a-unit*.531-i*h;
        rectangle(cx-w*.439,y-h*.919,w*.878,h,'#e4d6af',ink,.102);
        path([[cx-w,y-h*.854],[cx,y-h*1.346],[cx+w,y-h*.854],[cx+w*.716,y-h*.634],[cx-w*.721,y-h*.642]],.131,ink,'#918979',true);
      }
      line(cx,a-stories*h,cx,a-stories*h-1.884*unit,.212,ink);
      ellipse(cx,a-stories*h-1.643*unit,.246*unit,.212*unit,red,ink,.073);
    }
    if(id==='hapcheon'){
      road([[24.13,3.47],[23.13,8.18],[26.17,10.47],[x,11],[x,20.245]],.733);
      road([[x,11],[x,-9.815]],.971);
      road([[x-10.449,-3.46],[x+10.449,-3.46]],.711);
      for(const z of [-11.961,5.153]){
        hall(...coord(x,z),26.395,4.831);
        const [,a]=coord(x,z+2.19);
        for(const q of [-1,1])for(let j=0;j<=7;j++){
          const p=cx+q*(1.32+j*1.671)*unit;
          line(p,a-2*unit,p,a,.105,'#794a35');
          if(j<7)for(let k=1;k<=4;k++){
            const u=p+q*k*.331*unit;
            line(u,a-.198*unit,u,a-.816*unit,.079,ink);
          }
        }
        if(z>0) {
          ellipse(cx,a-1.041*unit,1.092*unit,1.113*unit,ink);
          rectangle(cx-1.062*unit,a-1.08*unit,2.124*unit,1.28*unit,ink);
        }
      }
      for(const q of [-1,1])hall(...coord(x+q*11.849,-3.455),2.48,4.856);
    } else if(id==='pyeongchang'||id==='myohyang'){
      const moon=id==='pyeongchang';
      road([[24.13,3.47],[28.4,6.2],[x-3.8,10.2],[x,18.67]],.774);
      road([[x,18.67],[x-.25,7.21],[x,-11.73]],1.008);
      hall(...coord(x,moon?-15.286:-16.697),moon?13.54:15.69,6.86);
      if(moon){
        spire(-3.626,9);
        ellipse(...coord(x,1),.839*unit,.638*unit,'#bbaa8b',ink,.178);
      }else{
        spire(-6.393,13);
        hall(...coord(x,2.011),15.46,4.294,true);
        spire(10.244,9);
      }
    } else if(id==='gyeongju') {
      road([[24.13,3.47],[27.49,4.87],[x,8.62],[x,18.85]],.79);
      road([[x,8.62],[x,-10.36]],.91);
      hall(...coord(x,-13.71),14.58,7.87);
      for(const q of [-1,1]){
        const [p,f]=coord(x+5.236*q,z),[u,a]=coord(x+13.249*q,-2.8);
        rectangle(u-1.19*unit,a-13.22*unit,2.38*unit,26.44*unit,'#ddc6a2',ink,.109);
        for(let j=-5;j<=5;j++)line(u-unit,a+2.66*j*unit,u+unit,a+2.66*j*unit,.114,red);
        rectangle(p-2.36*unit,f-1.34*unit,4.72*unit,3.11*unit,'#d4bf94',ink,.16);
        for(let j=0;j<3;j++){
          const w=unit*(2.1-.36*j), y=f-(.26+1.567*j)*unit;
          rectangle(p-.63*w,y-.95*unit,w*1.26,1.17*unit,'#eee1bf',ink,.13);
          const top=q===1?y-1.01*unit:y-.729*unit;
          for(const k of [-1,1]){
            line(p+k*w,y,p,top,.294,ink);
            if(q===1)line(p+k*.88*w,y,p+k*.89*w,y-.961*unit,.098,ink);
          }
          line(p-w,y,p+w,y,.197,ink);
        }
        line(p,f-3.39*unit,p,f-(q>0?5.84:4.49)*unit,.172,ink);
      }
    } else if(id==='andong'){
      const [,water]=coord(x,18.028);
      rectangle(l,water,r-l,v-water,'#9bb9ae','#416359',.137);
      for(let j=0;j<20;j++){
        const u=range(l+.24,r-2.13),d=range(water+.11,v-.062);
        line(u,d,u+range(.54,1.964),d-.06,.097,j%3?'#ebf5d8':'#557267');
      }
      boat(cx-3.092*unit,water+2.91*unit,.71);
      road([[24.13,3.47],[26.41,5.438],[x,8.87],[x,16.473]],.71);
      road([[x,8.87],[x,-13.761]],.74);
      hall(...coord(x,-14.15),12.862,5.49);
      for(const q of [-1,1]){
        hall(...coord(x+q*11.904,-9.284),4.84,7.52);
        for(let j=0;j<7;j++)line(cx-1.27*unit,cy+(2.21+j*.36)*q*unit,cx+1.27*unit,cy+(2.21+j*.36)*q*unit,.108,fold);
      }
      rectangle(cx-9.58*unit,cy-2.19*unit,19.16*unit,4.38*unit,'#d5ad81',ink,.122);
      for(let j=-3.5;j<=3.5;j++)line(cx+2.72*j*unit,cy-1.84*unit,cx+2.72*j*unit,cy+1.98*unit,.29,'#794932');
      tiles(cx-10.542*unit,cy-3.37*unit,21.08*unit,3.84*unit);
    } else if(id==='cheongju'){
      road([[24.13,3.47],[32.57,4.41],[x,6.43],[x,17.421]],.634);
      road([[x,6.43],[x,-1.611]],.71);
      for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
        if(j===1&&k===1)continue;
        ellipse(...coord(x+j*2.689,-14.31+k*2.737),.454*unit,.391*unit,'#b8a786',ink,.073);
      }
      for(const q of [-1,1]){
        hall(...coord(x+q*12.176,-5.831),5.31,12.765);
        rectangle(cx+q*.744*unit-.27*unit,cy-2.479*unit,.54*unit,3.79*unit,'#d1bd9f',ink,.151);
      }
      rectangle(cx-.337*unit,cy-8.121*unit,.674*unit,9.442*unit,'#544034',ink,.097);
      for(let j=0;j<20;j++)line(cx-.319*unit,cy+(1.28-j*.468)*unit,cx+.319*unit,cy+(1.28-j*.468)*unit,.072,'#ecd0a4');
    } else if(id==='suwon') {
      const [u,a]=coord(x-10.31,-22.91),[w,c]=coord(x+10.31,3.403);
      rectangle(u,a,w-u,c-a,'#9dbbb0','#31574b',.171);
      for(let i=0;i<162;i++){
        const j=range(u+.29,w-1.51),y=range(a+.3,c-.13);
        line(j,y,j+range(.311,1.409),y-.081,.081,i%4?'#eaf6de':'#5b807d');
      }
      road([[24.13,3.47],[25.67,4.21],[x,7.23],[x,11.54]],.629);
      road([[25.67,4.21],[26,-6.3],[x,-6.3],[49.61,-6.3],[49.61,4.46],[x,7.23]],.483);
      for(const h of [x-11.83,x+11.83]) {
        const [sx,y]=coord(h,z);
        rectangle(sx-1.51*unit,y-2.16*unit,3.02*unit,7.81*unit,'#d6c6aa');
        for(let j=2;j<5.66;j+=.38)line(sx-1.61*unit,y+j*unit,sx+1.61*unit,y+j*unit,.082,ink);
      }
      rectangle(u,cy-2.19*unit,w-u,4.38*unit,'#c4b592',ink,.122);
      for(let j=-3;j<=3;j++){
        const mx=cx+j*unit*2.71;
        ellipse(mx,cy+2.064*unit,1.089*unit,1.31*unit,'#8ea8a1',ink,.123);
        for(let k=0;k<8;k++){
          const f=PI*k/7;
          line(mx+cos(f)*1.091*unit,cy+(2.06-sin(f)*1.31)*unit,mx+cos(f)*1.236*unit,cy+(2.04-sin(f)*1.52)*unit,.065,ink);
        }
      }
      hall(cx,cy-1.16*unit,10.14,3.84);
    } else if(id==='jeju'||id==='tongyeong') {
      road([[24.13,3.47],[26.27,8.98],[32,11.32],[x,11.32],[x,17.86]],.691);
      road([[x,11.32],[x,5.96]],.879);
      const w=id==='jeju'?13:19.41;
      rectangle(cx-(w+1.4)*unit/2,cy-unit*4.53,(w+1.4)*unit,unit*9.06,'#d7c9a9');
      hall(cx,cy-.41*unit,w,7.73);
      for(let j=0;j<4;j++)line(cx-2.1*unit,cy+(4.68+j*.29)*unit,cx+2.1*unit,cy+(4.68+j*.29)*unit,.124,fold);
    } else {
      const inner=id==='hamheung', double=id==='jeonju'||id==='pyeongyang';
      road([[24.13,3.47],[26.17,6.67],[29.56,10.37],[x,11.23],[x,16.24]],.681);
      road([[x,11.23],[x,inner?-5.61:z-6.37]],.879);
      const depth=inner?5.58:z;
      const y=coord(x,depth)[1];
      for(const side of [-1,1]){
        const w=15*unit, a=side===-1?cx-17*unit:cx+2*unit;
        rectangle(a,y-.77*unit,w,1.54*unit,'#978673',ink);
        for(let j=0;j<13;j++)rectangle(a+j*w/13,y-.76*unit,w/13-.164,.531*unit,'#dbceae',ink,.069);
        if(id==='jeonju'){
          const arc=[];
          for(let j=0;j<=17;j++)arc.push(coord(x+side*8.88*cos(j*.076),z+4.02+8.88*sin(j*.076)));
          path(arc,1.64*unit,fold);path(arc,1.31*unit,'#bdad94');
          arc.forEach(([a,c])=>ellipse(a,c,.314*unit,.23*unit,cream,ink,.069));
        }
      }
      if(inner)hall(cx,cy,13.79,6.637);
      hall(cx,y-unit,inner?9.34:id==='pyeongyang'?16.41:12.737,inner?3.86:4.63,double);
      ellipse(cx,y+.973*unit,1.366*unit,1.259*unit,cream,ink,.143);
    }
  }
  if(town.trail){
    const id=town.stop.id, u=unit;
    // Coordinates share the bends, doors, landings and shore of the
    // walkable model. A small vignette records each western side path.
    const dot=(x,z,r,h,fill)=>ellipse(...coord(x,z),r*u,h*u,fill,ink,.096);
    const hill=(x,z,w,h,tone)=>peak(...coord(x,z),w*u,h*u,tone);
    const tree=(x,z,h,kind='pine')=>pine(...coord(x,z),h*u,kind);
    const rule=(x,z,w,h,c)=>rectangle(...coord(x,z),w*u,h*u,c,fold,.097);
    const bank=(a,b,width)=>path(a.map(v=>coord(...v)),u*width,b);
    const inkstone='#766c59';
    const hedges=id==='yeongbyeon';
    const snow=id==='gapsan';
    const routes=[[],[]];
    for(const [i,d] of [-1,1].entries()){
      routes[i].push([-2,3.1],[-18,3.1]);
      if(d===1)routes[i].push([-18,14.13]);
      for(let j=0;j<26;j+=2){
        const x=-21-j;
        routes[i].push([x,(d===-1?3.15:14.24)+d*(.624*sin(j*.324)+.41*sin(j*.62))]);
      }
    }
    for(let j=0;j<14;j++){
      const x=-24-j*2.23;
      tree(x,19+range(-.31,.19),range(1.85,3.49),hedges?'azalea':'pine');
    }
    for(let j=0;j<7;j++)hill(-54+rand(),-4+j*3.6,3.4,range(2.74,6.97));
    road(routes[0],.774*u);
    road(routes[1].slice(1),.764*u);
    road([[-45,3.23],[-49,5.4],[-50.5,10.14],[-45,14.233]],.669*u);
    if(snow){
      const [cx,cy]=coord(-43,-15.71);
      for(let j=0;j<15;j++){
        const a=j*PI*2/15;
        hill(-43+cos(a)*12.44,-15.71+sin(a)*8.4,5.69,range(3.9,7.11),'#879193');
      }
      ellipse(cx,cy,11.11*u,6.36*u,'#75adae',ink,.161);
      ellipse(cx,cy,10.36*u,5.99*u,null,cream,.09);
      for(let j=0;j<70;j++){
        const a=rand()*PI*2,r=rand()*4.87*u;
        const rx=cx+1.92*r*sin(a),ry=cy+r*cos(a);
        line(rx,ry,rx+range(.41,1.19)*u,ry,.062,cream);
      }
      for(let j=0;j<7;j++)hill(-52.8+j*3.16,-6.91,2.455,1.974,'#92969a');
      road([[-42,3.31],[-44.71,-4.913]],.616*u);
    }else if(id==='bongsan'){
      const x=-43.29,z=3.66;
      for(const q of [-1,1]){
        for(let j=0;j<3;j++)rule(x+3.94*q-.42,z+3.648+j*2.981,.84,2.2,'#976041');
        for(const v of [z-1.742,z+5.949])tree(x+8.73*q,v,3.318,'maple');
      }
      rule(x-5.3,z-5.04,10.6,1.72,'#8e5436');
      for(let i=-1;i<=1;i++)rule(x+i*2.59-1.073,z-4.861,2.146,1.327,['#b44b32','#e7b755','#34656e'][i+1]);
      dot(x,z,2.57,2.57,'#ab4126');
      dot(x,z,2.153,2.153,'#e3b976');
      dot(x,z,1.389,1.282,'#fff2cd');
      for(const q of [-1,1]){
        dot(x+q*.569,z-.35,.309,.327,'#33211d');
        dot(x+q*4.131,z-4.03,.745,.764,'#efd0a3');
      }
      dot(x,z+.304,.514,.357,'#af3d22');
      for(const v of [z-1.742,z+5.949]){
        const pts=Array.from({length:13},(_,j)=>[x+1.046*(j-6),v+.664*sin(PI*j/12)]);
        bank(pts,inkstone,.092);
        for(const [j,pt]of pts.entries())dot(...pt,.169,.255,['#b83720','#295b59','#daa231'][j%3]);
      }
    }else if(id==='geumgang'){
      for(const d of [-1,1])for(let i=0;i<5;i++) hill(-41+d*(3.4+2.596*i),-9.75+range(-1.9,1.41),5.87,range(8,15.44));
      for(let j=0;j<11;j++){
        const p=-42+j*.186;
        bank([[p,-21.41],[p-.34,-15],[p+.58,-10.47],[p+.17,-8.87]],j%3?cream:'#387577',.21);
      }
      dot(-41,-8.82,3.34,.722,'#d7ead8');
    }else if(id==='danyang'){
      for(const d of [-1,1])hill(-43+6.34*d,-3.21,6.97,7.648);
      bank([[-50,-6],[-48,-7],[-45,-7.65],[-41,-7.43],[-37,-6.44]],inkstone,2.083);
      bank([[-50,-6.316],[-48,-7.318],[-45,-7.983],[-41,-7.749],[-37,-6.804]],'#c1ac88',1.067);
      for(const d of [-1,1])tree(-43+5.52*d,-9,3.2);
    }else if(id==='damyang'){
      const stream=Array.from({length:21},(_,j)=>[-36.685+.547*sin((-7+j*1.092)*.792),-7+j*1.092]);
      bank(stream,fold,2.978);
      bank(stream,'#9fc2b6',2.74);
      rule(-45.5,-2.671,16.36,.491,'#a58f75');
      for(const span of [3.287,10.07])for(let k=0;k<5;k++)rule(-38.72+k*.806,span-.717,.742,1.401,'#c6bda4');
      for(let j=0;j<10;j++)for(const d of [-1,1])tree(-41+d*9.36,-3+j*1.9,range(2.1,3.92),'bamboo');
      building(...coord(-46.38,-5.68),7.23*u,6.432*u);
    }else if(id==='dongnae'){
      const wall=Array.from({length:17},(_,j)=>[-41.27+12.23*cos(.544+j*.1598),2+12.23*sin(.544+j*.1598)]);
      for(const trace of [wall,[[-52.47,2],[-29.34,2]]]){
        bank(trace,ink,1.862);bank(trace,'#bda78c',1.594);
      }
      for(const pt of wall)rectangle(...coord(...pt),u*.594,u*.423,'#f3dfbb',ink,.091);
      building(...coord(-46.16,-3.21),9.845*u,5.83*u);
      dot(-41.25,2,.977,.957,cream);
    }else if(id==='hwangju'){
      for(let j=0;j<5;j++)for(let i=0;i<2;i++){
        const x0=-37+j*2.48,z0=i*8.901-5.69;
        rule(x0,z0,2.29,6.47,'#d8b86a');
        for(let k=0;k<4;k++)bank([[x0+.21+k*.467,z0+.16],[x0+.21+k*.467,z0+6]],'#8f7847',.083);
      }
      rule(-53,-.852,10.571,1.693,'#83b4b2');
      building(...coord(-43.4,-5.18),5.911*u,5.393*u);
      dot(-44.51,.06,2.23,2.23,'#d8b783');
      for(let k=0;k<6;k++)line(...coord(-44.51+cos(k*.523)*2.214,.06+sin(k*.523)*2.214),...coord(-44.51-cos(k*.523)*2.214,.06-sin(k*.523)*2.214),.16,ink);
    }else if(hedges){
      for(let j=0;j<14;j++){
        hill(-49+j*1.78,-3.51,3.248,range(2,6.426));
        for(const k of [0,8.11,17.41]){
          tree(-49+j*1.78,k,2.414,'azalea');
          for(let v=0;v<6;v++)ellipse(...coord(-49+j*1.78+range(-1,1),k+range(-2.7,-.47)),.32*u,.23*u,'#c54265c4');
        }
      }
    }else{
      for(const d of [-1,1])for(let k=0;k<4;k++)tree(-42+d*8.59,-1.7+k*3.516,3.97);
      for(const d of [-1,1])rule(-42.39+1.946*d,.14,1.286,2.924,'#897765');
      path([[-46,-1.2],[-44,-2.26],[-39,-2.38],[-37.611,-1.291],[-38.644,.486],[-45.44,.723]].map(p=>coord(...p)),.197,ink,'#ad9e80',true);
    }
    const title=snow?[-43.16,-17.13]:id==='geumgang'?[-48.87,-20.762]:[-37.4,-8.618];
    label(...coord(...title),town.trail.name);
  }

  if(town.history){
    for(const [l,t,r,v] of town.pools??[]){
      const [x,y]=coord(l,t),[a,c]=coord(r,v);
      rectangle(x,y,a-x,c-y,'#99beb4','#505e54',.163);
      for(let j=0;j<54;j++){
        const u=range(x,a-.71),z=range(y+.161,c-.13);
        line(u,z,u+range(.27,.773),z,.064,j%2?'#31595c':'#fffce6');
      }
      if(town.stop.key==='seoul')building(...coord(-22,-28),10*unit,6*unit);
      else for(const d of [-1,1])road([[0,7.5],[d*11.7,5],[d*11.7,-6.3],[0,-6.3]],.87);
    }
    for(const path of town.paths){
      road([[0,20],[0,32],[path.side*42,32]],.95);
      label(...coord(path.side*26,29),path.to.name+' 길');
      for(let j=0;j<5;j++)pine(...coord(path.side*(11+j*7),35.7),2.7,'pine');
    }
    if(town.transport){
      const z=town.transport.z;
      for(const d of [-1,1])line(...coord(-24,z+d*.7),...coord(24,z+d*.7),.14,ink);
      for(let x=-24;x<24;x+=1.2)line(...coord(x,z-1),...coord(x,z+1),.19,ink);
    }
    if(town.stop.key==='seoul')road([[0,-33],[0,0]],1.3);
  }
  if(town.exits){
    if(capital)for(const q of [-1,1])road([[0,12],[4*q,15],[4*q,21.5],[0,25]],.59);
    road([[0,capital?25:21],[0,junction]],capital?.81:1.29);
    const [gateX,gateY]=coord(0,27.89);
    line(gateX-2.26,gateY,gateX+2.26,gateY,.28,red);
    for(const q of [-1,1])ellipse(gateX+q*1.8,gateY,.222,.232,ink);
    for(const e of town.exits){
      const view=far?72:e.dir?(capital?57:23):(capital?21:10.1);
      const at=(d,offset=0)=>{
        const u=e.reverse?length-d:d;
        const p=world(e,u,bend(e,u)+offset);
        return [p.x,p.z];
      };
      const trace=[[0,junction]];
      for(let k=5;k<view;k+=2)trace.push(at(k));
      trace.push(at(view));
      if(e.water){
        const sea=trace.slice(4).map(p=>coord(...p));
        if(sea.length>1){
          path(sea,6.03,'#37605cbf');
          path(sea,5.68,'#a2c2b6');
          for(let j=0;j<sea.length;j++){
            const [x,y]=sea[j];
            for(let k=0;k<4;k++){
              const u=x+range(-2,2),v=y+range(-2,2);
              line(u,v,u+range(.33,1.4),v-.097,.089,k%2?'#fffce4cf':'#32646b7f');
            }
          }
        }
        road([[0,junction],at(11.6)],.95);
        boat(...coord(...at(far?34:14)),.76);
      }else{
        const atRoad=(u,v=0)=>coord(...at(u,v));
        const isBridge=isSpan(e.kind);
        const coast=e.kind==='coast';
        if(far&&coast){
          const side=bankSide(e);
          const water=(d,v)=>atRoad(d,side*v);
          const shore=d=>Math.max(4.1,forkWidth(e,d)+2.85)+.48*cos(d*.86)+.28*sin(d*2);
          const bank=Array.from({length:67},(_,i)=>water(i+19,shore(i+19)));
          // Keep the waves on the seaward side of the footpath. Fade the
          // outer edge back to paper like the washes at the map margins.
          const head=Array.from({length:28},(_,i)=>{
            const t=(i+1)/28;
            return water(19+2.14*sin(12*t)+.6*cos(i*2.44)-3*t,shore(19)+t*38);
          });
          const sea=path([...bank,water(85,45),...head.slice().reverse()],0,ink,null,true);
          b.save();
          b.clip(sea);
          const tint=b.createLinearGradient(...water(54,5),...water(54,43));
          tint.addColorStop(0,'#78a293');
          tint.addColorStop(.54,'#a2c3b3de');
          tint.addColorStop(1,'#adc7ae00');
          b.fillStyle=tint;
          b.fillRect(0,0,100,100);
          for(let i=1;i<=3;i++){
            const foam=bank.map((_,k)=>water(19+k,shore(19+k)+.84*i+.25*sin(i+k*.72)));
            path(foam,.12,i%2?'#fff9daaf':'#44645b8c');
          }
          for(let i=0;i<123;i++){
            const d=range(18,83),v=shore(d)+range(.6,25);
            const [x,y]=water(d,v);
            line(x,y,x+range(.25,1.52),y+.039,.081,i%2?'#fffce1cb':'#3761609f');
          }
          for(const d of [24,60,65]){
            const [x,y]=water(d,21+cos(d)*1.3);
            ellipse(x,y,1.53,.39,'#877d54','#28463f');
            peak(x,y,1.34,d===60?2.13:1.24,'#678b75');
          }
          boat(...water(48,15.6),.59);
          b.restore();
          path(bank,.19,'#4e5745');
          path([bank[0],...head.slice(0,17)],.12,'#4e5745ac');
          for(const [i,k] of [3,6,10,16].entries()){
            const [x,y]=head[k];
            const h=1.92+.69*sin(i*4);
            peak(x-e.dir*.7,y,1.16,h);
            if(i%2)pine(x-e.dir*1.5,y+.21,1.55,'pine');
          }
        }
        if(far&&isBridge){
          const points=Array.from({length:14},(_,k)=>atRoad(68.2+.751*cos(k*.641),-10+22*k/13));
          path(points,3.792,'#655c47');
          path(points,3.532,'#94baab');
          for(const [x,y] of points)for(let n=0;n<4;n++){
            const a=x+range(-1.03,.71),v=y+range(-.87,.531);
            line(a,v,a+.42,v+.035,.071,n%2?'#30545f':'#faf6d7');
          }
          if(e.kind==='falls'){
            const [x,y]=atRoad(67,e.index%2?-10:10);
            peak(x,y,2.239,4.158);
            path([[x+.256,y-3.5],[x,y-1.89],[x+.527,y-.113]],.433,'#fff7e1');
          }else boat(...atRoad(68,8.63),.37);
        }
        for(let d=13;d<(far?54:view);d+=far?3:2.36){
          const q=coast&&d>17?-bankSide(e):rand()<.5?1:-1;
          const [x,y]=coord(...at(d,q*range(5.6,9)));
          if(rand()<.3)peak(x,y,2.72,3.5);
          else pine(x,y,range(1.42,2.78),rand()<.25?'maple':'pine');
        }
        road(trace,far?.71:.88);
        if(forked(e)&&view>=22){
          const ridge=[];
          for(let d=15;d<=Math.min(view,54);d+=1.5)ridge.push(at(d,bankSide(e)*forkWidth(e,d)));
          road(ridge,.43);
          if(far){
            const [x,y]=coord(...at(34,bankSide(e)*forkWidth(e,34)));
            peak(x+1.11,y-1.04,1.77,2.97);
            ellipse(x,y,.49,.49,red);
          }
        }
        if(far){
          if(isBridge){
            const col=e.kind==='stone'?ink:fold;
            for(const q of [-1,1])path([atRoad(62,q*2.511),atRoad(72,q*2.511)],.184,col);
            for(let d=62;d<72;d+=1.631)path([atRoad(d,-2.51),atRoad(d,2.51)],.111,col);
          }else if(e.kind==='gate'){
            const [x,y]=atRoad(70);
            building(x-1.928,y-2.067,3.858,2.613);
          }else if(e.kind==='grain'||e.kind==='tea'){
            for(const q of [-1,1])for(let n=0;n<3;n++){
              const path0=Array.from({length:6},(_,i)=>atRoad(56+i*3,q*(5.16+n*2.431)));
              path(path0,.96,'#916741');
              path(path0,.712,e.kind==='tea'?'#7f9657':'#d69a42');
            }
          }else if(e.kind!=='coast'){
            for(const q of [-1,1])for(let k=0;k<4;k++){
              const [x,y]=atRoad(57.8+k*4.092,q*7.611);
              if(e.kind==='crag')peak(x,y,1.558,3.16);
              else if(['cloth','dry'].includes(e.kind)){
                line(x,y,x,y-1.017,.135,ink);
                rectangle(x,y-1.046,.711,.911,k%2?'#a05a35':'#fff0d7');
              }else{
                pine(x,y,1.892,e.kind==='fruit'?'maple':'pine');
                if(e.kind==='blossom')wash(x,y-1.071,1.294,1.471,'#e74d85c9');
              }
            }
          }
        }
      }
      const [x,y]=coord(...at(view));
      if(e.dir)label(x,y-3.68,byId.get(e.to).name+(e.water?' 배':' 길'));
      else label(x+5.37,Math.min(96.1,y-1.05),byId.get(e.to).name+(e.water?' 배':' 길'));
    }
  }
  if(capital){
    road([[0,-119],[-18,-119],[-19.25,-137.86],[-37.05,-137.86]],.542);
    road([[0,-119],[17.59,-119],[17.74,-151],[9,-164],[14,-180],[0,-181],[0,-169]],.528);
    for(const [l,t,r,v] of town.pools){
      if(t>0) continue;
      const [x,y]=coord(l,t),[a,c]=coord(r,v);
      rectangle(x,y,a-x,c-y,'#99beb4','#505e54',.163);
      for(let j=0;j<60;j++){
        const u=range(x,a-.71),z=range(y+.161,c-.13);
        line(u,z,u+range(.27,.773),z,.054,j%2?'#31595c':'#fffce6');
        if(j%4===1&&c-y>5){
          ellipse(u,z,.178,.139,'#5a783e',ink,.049);
          if(j%3===0)ellipse(u,z-.2,.117,.093,'#e59384',red,.044);
        }
      }
    }
    const [cx,cy]=coord(0,-138);
    rectangle(cx-6,cy-3.81,12,7.34,'#dac8a4',ink,.128);
    for(let j=0;j<8;j++)line(cx-1.34,cy+3.5+j*.16,cx+1.34,cy+3.5+j*.16,.075,ink);
    for(const side of [-1,1]){
      for(let j=0;j<12;j++)ellipse(cx+1.62*side,cy+5.242+.391*j,.083,.137,ink);
      for(const z of [-82,-97.8,-111.5,-149.83]){
        const [x,y]=coord(0,z);
        rectangle(x+3.94*side-2.57,y-.364,5.14,.728,'#766244',ink,.091);
      }
      const [x,y]=coord(0,-111.5);
      rectangle(x+6.682*side-.36,y-15.76,.72,15.84,'#766244',ink,.123);
    }
    for(const [x,z,w,d,doubled] of [[0,-82,10,3,1],[0,-97.8,5,2.13,1],[0,-111.5,5,2.13,1],[0,-138,8.52,4.51,1],
      [0,-152.92,5.72,2.53,0],[-37,-138,8.249,5.44,0],[0,-167.72,3.71,2.38,0],[0,-19.8,6.58,2.98,1]]){
      const [a,c]=coord(x,z);
      if(z===-167.72)ellipse(a,c,2.18,1.78,'#b2a464',ink,.126);
      if(x===-37){
        rectangle(a-w*.55,c-d*.51,w*1.1,d*1.19,'#efe1be',fold,.141);
        for(const dir of [-1,0,1])rectangle(a+4,c+dir*1.3,2.82,.623,'#f8eac8',fold,.094);
      }
      building(a-w*.5,c-d*.51,w,d);
      if(doubled)tiles(a-w*.428,c-.714*d,w*.856,d*.51);
    }
  }
  for (const [x, z, u, w] of town.blocks) {
    if(town.history&&(Math.abs(x)>30||u>=34||u-x>35||w-z>32||town.pools?.some(p=>p[0]===x&&p[1]===z)))continue;
    if(capital&&z<-62.02)continue;
    if(town.trail && x<=-20.9)continue;
    if(town.galleryPlan && z<-6.61 && (town.galleryPlan.remote || z<-17||u-x>2))continue;
    if(town.extension && (x>=20.98||x<=-26&&u>=21.5))continue;
    if(z>21.61&&w>25||w>=25&&u-x>3.8&&w-z>35)continue;
    const width = u - x,
      depth = w - z;
    if (
      Math.max(width, depth) < 1.23 ||
      x < left - 1.45 ||
      u > right + 1.45 ||
      z < top - 1 ||
      w > bottom + 2.7
    )
      continue;
    if (town.water && z < town.water[1] && w > town.water[0] && depth >= 8) continue;
    const [a, c] = coord(x, z),
      [d, e] = coord(u, w);
    const dx = d - a,
      dy = e - c;
    if (['citadel', 'wall'].includes(theme) && z < 0 && width > 5 && depth > 3 && Math.abs(x + u) < 2) {
      rectangle(a, c, dx, dy, '#a59a82', ink, 0.185);
      for (let j = 0; j < dy; j += 0.56) {
        line(a, c + j, d, c + j);
        for (let i = a + (j % 1) * 2; i < d; i += 1.22) line(i, c + j, i, c + j + 0.56, 0.081);
      }
      for (let j = 0; j < 7; j++) rectangle(a + (j * dx) / 7, c - 0.57, dx / 10, 0.78, '#c4b491');
      building(a + 0.7, c - dy * 0.42, dx - 1.4, dy * 0.37);
      for (const side of [-1, 1]) {
        const m = (a + d) / 2 + side * 3.61;
        line(m, c - 1, m, c - 8, 0.2, ink);
        path(
          [
            [m, c - 8],
            [m + side * 2.62, c - 7.19],
            [m, c - 5.27]
          ],
          0.1,
          ink,
          side > 0 ? '#ae4c2b' : '#2e423f',
          true
        );
      }
    } else if ((theme === 'tea' || theme === 'grain' || theme === 'village') && width > 9 && depth > 8) {
      rectangle(a, c, dx, dy, theme === 'tea' ? '#9ca77c' : '#dac68a');
      for (let j = 0; j < dy; j += 0.78)
        for (let i = 0; i < dx; i += 0.66) {
          const v = c + j + range(-0.1, 0.1);
          line(
            a + i,
            v,
            a + i + range(-0.22, 0.22),
            v - 0.55,
            0.106,
            theme === 'tea' ? '#47593a' : '#967132'
          );
        }
    } else if (
      (theme === 'stars' || theme === 'dunes') &&
      Math.min(width, depth) >= 2 &&
      Math.abs(x + u) > 3 &&
      z < 5
    ) {
      ellipse((a + d) / 2, (c + e) / 2, dx / 2, dy / 2, theme === 'stars' ? '#a2a46c' : '#988765', ink);
      for (let k = 0; k < 56; k++) {
        const cx = (a + d) / 2 + range(-0.43, 0.43) * dx,
          y = (c + e) / 2 + range(-0.2, 0.33) * dy;
        line(cx, y, cx + 0.29, y - 0.4, 0.091, '#384726');
      }
    } else if (Math.min(width, depth) < 2.4) {
      rectangle(a, c, dx, dy, '#ab9672');
      if (dx > dy) {
        for (let i = a + 0.43; i < d; i += 0.56) line(i, c, i, e, 0.11, ink);
        line(a, c, d, c, 0.21, ink);
      } else {
        for (let i = c + 0.42; i < e; i += 0.58) line(a, i, d, i, 0.11, ink);
        line(a, c, a, e, 0.21, ink);
      }
    } else if (theme === 'stars' && Math.abs(x + u) < 3 && z < 0) {
      const m = (a + d) / 2;
      for (let q = 0; q < 14; q++) {
        const r = dx * (0.52 - 0.017 * q);
        rectangle(m - r, e - q * 0.98, 2 * r, 0.91, '#c0b394', ink, 0.143);
        for (let j = 0; j < 5; j++)
          line(
            m - r + (j + 0.4 * (q % 2)) * r * 0.4,
            e - q * 0.98,
            m - r + (j + 0.4 * (q % 2)) * r * 0.4,
            e - q * 0.98 + 0.85,
            0.09
          );
      }
      rectangle(m - 1, e - 8, 2, 2, ink);
      rectangle(m - dx * 0.37, e - 14, dx * 0.74, 0.94, '#c0b394');
    } else if (
      !capital &&
      Math.abs(x + u) < 9 &&
      z < 0 &&
      depth < 5.6 &&
      width < 5.7 &&
      theme==='hermit'
    ) {
      rectangle(a, c, dx, dy, '#d1c2a0');
      for (let k = 0; k < 6; k++) tiles(a + k * 0.51, e - k * 1.73 - 2.6, dx - 1.02 * k, 1.13);
    } else if (width >= 2.4) {
      building(
        a,
        c,
        dx,
        dy,
        ['grain', 'village', 'basalt', 'winter', 'forest', 'dunes', 'loom'].includes(theme) && z > 0
      );
    }
  }
  for (const [x, z, u, w] of town.crossings) {
    if(town.extension && x>21 || town.galleryPlan?.remote)continue;
    const [a, c] = coord(x, z),
      [d, e] = coord(u, w);
    rectangle(a, c, d - a, e - c, '#d8c399', '#4b4031', 0.23);
    for (let i = c + 0.46; i < e; i += 0.57) line(a, i, d, i, 0.107);
    for (const k of [a, d]) for (let i = c; i < e; i += 1.35) ellipse(k, i, 0.23, 0.2, cream, ink);
  }
  if(town.galleryPlan){
    const p=town.galleryPlan;
    const {id,x,z,w,d,q,remote,path:stair,step0,step1,lot}=p;
    const [u,v]=coord(x,z),[a,c]=coord(stair,step0),[bX,bY]=coord(stair,step1);
    if(remote){
      for(let k=-3;k<=3;k++){
        const span=p.cliff?range(5.3,10.18):range(3.8,5.3);
        peak(u+k*unit*2.23,v+d*unit*.62,unit*3.18,span,p.cliff?'#91816d':'#7c916d');
      }
      road([[0,-3],[stair*.69,-3.66],[stair,-5],[stair,step0]],.585);
    }else if(lot)road([[0,-18],[-.19,-24.94],[stair,-26.81],[stair,step0]],.529);
    else road([[0,-17],[0,-18.95],[stair,-18.95]],.605);
    const y0=Math.min(c,bY),hh=Math.abs(c-bY);
    rectangle(a-1.227*unit,y0,unit*2.45,hh,'#d6c198',ink,.161);
    const count=Math.min(29,Math.round(p.h/.157));
    for(let j=1;j<count;j++)line(a-1.227*unit,y0+j*hh/count,a+1.227*unit,y0+j*hh/count,.087,fold);
    rectangle(Math.min(a,u)-1.21*unit,v-1.281*unit,Math.abs(a-u)+unit*2.42,unit*2.56,'#d6c198',ink,.171);
    if(id==='anju'||id==='namwon')building(u-(w*.5+4.31)*unit,v-2.881*unit,unit*4.903,unit*4.515);
    const num=remote?8:6;
    const depth=Math.min(w*.56,d*1.133)*unit;
    for(let j=0;j<num;j++){
      const t=u+w*unit*(j/(num-1)-.5);
      line(t,v-.2,t,v+depth*.461,.264,fold);
    }
    building(u-w*.5*unit,v-depth*.697,w*unit,depth*.903);
    label(u,v-depth*.78-1.47,p.name);
    if(id==='namwon'){
      const [a,c]=coord(-1.52,-12);
      const [l,t]=coord(1.52,-12);
      for(let j=-1.5;j<=1.5;j++){
        ellipse(a,c+j*unit*2.366,.51*unit,.78*unit,'#90b5b1',ink,.083);
        ellipse(l,t+j*unit*2.366,.51*unit,.78*unit,'#90b5b1',ink,.083);
      }
      label(a-unit*4.21,c,'오작교');
    }
  }
  for (const [x, z, h, maple, , type] of town.trees) {
    const [a, c] = coord(x, z);
    pine(a, c, Math.max(1.52, Math.min(5.38, h * (capital?.284:.52))), type || (maple ? 'maple' : 'pine'));
  }
  if (theme === 'basalt') {
    for (const d of [-1, 1]) {
      const [a, c] = coord(3.02 * d, -2.91);
      rectangle(a - 0.81, c - 3, 1.62, 3, '#69645b');
      ellipse(a, c - 3.12, 1.01, 1.22, '#807566', ink);
      ellipse(a, c - 4.1, 1.26, 0.91, '#514b44', ink);
      ellipse(a, c - 2.7, 0.3, 0.62, '#a29986', ink);
      for (const k of [-1, 1]) ellipse(a + k * 0.56, c - 3.16, 0.168, 0.139, ink);
      line(a - 0.42, c - 2.1, a + 0.39, c - 2.12, 0.18);
    }
    for (const [x, z, , , , kind] of town.trees) {
      if (kind !== 'orange') continue;
      const [a, c] = coord(x, z);
      for (let k = 0; k < 11; k++)
        ellipse(a + range(-1, 1), c - range(0.77, 2.66), 0.25, 0.24, '#da6c0c', fold, 0.06);
    }
  }
  for (const a of town.actors) {
    if (a.art != null && (!a.dayOnly || !night) && (!a.night || night) && !(capital&&a.variant)) {
      const [x, y] = coord(a.x, a.z);
      path(
        [
          [x, y - 1.1],
          [x - 0.39, y + 0.1],
          [x + 0.4, y],
          [x + 0.17, y - 0.85]
        ],
        0.076,
        ink,
        a.night ? '#537870' : a.art % 2 ? '#754531' : '#9f4939',
        true
      );
      ellipse(x, y - 1.29, 0.246, 0.31, cream, ink, 0.086);
      line(x - 0.3, y - 1.5, x + 0.26, y - 1.5, 0.123);
    }
  }
  b.restore();
  for (const [m, w] of [
    [0.65, 0.21],
    [1.11, 0.11],
    [1.54, 0.063]
  ])
    rectangle(m, m, 100 - 2 * m, 100 - 2 * m, null, fold, w);
  label(5.91, 7.32, town.stop.name + '읍도', true);
  ellipse(5.91, 7.32 + (town.stop.name.length + 2) * 2.3 + 1, 0.86, 0.84, red);
  label(94.12, 7.38, '북', true);
  if (capital) {
    for(const [x,z,name] of [[-33,-34,'버들냇가'],[34,-20,'숭례문'],[-36,-51,'대숲길'],[36,6,'운종가'],[32,-82,'광화문'],
      [-36,-118,'경회루'],[35,-136,'근정전'],[-28,-167,'향원정'],[31,-102,'금천']]){
      const [a,c]=coord(x,z);label(a,c,name);
      const to=x<0?-23:23;
      if(z!==-118)line(a+(x<0?1:-1),c+.981,...coord(to,z),.073,fold);
    }
  }
  if(town.extension){
    const {x,z,name}=town.extension;
    const [u,v]=coord(x+12.8,z<-4?z-5.51:z-10.13);
    label(u,v,name.replaceAll(' ',''),true);
  }
  // A direction arrow stays readable at every zoom; it is painted above
  // the route and below the round destination labels by the map viewer.
  const xy = (p) => toXY(coord(p.x, p.z));
  const preview = document.createElement('canvas');
  preview.width = preview.height = 212;
  preview.getContext('2d', { willReadFrequently: true }).drawImage(canvas, 0, 0, 212, 212);
  return { canvas, preview: preview.toDataURL(), size, night, xy,far };
}
