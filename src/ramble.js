import { byId } from './world/gazetteer.js';
import { account, site, outingById } from './outings.js';
import { itinerary } from './world/traveller.js';

// Keep just the route name and the current stop. A person can stop guiding,
// leave the path and return to it without hanging onto a scene or its meshes.
export function companion({ town, player, story, path, travel, teleport, state, refresh, record, book }) {
  const card = document.querySelector('#companion');
  const read = card.querySelector('[data-read]');
  const step = card.querySelector('[data-step]');
  const button = card.querySelector('[data-finish]');
  let current = null,
    shown = null;

  function bookmark() {
    const mark = record.bookmark;
    const course = outingById.get(mark?.id);
    if (course?.visits[mark.index]) return { course, index: mark.index };
  }
  function label() {
    if (!current) return;
    const { course, index, reached } = current;
    const here = course.visits[index],
      next = course.visits[index + 1];
    const local = byId.get(here.id) === town.stop;
    read.hidden = !reached;
    read.querySelector('span').textContent = here.label + ' 해설';
    step.querySelector('span').textContent = reached
      ? next
        ? '다음'
        : '길 보기'
      : (local ? here.label : byId.get(here.id).name) + ' 이어 걷기';
    step.title = reached
      ? next
        ? next.label + '까지 걷기'
        : course.title + ' 지도 보기'
      : '현재 위치에서 ' + here.label + '까지 걷기';
    step.setAttribute('aria-label', step.title);
    step.querySelector('use').setAttribute('href', reached && !next ? '#map' : '#walk');
    button.title = '유람길 접기';
  }
  function update() {
    const show = !!current && !path.active && !state.sailing && !state.aloft;
    if (show !== shown) card.hidden = !(shown = show);
  }
  function end() {
    if (!current) return;
    if (path.place?.outing) path.cancel();
    if (state.sailing) state.sailing.goal = null;
    current = null;
    update();
    refresh();
  }
  const arrive = () => {
    if (!current) return;
    current.reached = true;
    record.mark(current.course.id, current.index);
    label();
    update();
    refresh();
  };
  function guide() {
    if (!current) return;
    story.land();
    state.altitude = 0;
    const { course, index } = current;
    const target = course.visits[index];
    current.reached = false;
    record.mark(course.id, index);
    if (state.sailing) {
      state.sailing.goal = target.id;
      label();
      update();
      return;
    }
    const place = site(town, target);
    const trip = itinerary(town, player, target.id, place && { label: target.label, arrival: place.arrival });
    label();
    if (!trip) {
      path.cancel();
      update();
      refresh();
      return;
    }
    trip.place.outing = true;
    path.go(trip.place, trip.route, place ? arrive : null);
    update();
  }
  function start(id, index = 0, direct = false) {
    const course = outingById.get(id);
    const here = course?.visits[index];
    if (!here) return;
    end();
    const begin = () => {
      if (direct) teleport(site(town, here).arrival);
      current = { course, index, reached: false };
      if (direct) arrive();
      else guide();
    };
    if (direct && here.id !== town.stop.id) travel(here.id, null, begin);
    else begin();
  }
  function next() {
    if (!current) return;
    const { course, index, reached } = current;
    if (reached && index + 1 === course.visits.length) {
      book(course.id);
      return;
    }
    if (reached) current.index++;
    guide();
  }
  read.onclick = () => {
    if (!current?.reached) return;
    const { course, index } = current;
    const visit = course.visits[index];
    if (visit.note) record.remember(visit.note);
    story.exhibit(course.title, visit, account(visit), course.visits[index + 1]);
  };
  step.onclick = next;
  button.onclick = end;
  return {
    start,
    guide,
    update,
    end,
    next,
    get current() {
      return current;
    },
    get bookmark() {
      return bookmark();
    },
    forget: () => record.mark(null)
  };
}
