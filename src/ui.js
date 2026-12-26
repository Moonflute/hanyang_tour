// Mouse, keyboard, touch stick and map navigation.
import { bridges, isWaterBlock, places, start, area } from './places.js';

const $ = (i) => document.querySelector(i);
const clamp = (i, e, t) => Math.min(t, Math.max(e, i));

function makeMap({ blocks, trees }, teleport) {
  const mapX = (s) => 70 + s * 2.1;
  const mapZ = (s) => 135.6 + s * 2.1;
  $('#mapBridges').innerHTML = bridges
    .map(
      (s) =>
        '<rect x="' +
        mapX(s.x - s.half) +
        '" y="47.9" width="' +
        s.half * 4.2 +
        '" height="24.3" rx=".9" fill="#dccdb5"/>'
    )
    .join('');
  $('#mapBuildings').innerHTML = blocks
    .slice(0, -4)
    .filter((s) => !isWaterBlock(s) && (s[2] - s[0] > 1.65 || s[3] - s[1] > 1.85))
    .map(
      ([s, a, o, l]) =>
        '<rect x="' +
        mapX(s) +
        '" y="' +
        mapZ(a) +
        '" width="' +
        2.1 * (o - s) +
        '" height="' +
        2.1 * (l - a) +
        '" rx=".4"/>'
    )
    .join('');
  $('#mapTrees').innerHTML = trees
    .filter(([s, a]) => Math.abs(s) < 25 && a < 22 && a > -62)
    .map(
      ([s, a, o, l]) =>
        '<circle cx="' +
        mapX(s) +
        '" cy="' +
        mapZ(a) +
        '" r="' +
        o * 0.31 +
        '" ' +
        (l ? 'fill="#b46850"' : '') +
        '/>'
    )
    .join('');
  for (const { name: s, x: a, z: o, arrival: l } of places) {
    const c = document.createElement('button');
    c.textContent = s;
    c.style.left = mapX(a) / 1.4 + '%';
    c.style.top = mapZ(o) / 1.87 + '%';
    c.onclick = () => teleport(l);
    $('#destinations').appendChild(c);
  }
  return (s) => {
    $('#you').setAttribute(
      'transform',
      'translate(' + mapX(s.x) + ' ' + mapZ(s.z) + ') rotate(' + (s.yaw * 180) / Math.PI + ')'
    );
    Array.from($('#destinations').children).forEach((a, o) => {
      const l = places[o];
      const c = Math.abs(s.x - l.x) < 8.2 && Math.abs(s.z - l.z) < 5.2;
      const h = s.z < l.z && l.z < 10 ? 12 : -12;
      a.style.top = (mapZ(l.z) + (c ? h : 0)) / 1.87 + '%';
    });
  };
}

export function controls(town, player, audio, refresh) {
  const view = $('#view');
  const hud = $('#hud');
  const joystick = $('#joystick');
  const map = $('#mapDialog');
  const menu = $('#menuDialog');
  const sky = $('#skyDialog');
  const keys = new Set();
  const settings = {
    sensitivity: 1,
    bob: !matchMedia('(prefers-reduced-motion:reduce)').matches,
    wash: 1
  };
  let drag = null;
  let stick = null;
  let stickX = 0;
  let stickZ = 0;
  let running = false;
  let turnDelta = 0;
  let positionDirty = true;
  let paused = false;
  let lastTurn = 0;
  const stop = () => {
    drag = stick = null;
    stickX = stickZ = 0;
    running = false;
    keys.clear();
    joystick.firstElementChild.style.transform = '';
  };
  const close = () => {
    menu.close();
    map.close();
    sky.close();
  };
  const teleport = (C) => {
    close();
    stop();
    Object.assign(player, C);
    positionDirty = true;
    turnDelta = 0;
    refresh(true);
  };
  const updateMap = makeMap(town, teleport);
  const open = (C) => {
    const q = C.open;
    close();
    if (!q) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      stop();
      updateMap(player);
      hud.classList.remove('hidden');
      C.showModal();
    }
  };
  $('#skyButton').onclick = () => open(sky);
  $('#menu').onclick = () => open(menu);
  $('#atlas').onclick = () => open(map);
  $('#reset').onclick = () => teleport(start);
  for (let C of [map, menu, sky]) {
    C.querySelector('.close').onclick = () => C.close();
    C.onclick = (q) => {
      const j = C.getBoundingClientRect();
      if (
        q.target === C &&
        (q.clientX < j.left || q.clientX > j.right || q.clientY < j.top || q.clientY > j.bottom)
      ) {
        C.close();
      }
    };
    C.addEventListener('close', () => {
      view.focus({
        preventScroll: true
      });
      refresh();
    });
  }
  for (let C of ['sensitivity', 'wash', 'bob']) {
    const q = $('#' + C);
    if (C === 'bob') {
      q.checked = settings.bob;
    }
    q.oninput = () => {
      settings[C] = C === 'bob' ? q.checked : Number(q.value);
      refresh();
    };
  }
  function button(id, icon, label) {
    const buttonElement = $(id);
    buttonElement.querySelector('use').setAttribute('href', '#' + icon);
    buttonElement.title = label;
    buttonElement.setAttribute('aria-label', label);
  }
  $('#sound').onclick = async () => {
    await audio.toggle();
    const C = audio.enabled;
    button('#sound', C ? 'volume' : 'mute', C ? '소리 끄기' : '소리 켜기');
    $('#sound').setAttribute('aria-pressed', C);
  };
  function syncFull() {
    const full = document.fullscreenElement;
    button('#full', full ? 'shrink' : 'expand', full ? '전체 화면 종료 (F)' : '전체 화면 (F)');
  }
  if (!document.fullscreenEnabled) {
    $('#full').hidden = true;
  }
  $('#full').onclick = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      $('#full').hidden = true;
    }
    syncFull();
  };
  document.addEventListener('fullscreenchange', syncFull);
  function rotate(dx, dy) {
    const horizontal = dx * settings.sensitivity;
    player.yaw += horizontal;
    turnDelta += horizontal;
    player.pitch = clamp(player.pitch + dy * settings.sensitivity, -1.19, 1.29);
    refresh();
  }
  view.oncontextmenu = (C) => C.preventDefault();
  view.onpointerdown = (C) => {
    if (!(drag || document.pointerLockElement)) {
      drag = {
        id: C.pointerId,
        x: C.clientX,
        y: C.clientY
      };
      view.setPointerCapture(C.pointerId);
      $('#touchGuide').style.opacity = 0;
    }
  };
  view.onpointermove = (C) => {
    if (document.pointerLockElement === view) {
      rotate(C.movementX * 0.0022, -C.movementY * 0.0022);
      return;
    }
    if (!drag || drag.id !== C.pointerId) return;
    const q = C.pointerType === 'touch' ? 0.00555 : 0.00372;
    rotate((drag.x - C.clientX) * q, (C.clientY - drag.y) * q);
    drag.x = C.clientX;
    drag.y = C.clientY;
  };
  view.onlostpointercapture = (C) => {
    if (drag?.id === C.pointerId) {
      drag = null;
    }
  };
  view.ondblclick = async (C) => {
    if (!(C.pointerType === 'touch' || !view.requestPointerLock || matchMedia('(pointer:coarse)').matches))
      try {
        await view.requestPointerLock();
      } catch {}
  };
  document.addEventListener('pointerlockchange', () => {
    stop();
    hud.classList.toggle('locked', !!document.pointerLockElement);
  });
  function moveStick(event) {
    const bounds = joystick.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width * 0.5;
    const y = event.clientY - bounds.top - bounds.height * 0.5;
    const distance = Math.hypot(x, y);
    const radius = bounds.width * 0.39;
    stickX = x / Math.max(radius, distance);
    stickZ = -y / Math.max(radius, distance);
    running = distance > bounds.width * 0.69;
    joystick.firstElementChild.style.transform =
      'translate(' + stickX * radius + 'px,' + -stickZ * radius + 'px)';
    refresh();
  }
  joystick.onpointerdown = (C) => {
    stick = C.pointerId;
    joystick.setPointerCapture(stick);
    moveStick(C);
    $('#touchGuide').style.opacity = 0;
  };
  joystick.onpointermove = (C) => {
    if (stick === C.pointerId) {
      moveStick(C);
    }
  };
  joystick.onlostpointercapture = () => {
    stickX = stickZ = 0;
    stick = null;
    running = false;
    joystick.firstElementChild.style.transform = '';
  };
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    stop();
    audio.pause(paused);
    if (!paused) {
      refresh();
    }
  });
  const movement = [
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'KeyQ',
    'KeyE',
    'ShiftLeft',
    'ShiftRight',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown'
  ];
  window.addEventListener('keydown', (C) => {
    if (!(C.altKey || C.ctrlKey || C.metaKey)) {
      if (menu.open || map.open || sky.open) {
        if (!C.repeat && C.code === 'KeyT' && sky.open) {
          close();
        }
        if (!C.repeat && C.code === 'KeyM' && map.open) {
          close();
        }
        return;
      }
      if (movement.includes(C.code)) {
        C.preventDefault();
        keys.add(C.code);
        refresh();
      } else {
        if (!C.repeat) {
          if (C.code === 'KeyT') {
            open(sky);
          }
          if (C.code === 'KeyM') {
            open(map);
          }
          if (C.code === 'KeyF' && document.fullscreenEnabled) {
            $('#full').click();
          }
          if (C.code === 'Escape') {
            C.preventDefault();
            open(menu);
          }
          if (C.code === 'KeyH') {
            hud.classList.toggle('hidden');
          }
        }
      }
    }
  });
  window.addEventListener('keyup', (C) => keys.delete(C.code));
  const down = (...C) => (C.some((q) => keys.has(q)) ? 1 : 0);
  const needle = $('#needle');
  const location = $('#location');
  return {
    settings,
    get paused() {
      return paused || menu.open || map.open;
    },
    get skyOpen() {
      return sky.open;
    },
    get active() {
      return keys.size > 0 || drag || stick != null || positionDirty;
    },
    read(dt) {
      const spin = down('ArrowRight', 'KeyE') - down('ArrowLeft', 'KeyQ');
      if (spin) {
        rotate(spin * dt * 1.74, 0);
      }
      const right = down('KeyD') - down('KeyA') + stickX;
      const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + stickZ;
      const speed =
        (down('ShiftLeft', 'ShiftRight') || running ? 4.25 : 2.13) / Math.max(1, Math.hypot(forward, right));
      const heading = player.yaw;
      const turn = turnDelta;
      turnDelta = 0;
      return {
        dx: (Math.sin(heading) * forward + Math.cos(heading) * right) * speed * dt,
        dz: (-Math.cos(heading) * forward + Math.sin(heading) * right) * speed * dt,
        turn
      };
    },
    update(moving) {
      if (player.yaw !== lastTurn || positionDirty) {
        needle.style.transform = 'rotate(' + -player.yaw + 'rad)';
        for (const j of needle.querySelectorAll('text')) {
          j.style.transformOrigin = j.getAttribute('x') + 'px ' + j.getAttribute('y') + 'px';
          j.style.transform = 'rotate(' + player.yaw + 'rad)';
        }
        lastTurn = player.yaw;
      }
      const name = area(player);
      if (location.textContent !== name) {
        location.textContent = name;
      }
      hud.classList.toggle('walking', moving);
      positionDirty = false;
    }
  };
}
