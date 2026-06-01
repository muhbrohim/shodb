// Runes-based compare cart with localStorage sync. Max 4 items.
import { browser } from '$app/environment';

export const MAX_COMPARE = 4;
const LS_KEY = 'shodb.compare';

function load(): string[] {
  if (!browser) return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function save(ids: string[]) {
  if (!browser) return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

class CompareStore {
  ids = $state<string[]>(load());

  has(id: string) {
    return this.ids.includes(id);
  }

  toggle(id: string) {
    if (this.has(id)) {
      this.ids = this.ids.filter((x) => x !== id);
    } else if (this.ids.length < MAX_COMPARE) {
      this.ids = [...this.ids, id];
    }
    save(this.ids);
  }

  set(ids: string[]) {
    this.ids = ids.slice(0, MAX_COMPARE);
    save(this.ids);
  }

  clear() {
    this.ids = [];
    save(this.ids);
  }
}

export const compare = new CompareStore();
