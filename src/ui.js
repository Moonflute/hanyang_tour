// Mouse, keyboard, touch stick and map navigation.
import { touchEditor, stickMotion } from './touch.js';
import { companion } from './ramble.js';
import { itinerary, ferry, scenicRoute } from './world/traveller.js';
import { advance } from './world/connections.js';
import { byId } from './world/gazetteer.js';
import { follow } from './world/lamplighter.js';
import { stroll } from './routes.js';
import { encounters } from './encounters.js';
import { atlas } from './atlas.js';
const $ = (i) => document.querySelector(i);
const clamp = (i, e, t) => Math.min(t, Math.max(e, i));

export function controls(town, player, audio, refresh, record, travel, state) {
  const view = $('#view');
  const hud = $('#hud');
  const joystick = $('#joystick');
  const map = $('#mapDialog');
  const pages = [...document.querySelectorAll('dialog.outing-page')];
  const dial = $('#streetTime');
  const menu = $('#menuDialog');
  const sky = $('#skyDialog');
  const keys = new Set();
  const settings = {
    sensitivity: 0.75,
    bob: !matchMedia('(prefers-reduced-motion:reduce)').matches,
    wash: 1
  };
  let drag = null;
  let stick = null;
  let stickX = 0;
  let stickZ = 0;
  let running = false;
  let turnDelta = 0;
  let looking = false;
  let positionDirty = true;
  let paused = false;
  let lastTurn = 0;
  const release = () => {
    turnDelta = 0;
    drag = stick = null;
    stickX = stickZ = 0;
    running = false;
    keys.clear();
    joystick.firstElementChild.style.transform = '';
    joystick.classList.remove('running');
  };
  const reach = touchEditor({ hud, menu, view, release, refresh });
  const words = $('#farewell');
  let wordsTimer;
  const clearWords = () => {
    clearTimeout(wordsTimer);
    words.hidden = true;
  };
  const farewell = (line,name=town.bearer.name) => {
    clearWords();
    words.querySelector('b').textContent = name;
    words.querySelector('span').textContent = line;
    words.hidden = false;
    wordsTimer = setTimeout(clearWords, 9600);
  };
  const stop = () => {
    clearWords();
    release();
    path.cancel();
  };
  const close = () => {
    for(const p of pages) if(p.open)p.close();
    if (story.open) story.close();
    if (reach.open) reach.close('cancel');
    menu.close();
    if (map.open) book.hide();
    sky.close();
  };
  const teleport = (C) => {
    close();
    stop();
    outing.end();
    story.land();
    state.altitude = 0;
    state.magic = null;
    boat.dock();
    Object.assign(player, C);
    positionDirty = true;
    turnDelta = 0;
    refresh(true);
  };
  const path = stroll(player, release, refresh);
  const boat = ferry(town, player, state, (goal) => {
    positionDirty = true;
    if (goal) {
      if (outing.current) outing.guide();
      else guided(goal);
    }
  });
  const passage = $('#aboard');
  passage.onclick = () => {
    if (state.sailing) {
      state.sailing.fast = true;
      refresh();
    }
  };
  function guided(goal) {
    outing.end();
    if (state.sailing) {
      state.sailing.goal = goal;
      return;
    }
    story.land();
    state.altitude = 0;
    const tour = itinerary(town, player, goal);
    if (tour) path.go(tour.place, tour.route);
    else path.cancel();
  }
  function enter(edge, opposite) {
    positionDirty = true;
    if (state.sailing) boat.cross(edge, opposite);
    else if (path.place?.outing) outing.guide();
    else if (path.place?.goal) guided(path.place.goal);
  }
  function depart() {
    const leg = path.place?.leg;
    if (!leg?.water || advance(leg, player) < 11.37) return;
    const p = path.place.arrival;
    if (Math.hypot(p.x - player.x, p.z - player.z) > 1.3) return;
    boat.board(leg, path.place.goal);
    path.cancel();
  }
  const openOutings = (id) => open(map, 'walk', id);
  const story = encounters({
    enterHouse:kind=>ui.enterHouse?.(kind),
    town,
    player,
    state,
    audio,
    record,
    refresh,
    travel,
    teleport,
    stop,
    release,
    guided,
    walkThere({name,place,parting}){
      clearWords();
      outing.end();
      const trip=place.wayside?scenicRoute(town,player,place):itinerary(town,player,town.stop.id,place)?.route;
      if(trip)path.go(place,trip,()=>farewell(parting,name));
      else farewell('여기서는 길이 좁군요. 고을도에서 다시 찾아보시겠어요?',name);
    },
    startFollow() {
      clearWords();
      outing.end();
      story.land();
      state.altitude = 0;
      return follow(town, player, path, farewell);
    },
    nextOuting: () => outing.next(),
    openOutings,
    bookmark: () => outing.bookmark,
    forget: () => outing.forget(),
    resume: (id, index) => outing.start(id, index, true)
  });
  const outing = companion({
    town,
    player,
    story,
    path,
    travel,
    teleport,
    state,
    refresh,
    record,
    book: openOutings
  });
  const book = atlas(
    map,
    town,
    player,
    audio,
    record,
    travel,
    teleport,
    (place, route) => {
      outing.end();
      story.land();
      state.altitude = 0;
      path.go(place, route);
    },
    guided,
    state,
    outing
  );
  const open = (C, print, detail) => {
    const q = C.open;
    close();
    if (!q) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      release();
      hud.classList.remove('hidden');
      if (C === map) book.present(print, detail);
      else C.showModal();
    }
  };
  $('#skyButton').onclick = () => open(sky);
  $('#menu').onclick = () => open(menu);
  $('#eras').onclick = () => open(map,'time');
  $('#atlas').onclick = () => open(map);
  $('#reset').onclick = () => teleport(town.start);
  for (let C of [map, menu, sky,...pages]) {
    if (C !== map) C.querySelector('.close').onclick = () => C.close();
    if (C !== map)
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
  const sensitivityKey = 'paldo-look-speed';
  const slider = $('#sensitivity');
  try {
    const saved = Number(localStorage.getItem(sensitivityKey));
    if (saved >= +slider.min && saved <= +slider.max) settings.sensitivity = saved;
  } catch {}
  const displaySpeed = () => {
    $('#speedValue').value = Math.round(settings.sensitivity * 100) + '%';
  };
  slider.value = settings.sensitivity;
  displaySpeed();
  slider.onchange = () => {
    try {
      localStorage.setItem(sensitivityKey, slider.value);
    } catch {}
  };
  for (let C of ['sensitivity', 'wash', 'bob']) {
    const q = $('#' + C);
    if (C === 'bob') {
      q.checked = settings.bob;
    }
    q.oninput = () => {
      settings[C] = C === 'bob' ? q.checked : Number(q.value);
      if (C === 'sensitivity') displaySpeed();
      refresh();
    };
  }
  function button(id, icon, label) {
    const buttonElement = $(id);
    buttonElement.querySelector('use').setAttribute('href', '#' + icon);
    buttonElement.title = label;
    buttonElement.setAttribute('aria-label', label);
  }
  const volume = () => {
    audio.volume(Number($('#music').value) / 100, Number($('#nature').value) / 100);
    if (!audio.enabled) $('#sound').click();
  };
  $('#music').onchange = $('#nature').onchange = volume;
  $('#sound').onclick = async () => {
    try {
      await audio.toggle();
    } catch {
      button('#sound', 'mute', '이 브라우저에서는 소리를 재생할 수 없습니다');
      return;
    }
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
    // Keep the last drag even if the pointer lifts before the next frame.
    // Looking around does not require recomputing every offscreen pose.
    looking = true;
  }
  view.oncontextmenu = (C) => C.preventDefault();
  view.onpointerdown = (C) => {
    if (!(drag || document.pointerLockElement)) {
      drag = {
        id: C.pointerId,
        originX: C.clientX,
        originY: C.clientY,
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
    // Don't turn the camera under a finger that is only tapping a person.
    if (
      !drag.moved &&
      Math.hypot(drag.originX - C.clientX, drag.originY - C.clientY) < (C.pointerType === 'touch' ? 5 : 2)
    )
      return;
    drag.moved = true;
    const q = C.pointerType === 'touch' ? 0.00555 : 0.00372;
    rotate((drag.x - C.clientX) * q, (C.clientY - drag.y) * q);
    drag.x = C.clientX;
    drag.y = C.clientY;
  };
  view.onpointerup = (C) => {
    if (C.pointerId !== drag?.id || C.button !== 0) return;
    const tapped =
      !drag.moved &&
      Math.hypot(drag.originX - C.clientX, drag.originY - C.clientY) < (C.pointerType === 'touch' ? 10 : 5);
    drag = null;
    if (tapped && !state.indoor && !story.open && !document.pointerLockElement) story.interact(C.clientX, C.clientY);
  };
  view.onlostpointercapture = (C) => {
    if (drag?.id === C.pointerId) {
      drag = null;
    }
  };
  view.ondblclick = async (C) => {
    if (!(
      story.open ||
      C.pointerType === 'touch' ||
      !view.requestPointerLock ||
      matchMedia('(pointer:coarse)').matches
    ))
      try {
        await view.requestPointerLock();
      } catch {}
  };
  document.addEventListener('pointerlockchange', () => {
    release();
    hud.classList.toggle('locked', !!document.pointerLockElement);
  });
  function moveStick(event) {
    const bounds = joystick.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width * 0.5;
    const y = event.clientY - bounds.top - bounds.height * 0.5;
    const radius = bounds.width * 0.39;
    const command = stickMotion(x, y, bounds.width, running);
    stickX = command.x;
    stickZ = command.z;
    if (command.running !== running) joystick.classList.toggle('running', command.running);
    running = command.running;
    joystick.firstElementChild.style.transform =
      'translate(' + stickX * radius + 'px,' + -stickZ * radius + 'px)';
  }
  joystick.onpointerdown = (C) => {
    if (stick != null || C.button !== 0) return;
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
  joystick.onlostpointercapture =
    joystick.onpointercancel =
    joystick.onpointerup =
      (C) => {
        if (stick !== C.pointerId) return;
        joystick.classList.remove('running');
        stickX = stickZ = 0;
        stick = null;
        running = false;
        joystick.firstElementChild.style.transform = '';
      };
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    release();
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
    if (dial.open || pages.some(p=>p.open)||reach.open || C.isComposing || C.target.matches?.('input[type="search"],#progressTime,select')) return;
    if (!(C.altKey || C.ctrlKey || C.metaKey)) {
      if ($('#crossing').classList.contains('open')) return;
      if (story.open) {
        if (!C.repeat && C.code === 'KeyB') story.close();
        return;
      }
      if (menu.open || map.open || sky.open) {
        if (!C.repeat && C.code === 'KeyT' && sky.open) {
          close();
        }
        if (!C.repeat && C.code === 'KeyM' && map.open) {
          close();
        }
        return;
      }
      if (state.indoor&&['KeyY','KeyB','KeyM','Space','Escape'].includes(C.code)){
        if(C.code==='Escape')$('#outside').click();
        if(!C.repeat&&state.tour?.info&&['KeyM','KeyY'].includes(C.code))$('#fieldMap').click();
        if(C.code==='Space' && C.target.tagName!=='BUTTON'){
           C.preventDefault();if(!C.repeat)$('#participate').click();
        }
        return;
      }
      if(!C.repeat&&C.code==='KeyR'&&!state.indoor)$('#turnYear').click();
      if(!C.repeat&&C.code==='KeyP')$('#album').click();
      if(!C.repeat&&C.code==='KeyV')$('#visits').click();
      if (C.code === 'Space' && C.target.tagName !== 'BUTTON') {
        C.preventDefault();
        if (!C.repeat) story.interact();
        return;
      }
      if (!C.repeat && C.code === 'KeyB') story.bag();
      if (!C.repeat && C.code === 'KeyL') story.light();
      if (movement.includes(C.code)) {
        C.preventDefault();
        keys.add(C.code);
        if (!C.repeat) refresh();
      } else {
        if (!C.repeat) {
          if (C.code === 'KeyT') {
            open(sky);
          }
          if (C.code === 'KeyY') open(map,'time');
          if (C.code === 'KeyM') {
            open(map);
          }
          if (C.code === 'KeyF' && document.fullscreenEnabled) {
            $('#full').click();
          }
          if (C.code === 'Escape') {
            C.preventDefault();
            if (state.aloft) story.land();
            else open(menu);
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
  const ui = {
    settings, open, farewell,
    walkRidge(to){
      const ridge=town['ridge-'+to], vista=town['way-'+to];
      if(!ridge||!vista)return;
      const place={...vista,spur:true};
      const route=scenicRoute(town,player,place);
      if(route)path.go(place,route,()=>farewell('여기에서 '+byId.get(to).name+' 쪽으로 길이 이어집니다.',place.name));
    },
    lead(trip,guide){
      const {place,route}=trip;
      const point=place.arrival;
      const goal=town.places.find(p=>p.arrival===point)?.name||town.stop.landmark;
      place.name=goal;
      let wait=0;
      const {site}=town.fair;
      const spirit={x:site.x,z:site.z,heading:Math.atan2(player.x-site.x,player.z-site.z)};
      place.update=(dt,eye,q)=>{
        wait+=dt;
        let p=eye,ahead=2.83;
        for(let j=q.index;j<q.p.length;j++){
          const next=q.p[j],dx=next.x-p.x,dz=next.z-p.z;
          const length=Math.hypot(dx,dz);
          if(length>ahead){p={x:p.x+dx* ahead/length,z:p.z+dz*ahead/length};break;}
          ahead-=length;p=next;
        }
        const u=wait<1.26?0:1-Math.exp(-dt*(wait<2.7?1.43:6));
        spirit.x+=(p.x-spirit.x)*u;spirit.z+=(p.z-spirit.z)*u;
        const a=Math.atan2(p.x-eye.x,p.z-eye.z)-spirit.heading;
        spirit.heading+=Math.atan2(Math.sin(a),Math.cos(a))*u;
        return wait<2.7?0:1.49;
      };
      place.finish=()=>{state.pathGuide=null;refresh();};
      state.magic={kind:'fireflies',elapsed:0,x:site.x,z:site.z,yaw:player.yaw};
      path.go(place,route,()=>farewell('이곳이 바로 '+goal+'이라네. 저 풍경을 마음에 담아 가게.',guide));
      state.pathGuide=spirit;
    },
    showMap: (print, detail) => open(map, print, detail),
    teleport,
    meetRunner: story.meetRunner,
    checkNearby: story.update,
    guided,
    enter,
    depart,
    boat,
    outing,
    stop,
    get speaker(){return !paused&&story.speaker;},
    get paused() {
      return paused || dial.open || pages.some(p=>p.open) || reach.open || menu.open || map.open || story.open;
    },
    get showWriting() {
      return words.hidden && !hud.classList.contains('hidden');
    },
    get skyOpen() {
      return sky.open;
    },
    get active() {
      return looking || !!state.sailing || path.active || keys.size > 0 || drag || stick != null || positionDirty;
    },
    read(dt) {
      if (sky.open) return { dx: 0, dz: 0, turn: 0 };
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
      const freeLook=looking;
      turnDelta = 0;
      looking = false;
      return path.read(dt, {
        freeLook,
        dx: (Math.sin(heading) * forward + Math.cos(heading) * right) * speed * dt,
        dz: (-Math.cos(heading) * forward + Math.sin(heading) * right) * speed * dt,
        turn
      });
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
      passage.hidden = !state.sailing || state.sailing.fast;
      $('#turnYear').hidden=!!(state.aloft||state.sailing||state.seated);
      const name = state.sailing
        ? byId.get(state.sailing.to).name + '행 나룻배'
        : state.tour?.label || town.stop.name + ' · ' + (state.indoor||town.area(player));
      hud.classList.toggle('sailing', !!state.sailing);
      if (location.textContent !== name) {
        location.textContent = name;
      }
      hud.classList.toggle('walking', moving);
      hud.classList.toggle('strolling', path.active);
      if (!state.indoor) {
        outing.update();
        story.update();
      }
      positionDirty = false;
    }
  };
  return ui;
}
