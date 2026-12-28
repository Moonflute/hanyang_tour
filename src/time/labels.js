// Keep the settlements on their true anchors. Move the paper tags and country
// names in screen space so very close neighbours stay separately tappable.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pigment = ['#393521', '#12514b', '#842d21', '#7b4812', '#473266'];
export function mapLabels(root, places, regions, choose) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  line.classList.add('callouts');
  line.innerHTML = '<path class="leads"/><path class="anchors"/>';
  root.replaceChildren(line);
  const states = regions.map(({ name, col }) => {
    const node = document.createElement('span');
    node.className = 'realm-name';
    node.style.color = pigment[col];
    node.textContent = name;
    root.append(node);
    return node;
  });
  const pins = places.map(({ name, key, kind, title }, i) => {
    const el = document.createElement('button');
    if (kind) el.dataset.field = key;
    else el.dataset.place = key;
    el.className = kind ? 'time-pin field-seal' : 'time-pin';
    el.innerHTML = '<span>' + (kind ? '현장' : name) + '</span>';
    el.setAttribute('aria-label', kind ? title + ' 현장 열기' : name + ' 산책 정보 열기');
    el.onclick = (e) => choose(i, e);
    root.append(el);
    return el;
  });
  const details = [];
  function printName(i, kind, title, x, y) {
    let node = details[i];
    if (!node) {
      node = document.createElement('span');
      node.setAttribute('aria-hidden', 'true');
      root.append(node);
      details.push(node);
    }
    node.hidden = false;
    if (node.className !== kind) node.className = kind;
    if (node.textContent !== title) node.textContent = title;
    node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  const edges = line.firstChild,
    dots = line.lastChild;
  const book = root.closest('.folio');
  const fixed = ['.cartouche', '.map-actions', '.map-tools', '.clock'].map((q) => book.querySelector(q));
  let bounds, boxes;
  return (chart, screen, w, h, unit, shown, chosen) => {
    // Read geometry only on first layout and orientation changes.
    if (bounds !== w + ':' + h) {
      bounds = w + ':' + h;
      const frame = root.getBoundingClientRect();
      boxes = fixed.map((el) => {
        const b = el.getBoundingClientRect();
        return [
          ((b.x + b.width / 2 - frame.x) * w) / frame.width,
          ((b.y + b.height / 2 - frame.y) * h) / frame.height,
          b.width / 2 + 3,
          b.height / 2 + 3
        ];
      });
    }
    const width = w < 380 ? 13 : w < 600 ? 14 : 16;
    const landSize = clamp(unit * 0.5, width + 4, width * 2.36);
    const occupied = boxes.slice();
    const low = boxes[3][1] - boxes[3][3];
    const lines = [],
      rings = [];
    const spots = chart.points.map(screen);
    if (chart.focus) occupied.push([...screen(chart.focus), unit * 0.43, unit * 0.43]);
    function tag(node, u, v, half, high, place, side, order) {
      const hide = u < 0 || v < 0 || u > w || v > h || (place && !shown);
      node.hidden = hide;
      if (hide) return;
      let best = null,
        cost = Infinity;
      const tries = place
        ? [
            [side * (half + 12), 0],
            [-side * (half + 12), 0],
            [0, -high - 10],
            [0, high + 10],
            [side * (half + 13), -32],
            [-side * (half + 13), -32],
            [side * (half + 13), 32],
            [-side * (half + 13), 32]
          ]
        : [[0, 0]];
      if (place) {
        tries.push([0, low - v - high - 4], [boxes[3][0] - boxes[3][2] - u - half - 4, 0]);
      }
      for (let j = 1; j <= (place ? 6 : 3); j++) {
        for (let i = 0; i < 12; i++)
          tries.push([Math.cos((i * Math.PI) / 6) * 18 * j, Math.sin((i * Math.PI) / 6) * 18 * j]);
      }
      for (const [dx, dy] of tries) {
        const x = clamp(u + dx, half + 4, w - half - 4),
          y = clamp(v + dy, high + 2, h - high - 2);
        let penalty = Math.hypot(x - u, y - v);
        // Keep text off the river markers when possible.
        if (place && !chart.focus && Math.abs(x - u) < half + 7 && Math.abs(y - v) < high + 4) penalty += 28;
        for (const [a, b, s, t] of occupied) {
          const mx = half + s + 2 - Math.abs(a - x),
            my = high + t + 1 - Math.abs(b - y);
          if (mx > 0 && my > 0) penalty += 260 + Math.min(mx, my) * 18;
        }
        for (const [a, b] of spots)
          if (shown && Math.abs(a - x) < half + 5 && Math.abs(b - y) < high + 4) penalty += 140;
        if (penalty < cost) {
          cost = penalty;
          best = [x, y];
        }
        if (cost < 0.1) break;
      }
      if (!place && cost > 115) {
        node.hidden = true;
        return;
      }
      const [x, y] = best;
      occupied.push([x, y, half, high]);
      node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (place) {
        node.classList.toggle('chosen', chosen === order);
        lines.push('M' + u + ' ' + v + 'L' + x + ' ' + y);
        rings.push('M' + (u - 3.35) + ' ' + v + 'a3.35 3.35 0 1 0 6.7 0a3.35 3.35 0 1 0 -6.7 0');
      }
    }
    root.style.setProperty('--pin-text', width + 'px');
    root.style.setProperty('--state-text', landSize + 'px');
    for (const [i, p] of places.entries()) {
      const [u, v] = spots[i];
      tag(
        pins[i],
        u,
        v,
        p.kind ? 23 : Math.max(23, (p.name.length * width + 21) / 2),
        21,
        true,
        u < w * 0.5 ? -1 : 1,
        i
      );
    }
    for (const [i, p] of regions.entries()) {
      const [u, v] = screen(p.point);
      tag(states[i], u, v, p.name.length * landSize * 0.4, landSize * 0.53, false, 1, i);
    }
    const size = clamp(unit * 0.158, 10, 16);
    root.style.setProperty('--land-text', size + 'px');
    let count = 0;
    const room = (x, y, a, b) =>
      x > a &&
      y > b &&
      x < w - a &&
      y < h - b &&
      !occupied.some(([u, v, s, t]) => Math.abs(u - x) < s + a + 2 && Math.abs(v - y) < b + t + 1);
    for (const p of chart.seats) {
      const [x, y] = screen(p);
      if (x < 0 || y < 0 || x > w || y > h) continue;
      printName(count++, 'seat', '', x, y);
      occupied.push([x, y, 8, 8]);
    }
    for (const items of [chart.toponyms, chart.villages]) {
      for (const { name, point, kind } of items) {
        if (unit < [0, 46, 100, 75][kind]) continue;
        const [x, y] = screen(point);
        if (x < 0 || y < 0 || x > w || y > h) continue;
        const village = kind === 3,
          half = (name.length * size + (village ? 13 : 0)) / 2;
        const tx = x + (village ? half - 3 : 0);
        if (!room(tx, y, half, size * 0.58)) continue;
        if (village && spots.some(([a, b]) => Math.hypot(x - a, y - b) < 15)) continue;
        const family = village ? 'village-label' : /[강하]$/.test(name) ? 'river-label' : 'peak-label';
        printName(count++, 'geo-label ' + family, name, tx, y);
        occupied.push([tx, y, half, size * 0.58]);
      }
    }
    for (; count < details.length; count++) details[count].hidden = true;
    edges.setAttribute('d', lines.join(''));
    dots.setAttribute('d', rings.join(''));
  };
}
