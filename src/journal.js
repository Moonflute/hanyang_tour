import { byId } from './world/gazetteer.js';

const key = 'paldo-travel-journal-1';
const validCount = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
export function offer(item, town) {
  const margin = item.id === town.id ? 0 : item.province === town.province ? 1 : 3;
  return item.price + margin;
}

// Trade has no gate, interest, debt or compulsory cost. Resolve each action
// atomically so a stale button or an unavailable storage area cannot lose money.
export function journal(storage) {
  const bag = new Map(),
    seen = new Set(['hanyang']),
    notes = new Set();
  let coins = 30;
  let saved = false;
  let lamp = false;
  let last = 'hanyang',
    bookmark = null;
  try {
    const data = JSON.parse(storage.getItem(key));
    if (
      data &&
      validCount(data.coins) &&
      Array.isArray(data.seen) &&
      Array.isArray(data.notes) &&
      data.items &&
      typeof data.items === 'object'
    ) {
      coins = data.coins;
      data.seen.forEach((id) => {
        if (byId.has(id)) seen.add(id);
      });
      data.notes.forEach((id) => {
        if (typeof id === 'string' && id.length < 60) notes.add(id);
      });
      for (const [id, n] of Object.entries(data.items))
        if (byId.has(id) && validCount(n) && n > 0) bag.set(id, n);
      lamp = !!data.lamp;
      if (seen.has(data.last)) last = data.last;
      const mark = data.mark;
      if (typeof mark?.id === 'string' && /^[a-z]{1,30}$/.test(mark.id) && validCount(mark.index)) {
        let index = mark.index;
        // The original river and stars walks used an index before the
        // temple, seowon and iron flagpole were added to their routes.
        if (data.routes === undefined) {
          if (mark.id === 'river' && index >= 3) index++;
          if (mark.id === 'stars' && index >= 2) index += index === 2 ? 1 : 2;
        }
        bookmark = { id: mark.id, index };
      }
    }
  } catch {
    /* Without storage the same trip works in memory. */
  }
  function save() {
    try {
      storage.setItem(
        key,
        JSON.stringify({
          coins,
          items: Object.fromEntries(bag),
          seen: [...seen],
          notes: [...notes],
          lamp,
          last,
          routes: 2,
          mark: bookmark
        })
      );
      saved = true;
    } catch {
      saved = false;
    }
  }
  return {
    get coins() {
      return coins;
    },
    get saved() {
      return saved;
    },
    get lamp() {
      return lamp;
    },
    get last() {
      return byId.get(last);
    },
    get bookmark() {
      return bookmark && { ...bookmark };
    },
    mark(id, index) {
      if (bookmark?.id === id && bookmark?.index === index) return;
      if (!id) bookmark = null;
      else if (typeof id === 'string' && /^[a-z]{1,30}$/.test(id) && validCount(index))
        bookmark = { id, index };
      else return;
      save();
    },
    get visited() {
      return [...seen].map((id) => byId.get(id));
    },
    get inventory() {
      return Array.from(bag, ([id, n]) => ({ item: byId.get(id), n }));
    },
    get entries() {
      return [...notes];
    },
    has: (id) => seen.has(id),
    quantity: (id) => bag.get(id) || 0,
    visit(s) {
      seen.add(s.id);
      last = s.id;
      save();
    },
    remember(id) {
      if (!notes.has(id)) {
        notes.add(id);
        save();
      }
    },
    light() {
      lamp = !lamp;
      save();
      return lamp;
    },
    buy(id) {
      const item = byId.get(id);
      if (!item || coins < item.price) return false;
      const n = bag.get(id) || 0;
      if (!validCount(n + 1)) return false;
      coins -= item.price;
      bag.set(id, n + 1);
      save();
      return true;
    },
    sell(id, townId) {
      const n = bag.get(id);
      if (!n || !byId.has(townId)) return false;
      const amount = offer(byId.get(id), byId.get(townId));
      if (!validCount(coins + amount)) return false;
      if (n === 1) bag.delete(id);
      else bag.set(id, n - 1);
      coins += amount;
      save();
      return true;
    }
  };
}
