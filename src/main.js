// Initialize the scene and advance movement, ink and weather in the animation loop.
import { openDisplay } from './display.js';
import { Painting } from './renderer.js';
import { loadArt } from './art.js';
import { saluteDuration } from './world/lion.js';
import { hasTrail, hammerFalls } from './world/trails.js';
import { greet } from './encounters.js';
import { conversations } from './conversation.js';
import { stepMarks, crossMarks } from './life/weather-ink.js';
import { nightLocation, taleByKey } from './life/tales.js';
import { scenery } from './life/washes.js';
import { countryside } from './life/country.js';
import { everyday,streetLife,calls } from './life/neighbours.js';
import { arrange,present } from './leisure/fair.js';
import { sketchbook, itineraryLog } from './leisure/album.js';
import { visits } from './leisure/visits.js';
import { passage } from './leisure/crossing.js';
import { homesteads,boughs } from './leisure/almanac.js';
import { neighbours } from './leisure/living.js';
import { residents } from './world/actors.js';
import { createStop } from './world/visits.js';
import { byId, provinces } from './world/gazetteer.js';
import { hasBay } from './world/coast.js';
import { hasGallery } from './world/galleries.js';
import { hasDistrict } from './world/district.js';
import { forked } from './world/slopes.js';
import { byTown } from './world/connections.js';
import { stream, capitalDraft, firstVillage } from './world/stream.js';
import { walk } from './town.js';
import { journal } from './journal.js';
import { Ambience } from './audio.js';
import { controls } from './ui.js';
import { weather } from './weather.js';
import { breeze } from './breeze.js';
import { outingById } from './outings.js';
import { fromAnchor,yearText } from './time/years.js';
let periodScene;
const loadEra=async()=>periodScene??=await import('./time/scene.js');
import { clearAt } from './world/workshop.js';
import { fieldLink,inYear } from './history/catalog.js';
import { poetry } from './poetry.js';

async function init() {
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  const record = journal(storage);
  const traces=itineraryLog(storage);
  function clearAnchor() {
    // Standalone HTML may run in a browser that disallows file: rewrites.
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  }
  const palaceLink = () =>
    ['palace', 'throne', 'pond', 'fragrance', 'road'].includes(location.hash.slice(1))
      ? location.hash.slice(1)
      : null;
  const districtLink = () => {
    const [id, here, to] = location.hash.slice(1).split('/');
    if(id==='night'&&taleByKey.has(here))return {stop:byId.get(taleByKey.get(here).id),place:'night-'+here};
    if((id==='ridge'||id==='climb')&&byTown.get(here)?.some(e=>e.to===to&&forked(e)))return {stop:byId.get(here),place:id+'-'+to};
    if(id==='way'&&byTown.get(here)?.some(e=>e.to===to&&!e.water))return {stop:byId.get(here),place:'way-'+to};
    if(here==='host'&&byId.has(id))return {stop:byId.get(id),place:'host'};
    if(here==='market'&&byId.has(id))return {stop:byId.get(id),place:'market'};
    if(here==='goods'&&byId.has(id))return {stop:byId.get(id),place:'goods'};
    if(here==='trail'&&hasTrail(id))return {stop:byId.get(id),place:'trail'};
    if (here === 'lamp' && byId.has(id)) return { stop: byId.get(id), place: 'lantern' };
    if (here === 'pass' && byId.has(id))
      return { stop: byId.get(id), place: byTown.get(id).some((e) => !e.water) ? 'pass' : 'road' };
    if (here === 'road' && byId.has(id)) return { stop: byId.get(id), place: 'road' };
    if (here === 'work' && byId.has(id)) return { stop: byId.get(id), place: 'workplace' };
    if (hasBay(id) && here === 'shore') return { stop: byId.get(id), place: 'haven' };
    if (hasGallery(id) && here === 'view') return { stop: byId.get(id), place: 'gallery' };
    if (hasDistrict(id) && here === 'hall') return { stop: byId.get(id), place: 'special' };
  };
  const startingCourse = outingById.get(/^#walk\/([a-z]+)$/.exec(location.hash)?.[1]);
  const hasRoyal=()=>/^#(hwaseong|royal)$/.test(location.hash);
  let initial = fromAnchor(location.hash) ?? (palaceLink()||hasRoyal()
    ? byId.get('hanyang')
    : (districtLink()?.stop ??
      byId.get(location.hash.slice(1)) ??
      byId.get(startingCourse?.visits[0].id) ??
      record.last));
  let unavailable = false;
  function showTravelError() {
    const fail = document.querySelector('#travel-error');
    fail.hidden = false;
    setTimeout(() => { fail.hidden = true; }, 4700);
  }
  if(initial.epoch){
    try{await loadEra();}
    catch { unavailable = true; initial = record.last; clearAnchor(); }
  }
  const destination = districtLink()?.place ?? palaceLink();
  const draft = capitalDraft(initial.id);
  const canvas = document.querySelector('#view');
  const forced = new URLSearchParams(location.search).get('renderer') === 'canvas';
  const display = await openDisplay(canvas, forced);
  const splash = document.querySelector('#splash p');
  if (!display.gpu) splash.textContent = '호환 모드로 풍경을 그리는 중';
  const art = await loadArt(display);
  const scene = new Painting(display, art);
  const town = initial.epoch ? periodScene.buildTime(scene,initial) : firstVillage(scene,initial,await draft,destination);
  function arrived(stop) {
    traces.add(stop);
    const list=stop.epoch?inYear(stop.year):[];
    const local=list.find(e=>e.key===({busan:'dongnae',seoul:'flight'})[stop.key])??list[0];
    const quick=document.querySelector('#currentField');
    quick.hidden=!local;
    quick.textContent=local?'현장 · '+local.title:'';
    quick.onclick=local?()=>leisure.excursion(local.key):null;
    const time=stop.epoch;
    if(!time)record.visit(stop);
    document.body.classList.toggle('history',!!time);
    document.querySelector('#eras span').textContent=time?yearText(stop.year)+(stop.phase?' · '+town.inn.label:''):'시대 선택';
    document.querySelector('#atlas span').textContent=time?'시대 지도':'팔도 지도';
    document.querySelector('#atlas').setAttribute('aria-label',time?'시대 지도 열기':'팔도 지도 열기');
    if(time)try{history.replaceState(null,'','#'+stop.id);}catch{}
  }
  arrived(initial);
  function dress(){
    neighbours(scene,town);
    homesteads(town,scene);
    boughs(scene,town);
    arrange(town);
    streetLife(town);
    countryside(scene,town);
    nightLocation(town);
  }
  scene.prepare(town);
  dress();
  const player = {
    ...(town[destination]?.arrival ?? town.start)
  };
  const state = {
    journey: 0,
    motion: 0,
    turn: 0,
    intro: 0.86,
    strength: 1,
    lamp: record.lamp,
    aloft: false,
    altitude: 0,
    magic: null,
    time: 0,
    peopleTime: 0
  };
  const ambience = new Ambience(state, player, town);
  let dirty = true;
  let restart = false;
  const refresh = (reset) => {
    dirty = true;
    restart = restart || !!reset;
  };
  let crossing = false, savedPoint=null;
  const veil = document.querySelector('#crossing');
  function travel(destination, landmark, onArrival) {
    const stop = typeof destination === 'string' ? byId.get(destination) : destination;
    if (!stop || crossing || veil.classList.contains('wash')) return;
    if(state.indoor)leisure.leave();
    state.magic = null;
    if (stop === town.stop) {
      if(landmark==='goods')ui.meetRunner();
      else ui.teleport(town[landmark]?.arrival ?? town.start);
      onArrival?.();
      return;
    }
    crossing = true;
    veil.querySelector('span').textContent = stop.epoch ? yearText(stop.year)+' · '+stop.epoch.nation : provinces[stop.province].name;
    veil.querySelector('b').textContent = stop.name;
    veil.querySelector('small').textContent = stop.landmark;
    veil.dataset.paper = '';
    veil.classList.remove('reveal');
    const unfold=passage(veil,stop,!reduce&&!landmark?.pass);
    veil.classList.add('open');
    ui.stop();
    setTimeout(
      async () => {
        ui.boat.dock();
        border.abandon();
        if(!town.history&&stop.epoch)savedPoint={...player};
        const same=stop.epoch&&town.stop.key===stop.key&&town.stop.shifted===stop.shifted&&player.z<23.4;
        const draft=Object.assign(Object.create(scene),{scene:new scene.scene.constructor(),lamps:[]});
        let next;
        try {
          next=stop.epoch ? (await loadEra()).buildTime(draft,stop) : createStop(draft,stop);
        }catch(error){
          scene.release(draft.scene);
          veil.classList.remove('wash','open');
          crossing=false;
          console.error(error);
          showTravelError();
          return;
        }
        scene.paper?.fast?.queue?.cancel();
        scene.clear();
        scene.scene=draft.scene;
        scene.lamps=draft.lamps;
        const point=landmark==='resume'?savedPoint:landmark?.pass?landmark.pass:same?player:null;
        const valid=point&&clearAt(next,point.x,point.z,.36)&&
          (!stop.epoch||landmark?.pass||(Math.abs(point.x)<18&&point.z>=(stop.key==='seoul'?-49:-25)&&(!next.water||point.z>=-10)));
        for (const k of Object.keys(town)) delete town[k];
        Object.assign(town, next);
        scene.prepare(town);
        dress();
        wind = breeze(scene.camera, town, reduce, state, scene.lamps);
        if (location.hash&&!stop.epoch) clearAnchor();
        arrived(stop);
        ui.teleport(valid?point:town[landmark]?.arrival ?? town.start);
        if(landmark==='goods')greet(town,town.runner,player,6.42);
        ambience.update(true);
        crossing = false;
        onArrival?.();
        requestAnimationFrame(() => requestAnimationFrame(() => unfold ? unfold() : veil.classList.remove('open')));
      },
      reduce ? 20 : landmark?.pass ? 115 : unfold ? 1470 : 390
    );
  }
  const ui = controls(town, player, ambience, refresh, record, travel, state);
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reduce) {
    state.intro = 0;
  }
  const activity = document.querySelector('#activity');
  activity.checked = !reduce;
  try {
    const enabled = storage.getItem('paldo-people');
    if (enabled !== null) activity.checked = enabled === 'on';
  } catch {}
  activity.onchange = () => {
    try {
      storage.setItem('paldo-people', activity.checked ? 'on' : 'off');
    } catch {}
    refresh();
  };
  const sky = weather(state, refresh, reduce);
  const poems = poetry(town, player, state, record, storage);
  let wind = breeze(scene.camera, town, reduce, state, scene.lamps);
  const leisure=visits({scene,town,ui,player,state,ambience,refresh,reduce,sky,travel,wind:()=>{
    wind=breeze(scene.camera,scene.town,reduce,state,scene.lamps);
  }});
  const border = stream(scene, town, player, (edge, opposite) => {
    crossMarks(state,edge,opposite,town);
    state.magic = null;
    if (location.hash) clearAnchor();
    record.visit(town.stop);
    traces.add(town.stop);
    wind = breeze(scene.camera, town, reduce, state, scene.lamps);
    dress();
    ui.enter(edge, opposite);
    ambience.update(true);
  });
  let previous = performance.now();
  const spectatorInterval = 1000 / (matchMedia('(pointer: coarse)').matches ? 30 : 60);
  let nextSpectatorFrame = 0;
  document.addEventListener('visibilitychange', () => {
    scene.paper?.fast?.queue?.cancel();
    scene.paper?.quality.reset();
    previous = lastCompany = lastRipple = performance.now();
    nextSpectatorFrame = 0;
  });
  let steps = 0;
  let stride = 0;
  let move = 0;
  let spin = 0;
  let quality = 1;
  let still = 0;
  let lastRipple = 0;
  let lastCompany = 0;
  let slowFrames = 0;
  const soft = display.slow && !scene.paper;
  display.refresh = refresh;
  display.onPaper = () => {
    const status = document.querySelector('#paperStatus');
    const reason = forced ? '호환 모드로 걷고 있어요.' : 'WebGL 2를 사용할 수 없어 호환 모드로 걷고 있어요.';
    if (scene.paper) {
      const paper = scene.paper;
      const picker = document.querySelector('#paperQuality');
      document.querySelector('#paperOptions').hidden = false;
      try {
        const mode = storage.getItem('paldo-paper-quality');
        if (['smooth', 'detail'].includes(mode)) picker.value = mode;
      } catch {}
      const applyQuality = () => {
        paper.quality.set(picker.value);
        paper.resize(innerWidth, innerHeight, quality);
      };
      applyQuality();
      picker.onchange = () => {
        try { storage.setItem('paldo-paper-quality', picker.value); } catch {}
        applyQuality();
        refresh();
      };
      if (paper.fast?.queue) paper.fast.queue.refresh = refresh;
    }
    status.hidden = false;
    status.textContent = [
      scene.paper && reason,
      art.simplified && '일부 그림을 불러오지 못해 간략히 그렸어요. 새로고침하면 다시 불러옵니다.'
    ].filter(Boolean).join(' ');
    refresh();
  };
  if (scene.paper || art.simplified) display.onPaper();
  if (soft) {
    scene.ink.uniforms.atlas.value.anisotropy = 1;
  }
  const conversation=conversations(scene,town,player,state,now=>wind(now,true),soft);
  const resolution = (factor) => {
    quality = factor;
    scene.resize(quality);
  };
  window.addEventListener('resize', () => {
    resolution(quality);
    refresh();
  });
  const overhear=calls(document.querySelector('#overhear'));
  function draw() {
    if(state.tour){
      state.tour.paint(player,state);
      leisure.labels();
      ui.update(move>.186);
    }
    const bob = ui.settings.bob ? Math.sin(steps * 2) * stride * 0.021 : 0;
    scene.camera.position.set(player.x, 1.605 + (state.tour?.lift||0) + bob + state.altitude + scene.town.elevation(player) - (state.sitHeight||0), player.z);
    scene.camera.rotation.set(player.pitch, -player.yaw, 0);
    if (scene.paper) scene.paper.pipeline = quality < 1;
    if (!state.indoor) {
      town.chronicle?.(player,state);
      present(scene, town, player, state);
      scenery(scene,town,player,state);
    }
    const before=town.exchange;
    const line=state.indoor?null:everyday(scene,town,player,state,ambience);
    if(town.exchange!==before&&!streetPanel.open)ui.checkNearby();
    overhear(line);
    scene.render(state);
    wind(performance.now(), true);
  }
  function expose() {
    // WebGL may discard the composited surface before the next task.
    // Draw synchronously at rest quality and copy it in the same task.
    scene.paper?.fast?.queue?.cancel();
    if(quality!==1)resolution(1);
    const {intro,motion,turn}=state;
    state.intro=state.motion=state.turn=0;
    try{
      draw();
      return scene.paper?.ctx.canvas??canvas;
    }finally{
      Object.assign(state,{intro,motion,turn});
      // This synchronous still already includes the new year and lens.
      // A paused street needs another frame only on an external change.
      dirty=!streetPanel.open;
    }
  }
  sketchbook({ui,town,player,state,traces,travel,ambience,expose});
  const yearButton=document.querySelector('#turnYear');
  const streetPanel=document.querySelector('#streetTime');
  yearButton.onclick=async()=>{
    if(crossing||state.indoor||ui.paused||state.sailing||state.aloft||state.seated||yearButton.disabled)return;
    ui.stop();
    if(document.pointerLockElement)document.exitPointerLock();
    yearButton.disabled=true;
    try {
      const [{streetDial}]=await Promise.all([import('./time/street-dial.js'),loadEra()]);
      if(crossing||state.indoor||ui.paused||state.sailing||state.aloft||state.seated)return;
      ui.stop();
      border.abandon();
      const first=scene.scene;
      const tracks=state.tracks;
      streetDial({root:streetPanel,scene,town,player,ambience,ui,reduce,fail:showTravelError,
        prepare(stop) {
          const draft=Object.assign(Object.create(scene),{scene:new scene.scene.constructor(),lamps:[]});
          try {
            return {town:periodScene.buildTime(draft,stop),scene:draft.scene,lamps:draft.lamps};
          } catch(error) {
            scene.release(draft.scene);
            throw error;
          }
        },
        reframe() {
          if(quality!==1)resolution(1);
          const panel=streetPanel.querySelector('.dial-bottom');
          if(!panel)return;
          const lift=Math.min(innerHeight*.146,(innerHeight-panel.getBoundingClientRect().top)*.42);
          scene.lensAt(.93,0,lift);
          return expose();
        },
        display(draft,point) {
          scene.paper?.fast?.queue?.cancel();
          scene.scene=draft.scene;
          scene.lamps=draft.lamps;
          for(const k of Object.keys(town))delete town[k];
          Object.assign(town,draft.town);
          Object.assign(player,point);
          scene.prepare(town);
          if(draft.scene!==first)dress();
          state.tracks=draft.scene===first?tracks:null;
          wind=breeze(scene.camera,town,reduce,state,scene.lamps);
          scene.inkTime.initial=true;
          scene.inkTime.update(scene.camera,player,0);
          stride=0;
          residents(town,player,state,0,true);
          if(streetPanel.open)return expose();
        },
        finish(changed,anchor,home) {
          scene.lensAt(1,0,0);
          if(!changed)ui.checkNearby();
          if(changed){
            if(!home.epoch)savedPoint=anchor;
            arrived(town.stop);
            ui.teleport({...player});
            state.intro=0;
            restart=false;
            spin=move=stride=0;
            ambience.update(true);
          }
          lastCompany=previous=performance.now();
          refresh();
        }
      });
    } catch(error){
      console.error(error);showTravelError();
    } finally{yearButton.disabled=false;}
  };
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    // A spectator should not render 120 full scenes per second on a phone.
    // Keep input at display cadence. Advance the clock by the entire interval
    // between delivered frames, without catching up after a background tab.
    const spectating = state.tour?.info && state.tour.active && !dirty && !crossing &&
      !ui.active && !ui.paused && !ui.skyOpen && !move && !spin && !stride && !state.intro;
    if (spectating) {
      if (now + 0.6 < nextSpectatorFrame) return;
      const target = nextSpectatorFrame + spectatorInterval;
      nextSpectatorFrame = target > now ? target : now + spectatorInterval;
    } else nextSpectatorFrame = 0;
    const elapsed = Math.max(0.001, (now - previous) * 0.001);
    const dt = Math.min(0.225, elapsed);
    previous = now;
    if (!crossing&&ui.speaker) {
      poems.hide();
      if (scene.paper) scene.paper.pipeline = false;
      if (quality < 1) resolution(1);
      conversation.frame(ui.speaker,now,activity.checked);
      return;
    }
    if(conversation.release())dirty=true;
    const held=!!state.tour?.info&&(ui.paused||ui.skyOpen);
    if(held!==state.holdScene){state.holdScene=held;ambience.update(true);}
    if (streetPanel.open && dirty) {
      expose();
      dirty=false;
    }
    if (ui.paused || crossing) {
      poems.hide();
      return;
    }
    if (!reduce) {
      const before=state.time;
      state.time += Math.min(elapsed, 0.35);
      if (!state.indoor&&town.stop.id==='hwangju' && hammerFalls(before,state.time)) ambience.mill();
    }
    state.living=activity.checked;
    if (activity.checked) state.peopleTime += Math.min(elapsed, 0.47);
    if (town.salute != null && (!activity.checked || state.peopleTime - town.salute >= saluteDuration)) {
      delete town.salute;
      dirty = true;
    }
    const seat=state.seated?.74:0;
    if(state.sitHeight!==seat){
      const old=state.sitHeight||0;
      state.sitHeight=reduce||Math.abs(old-seat)<.007?seat:seat+(old-seat)*Math.exp(-dt*7);
      dirty=true;
    }
    const flight = state.aloft ? 9.6 : 0;
    if (state.altitude !== flight) {
      state.altitude =
        reduce || Math.abs(state.altitude - flight) < 0.018
          ? flight
          : flight + (state.altitude - flight) * Math.exp(-dt * 2.17);
      dirty = true;
    }
    if (state.magic) {
      state.magic.elapsed += Math.min(elapsed, 0.24);
      if (state.magic.elapsed > 8.6) {
        state.magic = null;
        ambience.update(true);
      } else if (state.magic.kind === 'shower') ambience.update();
      if (reduce) wind(now, true);
    }
    if(ambience.enabled)ambience.update();
    const shifting = sky.update(Math.min(elapsed, 0.4));
    if (state.indoor||ui.skyOpen || !ui.showWriting) poems.hide();
    else poems.update(elapsed);
    if (
      !dirty &&
      !state.tour?.active &&
      !shifting &&
      !ui.active &&
      !scene.inkTime.drying &&
      !state.intro &&
      !move &&
      !spin &&
      !stride &&
      quality === 1
    ) {
      const accelerated = !!scene.paper?.fast;
      if (activity.checked && now - lastCompany > (accelerated ? 48 : scene.paper ? 98 : soft ? 510 : 64)) {
        const update = residents(scene.town, player, state, Math.min(0.37, (now - lastCompany) * 0.001));
        lastCompany = now;
        if (update) {
          ui.update(false);
          draw();
          lastRipple = now;
          return;
        }
      }
      const animate = (!reduce && scene.machineVisible) || (activity.checked && scene.performing);
      if (animate && now - lastRipple > (accelerated ? 48 : scene.paper ? 86 : soft ? 510 : 53)) {
        draw();
        lastRipple=now;
        return;
      }
      const rippling = (!soft || scene.paper) && !reduce && (scene.showRiver || state.rain > 0.01);
      if (rippling && now - lastRipple > (accelerated ? 82 : scene.paper ? 174 : 48)) {
        scene.render(state, true);
        lastRipple = now;
      }
      wind(now);
      return;
    }
    const { dx, dz, turn } = ui.read(dt);
    const x = player.x;
    const z = player.z;
    const sailing = !!state.sailing;
    if (sailing) {
      if (!ui.skyOpen) ui.boat.sail(dt, turn);
    } else if(state.tour){
      if(!ui.skyOpen)state.tour.step(dt*(state.tour.speed??1),player,dx,dz,state);
    } else if (!state.aloft) {
      if(state.seated&&(dx||dz))leisure.stand();
      walk(player, dx, dz, scene.town.blocks);
      if(!state.indoor)ui.depart();
    }
    const distance = Math.hypot(player.x - x, player.z - z);
    if (distance > 0&&!state.indoor) {
      if(!town.history)border.step();
      else if(!crossing){
        const via=periodScene.nextPass(town,player);
        if(via)travel(via.to,{pass:{...player,x:-via.side*40}});
      }
    }
    const walking = distance > 0.0003;
    if(walking&&!sailing&&!state.aloft&&!state.indoor)
      stepMarks(town,player,state);
    const looking = !!scene.paper && Math.abs(player.pitch - scene.camera.rotation.x) > 0.00001;
    const acting = walking || Math.abs(turn) > 0.000001 || looking;
    if (restart) {
      state.tracks=null;
      scene.paper?.fast?.queue?.cancel();
      state.intro = reduce ? 0 : 0.93;
      move = spin = stride = 0;
      restart = false;
    }
    const live=state.tour?.active&&!!state.tour.info&&!state.holdScene;
    if(live){
      const event=state.tour;
      event.lag=Math.max(0,(event.lag??0)+(elapsed>.058?1:-1));
      if(event.dense&&event.lag>=10)event.dense=false;
    }
    if (acting || dirty || shifting || live) {
      still = 0;
    } else {
      still += elapsed;
    }
    if (scene.paper) {
      if (acting && quality > .7) resolution(.7);
      else if(live&&quality===1&&state.tour.lag>=6)resolution(.84);
      if (quality < 1 && still > 0.4) resolution(1);
    } else if (soft) {
      if ((acting || shifting || live || state.intro > 0.12) && quality === 1) {
        resolution(Math.min(0.67, Math.sqrt(208000 / (innerHeight * innerWidth))));
      } else {
        if (still > 1.65 && quality < 1) {
          resolution(1);
        }
      }
    } else {
      if ((acting||live) && quality === 1) {
        const threshold = spectating ? Math.max(0.035, spectatorInterval * 0.00135) : 0.035;
        slowFrames = elapsed > threshold ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 6) {
          resolution(0.7);
        }
      }
      if (still > 0.77) {
        slowFrames = 0;
        if (quality < 1) {
          resolution(1);
        }
      }
    }
    const approach = (value, target, rate) => {
      const next = target + (value - target) * Math.exp(-rate * Math.min(elapsed, 0.22));
      return Math.abs(next - target) < 0.009 ? target : next;
    };
    const intensity = ui.settings.wash;
    move = approach(move, Math.min(1, (distance / dt) * 0.475), walking ? 2.63 : 1.52);
    spin = approach(spin, Math.min(1, Math.abs(turn / dt) * 0.74), turn ? 4.61 : 1.66);
    stride = approach(stride, walking && !sailing && !state.tour?.mounted ? 1 : 0, 9);
    if (!sailing && !state.tour?.mounted) steps += distance * 3.41;
    if (steps > Math.PI) {
      steps -= Math.PI;
      ambience.step();
    }
    scene.inkTime.update(scene.camera, player, Math.min(0.36, elapsed));
    state.strength = intensity;
    state.journey += distance + Math.abs(turn) * 1.32;
    state.motion = move * intensity;
    state.turn = spin * intensity * (1 - move * 0.68);
    state.intro = Math.max(0, state.intro - Math.min(elapsed, 0.22) * 0.48);
    residents(scene.town, player, state, activity.checked ? dt : 0, !activity.checked || dirty);
    lastCompany = now;
    if(!state.tour)ui.update(acting || move > 0.186);
    // Keep up with input while the worker finishes the last picture.
    // The first still frame always renders synchronously.
    if ((acting || live) && !dirty && scene.paper?.fast?.queue?.pending) return;
    draw();
    dirty = false;
  }
  if (import.meta.env.DEV)
    window.debug = {
      scene,
      town,
      player,
      draw,
      state,
      refresh,
      ui,
      soft,
      record,
      travel,
      ambience,
      border,
      sky,
      get crossing() {
        return crossing;
      }
    };
  if (soft) {
    state.intro = 0;
  }
  if(destination?.startsWith('night-'))leisure.night();
  if(destination==='goods')greet(town,town.runner,player,6.42);
  if(destination?.startsWith('climb-'))ui.walkRidge(destination.slice(6));
  residents(scene.town, player, state, 0, true);
  scene.inkTime.update(scene.camera, player, 0);
  ui.update(false);
  draw();
  const loader = document.querySelector('#splash');
  loader.classList.remove('slow');
  loader.classList.add('ready');
  if (unavailable) showTravelError();
  const mapLink = () => /^#(time|map|atlas|seoul|haejwa|walk)(?:\/([a-z]+))?$/.exec(location.hash);
  const openBook = () => {
    const field=fieldLink(location.hash);
    if(field&&!document.querySelector('dialog[open]')&&!crossing){
      if(state.indoor)leisure.leave();
      leisure.excursion(field.key);
      return;
    }
    if(hasRoyal()&&!document.querySelector('dialog[open]')&&!crossing){
      if(state.indoor)leisure.leave();
      leisure.excursion('hwaseong');
      clearAnchor();return;
    }
    if (districtLink() && !document.querySelector('dialog[open]') && !crossing) {
      const {stop,place}=districtLink();
      travel(stop,place,()=>{
        if(place.startsWith('climb-'))ui.walkRidge(place.slice(6));
        if(place.startsWith('night-'))leisure.night();
      });
      return;
    }
    if (palaceLink() && !document.querySelector('dialog[open]') && !crossing) {
      travel('hanyang', palaceLink());
      return;
    }
    const chart = mapLink();
    if(chart&&state.indoor)leisure.leave();
    if (chart && !document.querySelector('dialog[open]') && !crossing) {
      const [, print, detail] = chart;
      clearAnchor();
      ui.showMap(print === 'map' ? null : print === 'atlas' ? 'daedong' : print, detail);
    } else {
      const at = fromAnchor(location.hash)??byId.get(location.hash.slice(1));
      if (at && !document.querySelector('dialog[open]') && at !== town.stop) travel(at);
    }
  };
  window.addEventListener('hashchange', openBook);
  if (mapLink()||hasRoyal()||fieldLink(location.hash)) requestAnimationFrame(() => requestAnimationFrame(openBook));
  requestAnimationFrame(frame);
}
init().catch((error) => {
  console.error(error);
  const splash = document.querySelector('#splash');
  splash.classList.remove('ready');
  splash.classList.add('failed');
  splash.querySelector('.loadBar').hidden = true;
  const noCanvas = error?.message === 'Canvas 2D unavailable';
  if (noCanvas) splash.querySelector('#lightStart').hidden = true;
  splash.querySelector('p').textContent = noCanvas
    ? '그림을 표시하려면 Canvas 2D를 사용할 수 있는 브라우저가 필요해요.'
    : '풍경을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.';
  splash.querySelector('.retry').hidden = false;
});
