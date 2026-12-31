// The automatic day lasts four minutes. Weather and time can also be set independently.

import {seasons} from './leisure/almanac.js';
const durations = {
  dawn: 29,
  day: 89,
  dusk: 58,
  night: 93
};
const following = {
  day: 'dusk',
  dusk: 'night',
  night: 'dawn', dawn:'day'
};
const storageKey = 'hanyang-sky-1';
const icons = {
  dawn:'sunset', day: 'sun',
  dusk: 'sunset',
  night: 'moon',
  rain: 'rain',
  fog: 'fog'
};
const labels = {
  dawn:'새벽',day: '한낮',
  dusk: '노을',
  night: '달밤',
  clear: '맑음',
  rain: '비',
  fog: '안개'
};
const smooth = (i) => i * i * (3 - 2 * i);

export function weather(state, refresh, reduce) {
  state.season='local';
  let hour = 'dusk';
  let sky = 'clear';
  let flow = !reduce;
  let elapsed = 0;
  try {
    const E = JSON.parse(localStorage.getItem(storageKey));
    if (E && Object.hasOwn(durations, E.hour) && ['clear', 'rain', 'fog'].includes(E.sky)) {
      hour = E.hour;
      sky = E.sky;
      flow = !!E.flow;
      if(Object.hasOwn(seasons,E.season))state.season=E.season;
    }
  } catch {}
  const buttons = [...document.querySelectorAll('.scenes button')];
  const toggle = document.querySelector('#autoTime');
  const control = document.querySelector('#skyButton');
  const target = () => [hour==='dawn'?.31:+(hour === 'dusk'), +(hour === 'night'), +(sky === 'rain'), sky==='fog'?1:hour==='dawn'?.46:0,+(hour==='dawn')];
  const names = ['dusk', 'night', 'rain', 'fog','dawn'];
  let from = target();
  let to = target();
  let change = 1;
  let duration = 1;
  function display() {
    for (const E of buttons) E.setAttribute('aria-pressed', E.dataset.hour === hour || E.dataset.sky === sky||E.dataset.season===state.season);
    toggle.checked = flow;
    control.querySelector('use').setAttribute('href', '#' + icons[sky === 'clear' ? hour : sky]);
    control.title = labels[hour] + ' \xB7 ' + labels[sky] + ' (T)';
    control.setAttribute('aria-label', '시간과 날씨, ' + labels[hour] + ', ' + labels[sky]);
    state.hour=hour;
    document.body.dataset.hour = hour;
    document.body.dataset.sky = sky;
    document.body.dataset.season=state.season;
  }
  let borrowed;
  function adjust(auto = false) {
    from = names.map((y) => state[y]);
    to = target();
    change = 0;
    duration = reduce ? 0.01 : auto ? 11 : 1.25;
    display();
    refresh();
    if(borrowed)return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          hour,
          sky,
          flow,season:state.season
        })
      );
    } catch {}
  }
  for (const E of buttons)
    E.onclick = () => {
      if (E.dataset.hour) {
        hour = E.dataset.hour;
        flow = false;
        elapsed = 0;
      } else if(E.dataset.season)state.season=E.dataset.season;
      else {
        sky = E.dataset.sky;
      }
      adjust();
    };
  toggle.onchange = () => {
    flow = toggle.checked;
    elapsed = 0;
    adjust();
  };
  display();
  names.forEach((E, y) => (state[E] = to[y]));
  return {
    borrow(at,season){
      borrowed={hour,sky,flow,elapsed,season:state.season};
      if(!at)return;
      hour=at;sky='clear';flow=false;
      state.season=season??state.season;
      adjust();change=1;names.forEach((v,i)=>state[v]=to[i]);
    },
    restore(){
      if(!borrowed)return;
      ({hour,sky,flow,elapsed,season:state.season}=borrowed);
      adjust();change=1;names.forEach((v,i)=>state[v]=to[i]);
      borrowed=null;
    },
    update(dt) {
      if (flow && (elapsed += dt) >= durations[hour]) {
        elapsed -= durations[hour];
        hour = following[hour];
        adjust(true);
      }
      if (change >= 1) return false;
      change = Math.min(1, change + dt / duration);
      const ratio = smooth(change);
      names.forEach((v, b) => (state[v] = change===1?to[b]:from[b] + (to[b] - from[b]) * ratio));
      return true;
    }
  };
}
