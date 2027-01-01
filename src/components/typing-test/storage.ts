/**
 * Tiny localStorage-backed stores for `useSyncExternalStore`, so the typing
 * test's settings, best scores and card details hydrate without a
 * setState-in-effect and survive a reload. Nothing here leaves the browser.
 * Storage may be missing or full; every store degrades to in-memory values for
 * the visit.
 */

import { durations, type Duration } from "./engine";
import { languages, type Lang } from "./words";

type Listener = () => void;

type StoredValue<T> = {
  get: () => T;
  set: (value: T) => void;
  subscribe: (listener: Listener) => () => void;
};

function createStoredValue<T>(key: string, fallback: T, parse: (raw: string) => T, serialize: (value: T) => string): StoredValue<T> {
  const listeners = new Set<Listener>();
  let cached: T | undefined;

  const read = (): T => {
    if (cached !== undefined) return cached;
    try {
      const raw = window.localStorage.getItem(key);
      cached = raw === null ? fallback : parse(raw);
    } catch {
      cached = fallback;
    }
    return cached;
  };

  const notify = () => listeners.forEach((l) => l());

  return {
    get: () => (typeof window === "undefined" ? fallback : read()),
    set: (value) => {
      cached = value;
      try {
        window.localStorage.setItem(key, serialize(value));
      } catch {
        // Private mode or a full quota: keep the in-memory value.
      }
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          cached = undefined;
          listener();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

export const NAME_MAX = 24;
export const BOARD_MAX = 40;

export const testLang = createStoredValue<Lang>(
  "rakb-type-lang",
  "id",
  (raw) => languages.find((l) => l.id === raw)?.id ?? "id",
  String,
);

export const testDuration = createStoredValue<Duration>(
  "rakb-type-duration",
  30,
  (raw) => durations.find((d) => String(d) === raw) ?? 30,
  String,
);

export const playerName = createStoredValue<string>("rakb-type-name", "", (raw) => raw.slice(0, NAME_MAX), String);
export const playerBoard = createStoredValue<string>("rakb-type-board", "", (raw) => raw.slice(0, BOARD_MAX), String);

/** Best WPM per language and duration, e.g. `{ "id-30": 87 }`. */
const bests = createStoredValue<Record<string, number>>(
  "rakb-type-best",
  {},
  (raw) => {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === "number" && Number.isFinite(v)));
  },
  JSON.stringify,
);

/** Records a score and returns the best that stood before it (0 if none). */
export function recordBest(lang: Lang, duration: Duration, wpm: number): number {
  const key = `${lang}-${duration}`;
  const previous = bests.get()[key] ?? 0;
  if (wpm > previous) bests.set({ ...bests.get(), [key]: wpm });
  return previous;
}
