// Coordinates were read from the town rings, ridges and port signs on the
// actual woodcut. They mark approximate destinations on a historical map.
import { coverage } from './world/coverage.js';
import { stops, provinces, byId } from './world/gazetteer.js';
export const prints = {
  daedong: [17837, 30000, '대동여지도'],
  seoul: [1888, 2616, '수선전도'],
  haejwa: [7133, 13548, '해좌전도']
};
export const marks = [
  [1874, 4241],
  [1874, 4425],
  [1616, 3955],
  [1565, 4107],
  [1899, 4097],
  [2654, 3519],
  [3109, 4268],
  [2758, 4406],
  [3226, 4514],
  [2351, 4048],
  [1895, 5070],
  [2591, 4727],
  [2370, 4682],
  [1678, 5323],
  [2106, 4949],
  [1910, 5548],
  [1832, 5960],
  [2056, 5841],
  [1518, 7228],
  [1846, 6383],
  [3229, 5650],
  [2852, 4998],
  [2742, 6433],
  [3193, 6169],
  [2565, 5611],
  [1111, 3843],
  [1293, 3435],
  [1286, 3326],
  [802, 3647],
  [1097, 3575],
  [1285, 3077],
  [343, 2324],
  [1547, 2371],
  [1188, 2620],
  [1235, 2465],
  [2390, 2287],
  [3737, 460],
  [3720, 1065],
  [2781, 1249],
  [2361, 2999]
].map(([x, y]) => [x * 4, y * 4]);
const centres = [
  [1813, 4180, 1010],
  [2780, 4100, 1360],
  [2111, 4940, 1220],
  [1910, 5960, 1350],
  [2960, 5668, 1540],
  [1110, 3560, 885],
  [1194, 2710, 1540],
  [3120, 1650, 2340]
];
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
const dist = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
// A 768 px tile is ~2.25 MiB decoded. Browsers keep the compressed files in
// their HTTP cache. The live DOM retains only visible cells at two scales.
export function viewer(root, { here, go, showProvince }) {
  const windowEl = root.querySelector('.print-window');
  const canvas = root.querySelector('.print-world');
  const minimap = root.querySelector('.index-map');
  const minimapFrame = minimap.querySelector('span');
  const markerLayer = root.querySelector('.map-pins');
  const scaleText = root.querySelector('.magnification');
  const zoomOut = root.querySelector('[data-tool="minus"]');
  const zoomIn = root.querySelector('[data-tool="plus"]');
  const pins = root.querySelector('[data-tool="pins"]');
  const atHome = root.querySelector('[data-tool="center"]');
  let x = 0,
    y = 0,
    scale = 1,
    W = 0,
    H = 0,
    w = 0,
    h = 0,
    base = 1;
  let local = null,
    localPins = true,
    chosen = -1,
    walk = null;
  let study = null,
    focus = null,
    readNames = true;
  const labels = new WeakMap();
  let source,
    levelCount,
    background,
    details,
    request = 0;
  let showMarks = true,
    raf = 0,
    delayed = 0,
    animation = 0,
    dragged = false;
  const pointers = new Map();
  const pixels = () => Math.min(devicePixelRatio, 1.72);
  function measure() {
    w = windowEl.offsetWidth;
    h = windowEl.offsetHeight;
    if(local?.timeline) {
      base=Math.min(w/(local.chart.unit*7.1),h/(local.chart.unit*16.7));
      // In landscape a sheet has generous side margins for the cartouche.
      if(w>h*1.04)base=h/(local.chart.unit*12.1);
      return;
    }
    base = Math.min(w / W, (h - Math.min(h * 0.16, 56)) / H);
  }
  function tileURL(level, col, row) {
    const file = source + '/' + level + '/' + col + '_' + row + '.webp';
    return window.inkTiles?.[file] ?? './plates/' + file;
  }
  const decodes = new WeakMap();
  function pendingTile(tile) {
    if (!decodes.has(tile)) decodes.set(tile, tile.decode());
    return decodes.get(tile);
  }
  function discardTile(tile) {
    tile.onerror = null;
    if (!tile.complete) tile.removeAttribute('src');
    tile.remove();
  }
  function clearTiles() {
    if (details) for (const tile of [...details.children]) discardTile(tile);
  }
  function drawTiles() {
    if (!source || !w || !h || local) return;
    const max = Math.min(window.inkLimit ?? levelCount, levelCount);
    const level = clamp(levelCount + Math.ceil(Math.log2(scale * pixels() * 0.83)), 0, max);
    const token = ++request,
      decoding = [];
    if (!level) {
      clearTiles();
      return;
    }
    const block = 768 * 2 ** (levelCount - level);
    const visible = new Set();
    const cells = coverage[source][level];
    const bounds = [x - w / (2 * scale), y - h / (2 * scale), x + w / (2 * scale), y + h / (2 * scale)];
    for (
      let j = Math.max(0, Math.floor(bounds[1] / block));
      j <= Math.min(cells.length - 1, Math.floor(bounds[3] / block));
      j++
    ) {
      for (
        let i = Math.max(0, Math.floor(bounds[0] / block));
        i <= Math.min(Math.ceil(W / block) - 1, Math.floor(bounds[2] / block));
        i++
      ) {
        if (!(cells[j] & (1 << i))) continue;
        const id = level + '-' + i + '-' + j;
        visible.add(id);
        const prior = details.querySelector('[data-cell="' + id + '"]');
        if (prior) {
          decoding.push(pendingTile(prior));
          continue;
        }
        const tile = new Image();
        tile.decoding = 'async';
        tile.draggable = false;
        tile.alt = '';
        tile.dataset.cell = id;
        tile.src = tileURL(level, i, j);
        // Round shared edges as a pair to prevent pale seams at fractional zoom.
        tile.style.cssText = `left:${i * block}px;top:${j * block}px;width:${Math.min(block, W - i * block) + 0.45 / scale}px;height:${Math.min(block, H - j * block) + 0.45 / scale}px`;
        tile.onerror = () => tile.remove();
        details.append(tile);
        decoding.push(pendingTile(tile));
      }
    }
    // A slow connection must not flash a magnified thumbnail between two
    // sharp scales. Retain the last decoded tiles until the new set is ready.
    const stale = [];
    for (const tile of [...details.children]) {
      if (visible.has(tile.dataset.cell)) continue;
      const [z, i, j] = tile.dataset.cell.split('-').map(Number);
      const size = 768 * 2 ** (levelCount - z);
      if (tile.complete && tile.naturalWidth && i * size < bounds[2] && j * size < bounds[3] &&
          (i + 1) * size > bounds[0] && (j + 1) * size > bounds[1]) stale.push(tile);
      else discardTile(tile);
    }
    for (const tile of stale.slice(0, -12)) discardTile(tile);
    Promise.allSettled(decoding).then(() => {
      if (token === request) for (const tile of stale) tile.remove();
    });
  }
  function localMarkers() {
    markerLayer.hidden = !localPins;
    if (!localPins) return;
    const screen = ([a, b]) => [w / 2 + (a - x) * scale, h / 2 + (b - y) * scale];
    const here = screen(local.position);
    const traveler = markerLayer.querySelector('.traveller');
    traveler.style.transform = `translate(${here[0]}px,${here[1]}px) rotate(${local.yaw}rad)`;
    const reserved = [here];
    const rings = markerLayer.querySelectorAll('button');
    const r = Math.max(12, Math.min(15, w * 0.041));
    // At low magnification a guide may be a step away from a shop. Use
    // fine leader lines to separate labels, leaving their true centres fixed.
    const leaders = [];
    for (const [i, p] of local.points.entries()) {
      const [u, v] = screen(p);
      const button = rings[i];
      button.hidden = u < 0 || u > w || v < 0 || v > h;
      if (button.hidden) continue;
      let best = null,
        cost = Infinity;
      for (let j = 0; j <= 5; j++) {
        for (let t = 0; t < (j ? 12 : 1); t++) {
          const radius = r * j * 0.9;
          const l = clamp(u + radius * Math.sin((t * Math.PI) / 6), r + 2, w - r - 2);
          const m = clamp(v + radius * Math.cos((t * Math.PI) / 6), r + 2, h - r - 2);
          const gap = reserved.reduce((d, [a, b]) => Math.min(d, Math.hypot(a - l, b - m)), 999);
          const overlap = Math.max(0, 2 * r + 3 - gap);
          const score = Math.hypot(u - l, v - m) + overlap * 8;
          if (score < cost) {
            best = [l, m];
            cost = score;
          }
        }
        if (cost <= r * j * 0.9 + 0.001) break;
      }
      const [l, m] = best;
      reserved.push(best);
      if (Math.hypot(u - l, v - m) > r) leaders.push(`M${u} ${v}L${l} ${m}`);
      button.style.transform = `translate(${l}px,${m}px)`;
      button.classList.toggle('selected', i === chosen);
    }
    markerLayer.querySelector('.leaders').setAttribute('d', leaders.join(''));
  }
  // In study mode the Korean labels are drawn above the original rings.
  // Keep only the visible names. They never call the travel handler.
  function annotations() {
    if (!study.places || !readNames) {
      markerLayer.hidden = true;
      return;
    }
    markerLayer.hidden = false;
    const nearby = scale >= 0.15;
    const seen = new Set(),
      placed = [];
    for (const item of focus ? [focus, ...study.places] : study.places) {
      const selected = item === focus;
      if ((!nearby && !selected) || seen.has(item)) continue;
      const px = w / 2 + (item.x - x) * scale,
        py = h / 2 + (item.y - y) * scale;
      if (px < -15 || px > w + 15 || py < -15 || py > h + 15) continue;
      const r = selected ? Math.min(192, Math.max(21, scale * 54)) : Math.max(10, scale * 42);
      const side = py < r + 37 ? 1 : -1;
      const a = clamp(px, 23, w - 23),
        b = py + (r + 15) * side;
      if (
        !selected &&
        (placed.some(([u, v]) => Math.abs(u - a) < 55 && Math.abs(v - b) < 31) ||
          b > h - 52 ||
          (a > w - 97 && b < h * 0.27))
      )
        continue;
      placed.push([a, b]);
      seen.add(item);
      let el = labels.get(item);
      if (!el) {
        el = document.createElement('button');
        el.className = 'reading-label';
        el.setAttribute('aria-label', item.area + ' ' + item.name + ' ' + item.hanja + ' 확대');
        el.innerHTML = '<span>' + item.name + '</span>';
        el.onclick = (e) => {
          if (study && (!dragged || e.detail === 0)) study.pick(item);
        };
        labels.set(item, el);
      }
      if (!el.parentNode) markerLayer.append(el);
      const value = `translate(${px}px,${py}px)`;
      el.style.transform = value;
      el.style.setProperty('--radius', r + 'px');
      el.firstChild.style.transform = `translate(${a - px}px,${b - py}px)`;
      el.classList.toggle('chosen', selected);
    }
    for (const p of study.shown) if (!seen.has(p) && !pointers.size) labels.get(p).remove();
    if (pointers.size) for (const p of study.shown) seen.add(p);
    study.shown = seen;
  }
  function clearMark() {
    focus = null;
    if (study) markers();
  }
  function examine(a, b, breadth, height, item, animate = true) {
    if (!study) return;
    focus = item;
    if (item) {
      readNames = true;
      pins.setAttribute('aria-pressed', true);
    }
    const k = Math.min((w * 0.92) / breadth, (h * 0.78) / height);
    change(a, b + Math.min(h * 0.044, 26) / k, k, animate);
  }
  function markers() {
    if (study) {
      annotations();
      return;
    }
    if (walk) {
      drawWalk();
      return;
    }
    if (local?.timeline) {
      const screen=([a,b])=>[w/2+(a-x)*scale,h/2+(b-y)*scale];
      local.labels(local.chart,screen,w,h,local.chart.unit*scale,local.shown,chosen);
      return;
    }
    if (local) {
      localMarkers();
      return;
    }
    if (!showMarks || source !== 'daedong') {
      markerLayer.hidden = true;
      return;
    }
    markerLayer.hidden = false;
    const large = scale < Math.max(base * 1.62, 0.029);
    const reserved = [];
    for (const button of markerLayer.children) {
      const { index, province } = button.dataset;
      const region = province !== undefined;
      if (region !== large) {
        button.hidden = true;
        continue;
      }
      const [a, b] = region ? centres[+province].map((v) => v * 4) : marks[+index];
      const px = w / 2 + (a - x) * scale,
        py = h / 2 + (b - y) * scale;
      // All rings stay at the correct position. Thin out secondary text as
      // the map is reduced until the eight regional names take over.
      button.hidden = px < -30 || py < -20 || px > w + 30 || py > h + 30;
      if (button.hidden) continue;
      button.style.transform = `translate(${px}px,${py}px)`;
      const tagX = clamp(px, 20, w - 20),
        tagY = py < 26 ? py + 19 : py - 18;
      const crowded = reserved.some(
        ([u, v]) => Math.abs(u - tagX) < (region ? 47 : 42) && Math.abs(v - tagY) < 25
      );
      button.classList.toggle('bare', crowded);
      button.classList.toggle('below', py < 26);
      if (!crowded) reserved.push([tagX, tagY]);
    }
  }
  function draw(immediate = false) {
    if (!source || !w || !h) return;
    const bound=local?.timeline?0.50:0.31;
    const spanX = Math.min(W / 2, (w * bound) / scale);
    const inset = !local?.timeline && scale <= base * 1.2 ? Math.min(h * 0.16, 56) * 0.5 : 0;
    const spanY = Math.min(H / 2, (h * bound) / scale);
    x = clamp(x, spanX, W - spanX);
    y = clamp(y, spanY, H - spanY);
    if (inset) y = H * 0.5 + inset / scale;
    canvas.style.transform = `translate(${w / 2 - x * scale}px,${h / 2 - y * scale}px) scale(${scale})`;
    // Reserve the inset only while zoomed. It doubles as a second navigator.
    minimap.hidden = !!local?.timeline || scale < base * 1.2;
    scaleText.hidden = !!local;
    minimapFrame.style.cssText = `width:${(w / scale / W) * 100}%;height:${(h / scale / H) * 100}%;left:${(x / W) * 100}%;top:${(y / H) * 100}%`;
    scaleText.textContent = '×' + Number((scale / base).toFixed(1));
    zoomOut.disabled = scale <= base * 1.001;
    zoomIn.disabled = scale >= 2.79;
    markers();
    clearTimeout(delayed);
    if (immediate) drawTiles();
    else delayed = setTimeout(drawTiles, 70);
  }
  function change(a, b, k, animate = false) {
    cancelAnimationFrame(animation);
    k = clamp(k, base, 2.8);
    if (!animate || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      x = a;
      y = b;
      scale = k;
      draw(true);
      return;
    }
    const from = [x, y, scale],
      start = performance.now();
    const curve = (now) => {
      const t = clamp((now - start) / 285, 0, 1),
        q = 0.5 - 0.5 * Math.cos(t * Math.PI);
      scale = from[2] * (k / from[2]) ** q;
      x = from[0] + (a - from[0]) * q;
      y = from[1] + (b - from[1]) * q;
      draw(t === 1);
      if (t < 1) animation = requestAnimationFrame(curve);
    };
    animation = requestAnimationFrame(curve);
  }
  function zoom(multiplier, px = w / 2, py = h / 2) {
    cancelAnimationFrame(animation);
    const next = clamp(scale * multiplier, base, 2.8);
    x += (px - w / 2) * (1 / scale - 1 / next);
    y += (py - h / 2) * (1 / scale - 1 / next);
    scale = next;
    schedule();
  }
  function schedule() {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        draw();
      });
  }
  function eventPos(e) {
    const r = windowEl.getBoundingClientRect();
    return [((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height];
  }
  function centre(index, animate = true) {
    change(...marks[index], Math.max(0.152, Math.min(0.38, Math.min(w, h) / 1840)), animate);
  }
  function district(id) {
    const [a, b, span] = centres[id];
    change(a * 4, b * 4, Math.min(w, h) / (span * 4), true);
  }
  function home(animate = true) {
    if (walk) {
      fitWalk(animate);
      return;
    }
    if (local?.timeline) return overview(animate);
    if (local?.fitPath) {
      local.fitPath(animate);
      return;
    }
    if (local) change(...local.position, Math.max(2 * base, scale), animate);
    else if (source === 'daedong' && !study) centre(here().number, animate);
    else change(W / 2, H / 2, base * (source === 'seoul' ? 1.27 : 1.02), animate);
  }
  // The clock always uses one projection. Swapping an ink layer must not
  // reset the focus of a pinch, nor steal the finger that's turning the dial.
  function chronicle(chart, locations, placeTags, select, blank) {
    const first = !local?.timeline;
    if(first) {
      dispose();
      source='local';
      W=H=chart.size;
      canvas.style.width=W+'px';
      canvas.style.height=H+'px';
      canvas.replaceChildren(chart.terrain,chart.canvas);
      atHome.title='산책지 보기';
      atHome.setAttribute('aria-label',atHome.title);
      pins.textContent='표식';
      pins.title='산책지 표시';
      pins.setAttribute('aria-pressed',true);
      windowEl.setAttribute('aria-label','시대 지도. 두 손가락으로 확대하고 고을 이름을 눌러 보세요.');
      windowEl.onclick=e=>{
        if(!dragged&&!e.target.closest('button'))blank();
      };
      markerLayer.hidden=false;
    }
    const view = local ?? {timeline:true, shown:true};
    local=view;
    view.chart=chart;
    const key=JSON.stringify([locations.map(c=>[c.key,c.name]),chart.points,chart.regions,chart.focus]);
    const details=JSON.stringify([chart.seats,chart.villages]);
    const moved=view.details!==details;
    view.details=details;
    const shifted=view.key!==key;
    const isOverview=view.overview&&Math.abs(scale-view.overview[2])<.001&&
      Math.abs(x-view.overview[0])<1&&Math.abs(y-view.overview[1])<1;
    if(shifted) {
      view.key=key;
      view.labels=placeTags(markerLayer,locations,chart.regions,(i,e)=>{
        if(!dragged||e.detail===0)select(i);
      });
    }
    if(first){
      measure();
      overview(false);
    } else {
      if(chart.repaint && !matchMedia('(prefers-reduced-motion:reduce)').matches){
        chart.canvas.getAnimations?.().forEach(a=>a.cancel());
        chart.canvas.animate?.([{opacity:.23},{opacity:1}],{duration:330,easing:'ease-out'});
      }
      if(shifted&&isOverview)overview(false);
      else if(shifted||moved)markers();
    }
    return (i,focus=false)=>{
      const changed=chosen!==i;
      chosen=i;
      const p=chart.points[i];
      if(focus&&p)change(p[0],p[1]+.06*h/scale,Math.max(base*1.46,scale),true);
      else if(changed)markers();
    };
  }
  function overview(animate=true){
    const {center,unit}=local.chart;
    // A little extra southern sea leaves space for the brass movement.
    const landscape=w>1.04*h;
    const north=local.chart.points.some(([,v])=>v<center[1]-4.45*unit);
    const clock=Math.min(335,Math.max(198,Math.min(w*.72,h*.322)))*.64+55;
    const usable=h-clock;
    const k=landscape?base:Math.max(base,Math.min(w/(unit*6.26),usable/(unit*(north?12.85:11.14))));
    const small=w<555 && landscape;
    change(center[0]+(landscape?unit*(small?1.81:.52):0),
       center[1]+(landscape?-unit*(north?.61:.18):(north?-unit*.69:unit*.04)+clock*.5/k),k,animate);
    if(!animate)local.overview=[x,y,scale];
  }
  function showEvent(){
    const focus=local?.chart?.focus;
    if(!focus)return;
    local.previous=[x,y,scale];
    const roll=root.closest('.folio').querySelector('.roll');
    const compact=w<=h*1.04;
    const k=Math.max(scale,base*1.47);
    // Centre in the free space beside or above the unrolled text.
    const dx=compact?0:Math.min(w*.25,roll.offsetWidth*.48);
    const dy=compact?Math.min(h*.27,roll.offsetHeight*.47):0;
    change(focus[0]-dx/k,focus[1]+dy/k,k,true);
  }
  function restoreEvent(){
    if(!local?.previous)return;
    change(...local.previous,false);
    local.previous=null;
  }
  function openVillage(chart, locations, choose) {
    dispose();
    source = 'local';
    local = chart;
    chosen = -1;
    W = H = chart.size;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    background = chart.canvas;
    canvas.replaceChildren(background);
    minimap.style.backgroundImage = 'url(' + chart.preview + ')';
    minimap.style.aspectRatio = '1';
    pins.hidden = atHome.hidden = false;
    pins.textContent = '표식';
    pins.title = '고을도 이름 표시';
    pins.setAttribute('aria-pressed', localPins);
    windowEl.setAttribute('aria-label', '고을도. 번호를 눌러 길 보기');
    markerLayer.innerHTML = `<svg class="callouts" aria-hidden="true"><path class="leaders"/></svg><div class="traveller" title="내가 선 자리"></div>`;
    const trace = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    trace.setAttribute('viewBox', `0 0 ${W} ${H}`);
    trace.classList.add('track');
    trace.innerHTML = '<polyline class="border"></polyline><polyline></polyline><circle r="15"></circle>';
    trace.style.display = 'none';
    canvas.append(trace);
    for (const [i, p] of locations.entries()) {
      const el = document.createElement('button');
      el.className = 'local-point';
      el.title = p.name;
      el.setAttribute('aria-label', p.name + ' 길 보기');
      el.dataset.to = i;
      el.textContent = i + 1;
      el.onclick = (e) => {
        if (!dragged || e.detail === 0) choose(i);
      };
      markerLayer.append(el);
    }
    measure();
    if (chart.magnify > 1) change(...chart.position, base * chart.magnify);
    else change(W / 2, H / 2, base);
    return (i, route, all) => {
      if (!local) return;
      chosen = i;
      trace.style.display = route ? 'block' : 'none';
      if (route) {
        const data = route.waypoints.map(chart.xy);
        for (const p of trace.querySelectorAll('polyline'))
          p.setAttribute('points', data.map((pt) => pt.join(',')).join(' '));
        trace.querySelector('circle').setAttribute('cx', data.at(-1)[0]);
        trace.querySelector('circle').setAttribute('cy', data.at(-1)[1]);
      }
      const [a, b] = local.points[i];
      if (route && all !== false && (local.magnify > 1 || all)) {
        const p = route.waypoints.map(chart.xy).concat(all ? local.points : [local.position, [a, b]]);
        const xs = p.map((q) => q[0]),
          ys = p.map((q) => q[1]);
        const l = Math.min(...xs),
          r = Math.max(...xs),
          t = Math.min(...ys),
          u = Math.max(...ys);
        if (all) {
          local.fitPath = (animate) => {
            const k = Math.max(
              base,
              Math.min((w * 0.76) / (r - l || 1), (h * 0.605) / (u - t || 1), base * 4.1)
            );
            change((l + r) * 0.5, (t + u) * 0.5 + (h * 0.067) / k, k, animate);
          };
          atHome.title = '유람길 전체 보기';
          atHome.setAttribute('aria-label', atHome.title);
          local.fitPath(false);
        } else
          change(
            (l + r) * 0.5,
            (t + u) * 0.5,
            Math.min((w * 0.78) / (r - l || 1), (h * 0.716) / (u - t || 1), base * 3.8),
            true
          );
      } else if (all === false) change(a, b, Math.max(base * 2.8, scale), true);
      else if (
        scale >= base * 1.3 &&
        (Math.abs(a - x) * scale > w * 0.4 || Math.abs(b - y) * scale > h * 0.32)
      )
        change(a, b, scale, true);
      localMarkers();
    };
  }
  function fitWalk(animate) {
    const xs = walk.points.map((p) => p[0]),
      ys = walk.points.map((p) => p[1]);
    const a = Math.min(...xs),
      b = Math.max(...xs),
      c = Math.min(...ys),
      d = Math.max(...ys);
    const k = Math.max(base, Math.min((w * 0.68) / (b - a || 1), (h * 0.59) / (d - c || 1), 0.245));
    change((a + b) / 2, (c + d) / 2 + (h * 0.062) / k, k, animate);
  }
  function openPath(path, select, id) {
    open('daedong', null, true);
    const points = path.map((p) => marks[byId.get(p.id).number]);
    walk = { path, points, selected: id };
    markerLayer.innerHTML = '<svg class="trail-ink" aria-hidden="true"></svg>';
    const line = markerLayer.firstChild;
    for (const [i, p] of path.entries()) {
      if (p.visit === null) continue;
      const btn = document.createElement('button');
      const name = byId.get(p.id).name;
      btn.className = 'town-ring on-route';
      btn.innerHTML = '<span>' + name + '</span>';
      btn.dataset.waypoint = i;
      btn.setAttribute('aria-label', name + ' 유람길 보기');
      btn.onclick = (e) => {
        if (dragged && e.detail > 0) return;
        select(i);
        locate(p.id, false);
      };
      markerLayer.append(btn);
    }
    windowEl.setAttribute('aria-label', '대동여지도 위 유람길. 붉은 선은 육로, 푸른 선은 뱃길입니다');
    atHome.title = '유람길 전체 보기';
    atHome.setAttribute('aria-label', atHome.title);
    for (let i = 1; i < path.length; i++) {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      if (path[i].water) e.setAttribute('class', 'by-boat');
      e.innerHTML = '<path class="rim"/><path/>';
      line.append(e);
    }
    fitWalk(false);
    function locate(id, focus = true) {
      walk.selected = id;
      const p = marks[byId.get(id).number];
      if (focus) change(p[0], p[1], Math.max(scale, 0.147), true);
      else markers();
    }
    return locate;
  }
  function drawWalk() {
    markerLayer.hidden = !showMarks;
    if (!showMarks) return;
    const spots = walk.points.map(([a, b]) => [w / 2 + (a - x) * scale, h / 2 + (b - y) * scale]);
    const groups = markerLayer.firstChild.children;
    for (let j = 0; j < groups.length; j++) {
      const [a, b] = spots[j],
        [u, v] = spots[j + 1];
      const shape = 'M' + a + ',' + b + ' L' + u + ',' + v;
      for (const line of groups[j].children) line.setAttribute('d', shape);
    }
    const occupied = [];
    for (const b of markerLayer.querySelectorAll('button')) {
      const n = Number(b.dataset.waypoint);
      const [u, v] = spots[n];
      b.hidden = u < -5 || v < -5 || u > w + 5 || v > h + 5;
      if (b.hidden) continue;
      b.classList.toggle('here', walk.path[n].id === walk.selected);
      b.style.transform = 'translate(' + u + 'px,' + v + 'px)';
      const width = b.firstChild.offsetWidth || 47;
      let best,
        cost = Infinity;
      const side = u < w * 0.5 ? 1 : -1;
      for (const [ix, iy] of [
        [0, -21],
        [0, 21],
        [side * (width * 0.52 + 8), 0],
        [-side * (width * 0.52 + 8), 0],
        [0, -40],
        [0, 40]
      ]) {
        const a = clamp(u + ix, width * 0.5 + 6, w - width * 0.5 - 6),
          f = clamp(v + iy, 14, h - 15);
        const overlaps = occupied.some(
          ([x, y, r]) => Math.abs(x - a) < (width + r) * 0.5 + 3 && Math.abs(y - f) < 26
        );
        const hit = spots.some(([x, y]) => Math.abs(a - x) < width * 0.5 + 6 && Math.abs(f - y) < 17);
        const value =
          Number(overlaps) * 120 +
          Number(hit) * 84 +
          Math.hypot(a - u, f - v) +
          Number(f > h - 55 || (a < 52 && f < 32)) * 50;
        if (value < cost) {
          cost = value;
          best = [a, f, width];
        }
      }
      occupied.push(best);
      b.firstChild.style.transform = 'translate(' + (best[0] - u) + 'px,' + (best[1] - v) + 'px)';
    }
  }
  function open(book, reading = null, defer = false) {
    dispose();
    windowEl.setAttribute(
      'aria-label',
      '고지도. 끌기, 방향키, 휠, 두 손가락으로 이동하고 확대할 수 있습니다'
    );
    study = reading;
    if (study) study.shown = new Set();
    pins.textContent = study ? '독음' : '표식';
    pins.title = study ? '지명 독음 표시' : '여행지 이름 표시';
    pins.setAttribute('aria-pressed', study ? readNames : showMarks);
    source = book;
    levelCount = coverage[source].length - 1;
    [W, H] = prints[source];
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    background = new Image();
    background.src = tileURL(0, 0, 0);
    background.alt = '';
    details = document.createElement('div');
    canvas.replaceChildren(background, details);
    minimap.style.backgroundImage = 'url(' + background.src + ')';
    minimap.style.aspectRatio = W + '/' + H;
    pins.hidden = book !== 'daedong';
    atHome.hidden = !!study || pins.hidden;
    markerLayer.replaceChildren();
    if (!defer && book === 'daedong' && !study) {
      for (const s of [here(), ...stops.filter((it) => it !== here())]) {
        const el = document.createElement('button');
        el.dataset.index = s.number;
        el.className = 'town-ring' + (s === here() ? ' here' : '');
        el.setAttribute('aria-label', s.name + '으로 이동');
        el.innerHTML = '<span>' + s.name + '</span>';
        el.onclick = (e) => {
          if (!dragged || e.detail === 0) go(s);
        };
        markerLayer.append(el);
      }
      for (const p of provinces) {
        const el = document.createElement('button');
        el.dataset.province = p.id;
        el.className = 'town-ring regional';
        el.innerHTML = '<span>' + p.name + '</span>';
        el.onclick = (e) => {
          if (!dragged || e.detail === 0) showProvince(p.id);
        };
        markerLayer.append(el);
      }
    }
    measure();
    if (!defer) home(false);
  }
  function dispose() {
    atHome.title = '현재 위치';
    atHome.setAttribute('aria-label', atHome.title);
    clearTimeout(delayed);
    cancelAnimationFrame(animation);
    cancelAnimationFrame(raf);
    raf = 0;
    request++;
    windowEl.onclick=null;
    chosen=-1;
    if(local?.timeline)for(const plate of [local.chart.canvas,local.chart.terrain]){
      plate.getAnimations?.().forEach(a=>a.cancel());
      plate.width=plate.height=1;
    }
    clearTiles();
    source = details = background = local = study = focus = walk = null;
    minimap.style.backgroundImage = '';
    dragged = false;
    pointers.clear();
    canvas.replaceChildren();
    markerLayer.replaceChildren();
  }
  function resize() {
    if (!source || !windowEl.offsetWidth) return;
    const k = base ? scale / base : 1;
    measure();
    if (local?.timeline && (k<1.18||local.overview?.[2]===scale)) return overview(false);
    if (walk || local?.fitPath) {
      home(false);
      return;
    }
    scale = clamp(k * base, base, 2.8);
    draw(true);
  }
  new ResizeObserver(resize).observe(windowEl);
  minimap.onclick = (e) => {
    const r = minimap.getBoundingClientRect();
    change(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, scale, true);
  };
  for (const b of root.querySelectorAll('[data-tool]'))
    b.onclick = () => {
      switch (b.dataset.tool) {
        case 'plus':
          change(x, y, scale * 1.73, true);
          break;
        case 'minus':
          change(x, y, scale / 1.73, true);
          break;
        case 'full':
          if(local?.timeline){overview();break;}
          change(W / 2, H / 2, base, true);
          break;
        case 'center':
          home();
          break;
        case 'pins':
          if(local?.timeline){
            local.shown=!local.shown;
            b.setAttribute('aria-pressed',local.shown);
            markers();break;
          }
          if (local) localPins = !localPins;
          else if (study) {
            readNames = !readNames;
            if (readNames && scale < 0.15) {
              if (focus) examine(focus.x, focus.y, 242, 225, focus);
              else centre(here().number);
            }
          } else showMarks = !showMarks;
          b.setAttribute('aria-pressed', local ? localPins : study ? readNames : showMarks);
          markers();
          break;
        case 'wide':
          b.setAttribute('aria-pressed', root.closest('.folio').classList.toggle('wide'));
          break;
      }
    };
  windowEl.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -240, 240) * 0.0024), ...eventPos(e));
  };
  windowEl.ondblclick = (e) => {
    if (!e.target.closest('button')) zoom(1.85, ...eventPos(e));
  };
  windowEl.onpointerdown = (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(animation);
    dragged = pointers.size > 0;
    const a = eventPos(e);
    pointers.set(e.pointerId, { point: a, initial: a });
    e.target.setPointerCapture(e.pointerId);
  };
  windowEl.onpointermove = (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const point = eventPos(e);
    if (!dragged && pointers.size === 1 && dist(p.initial, point) < 4) return;
    dragged = true;
    if (pointers.size === 1) {
      x -= (point[0] - p.point[0]) / scale;
      y -= (point[1] - p.point[1]) / scale;
    } else {
      const q = [...pointers.values()].find((o) => o !== p).point;
      const a = dist(q, p.point),
        b = dist(q, point);
      if (a > 6 && b > 6) zoom(b / a, ...q);
    }
    p.point = point;
    schedule();
  };
  windowEl.onlostpointercapture =
    windowEl.onpointerup =
    windowEl.onpointercancel =
      (e) => {
        pointers.delete(e.pointerId);
        if (!pointers.size && dragged && source) draw(true);
      };
  windowEl.onkeydown = (e) => {
    if (e.key === '+' || e.key === '=') zoomIn.click();
    if (e.key === '-') zoomOut.click();
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      x += (((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * w) / 4 / scale;
      y += (((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * h) / 4 / scale;
      draw(true);
    }
  };
  return { open, chronicle, showEvent, restoreEvent, openVillage, openPath, dispose, centre, district, change, resize, examine, clearMark };
}
