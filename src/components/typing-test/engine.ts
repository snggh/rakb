import type { Lang } from "./words";

/**
 * Rules and scoring of the typing test, free of React and the DOM. Every
 * action carries its own timestamp, so the reducer stays pure.
 */

export const durations = [15, 30, 60] as const;
export type Duration = (typeof durations)[number];

/**
 * The hidden input always starts with this character, so a backspace on an
 * empty word is still visible to us (the value becomes ""), on phones too,
 * where key events carry no usable key.
 */
export const SENTINEL = " ";

/** Surplus letters kept per word; anything past this is dropped. */
const MAX_EXTRA = 8;

export type TestState = {
  words: readonly string[];
  duration: Duration;
  /** What was typed for each word reached so far; the last one is current. */
  typed: readonly string[];
  /** Timestamp (ms) of the first keystroke, or `null` while waiting for it. */
  startedAt: number | null;
  /** Running WPM at the end of each full second. Its length is the seconds elapsed. */
  samples: readonly number[];
  keys: number;
  correctKeys: number;
  done: boolean;
};

export type TestAction = { type: "input"; value: string; at: number } | { type: "tick"; at: number };

export type TestResult = {
  wpm: number;
  raw: number;
  accuracy: number;
  samples: readonly number[];
  duration: Duration;
  lang: Lang;
};

export function createTest(words: readonly string[], duration: Duration): TestState {
  return { words, duration, typed: [""], startedAt: null, samples: [], keys: 0, correctKeys: 0, done: false };
}

/** Five characters make a word, the convention every typing test shares. */
function perMinute(chars: number, seconds: number): number {
  return chars / 5 / (seconds / 60);
}

/** Characters that count: whole correct words with their space, plus a correct start on the current one. */
function correctChars(state: TestState): number {
  const last = state.typed.length - 1;
  return state.typed.reduce((sum, typed, i) => {
    const word = state.words[i];
    if (i === last) return word.startsWith(typed) ? sum + typed.length : sum;
    return typed === word ? sum + word.length + 1 : sum;
  }, 0);
}

/** Moves the clock to `at`: samples every full second passed, and ends the test on time. */
function advance(state: TestState, at: number): TestState {
  if (state.startedAt === null || state.done) return state;
  const seconds = Math.min(state.duration, Math.floor((at - state.startedAt) / 1000));
  if (seconds <= state.samples.length) return state;
  const chars = correctChars(state);
  const samples = state.samples.slice();
  while (samples.length < seconds) samples.push(perMinute(chars, samples.length + 1));
  return { ...state, samples, done: seconds >= state.duration };
}

function commonPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

function applyInput(state: TestState, value: string, at: number): TestState {
  const typed = state.typed.slice();

  if (value === "") {
    // Backspaced past the start of the word: reopen the previous one if it has a mistake.
    const previous = typed.length - 2;
    if (previous >= 0 && typed[previous] !== state.words[previous]) typed.pop();
    return { ...state, typed };
  }

  let { keys, correctKeys } = state;
  // Usually one part. A space closes a word, and swipe keyboards send several at once.
  const parts = value.trimStart().split(/\s+/);
  parts.forEach((part, p) => {
    const i = typed.length - 1;
    const word = state.words[i];
    const next = part.slice(0, word.length + MAX_EXTRA);
    for (let c = commonPrefix(typed[i], next); c < next.length; c++) {
      keys++;
      if (next[c] === word[c]) correctKeys++;
    }
    typed[i] = next;
    if (p < parts.length - 1 && typed.length < state.words.length) {
      keys++;
      if (next === word) correctKeys++;
      typed.push("");
    }
  });

  const startedAt = state.startedAt ?? (keys > 0 ? at : null);
  return { ...state, typed, keys, correctKeys, startedAt };
}

export function testReducer(state: TestState, action: TestAction): TestState {
  const current = advance(state, action.at);
  if (action.type === "tick" || current.done) return current;
  return applyInput(current, action.value, action.at);
}

export function toResult(state: TestState, lang: Lang): TestResult {
  const typedChars = state.typed.reduce((sum, t) => sum + t.length, 0) + state.typed.length - 1;
  return {
    wpm: Math.round(perMinute(correctChars(state), state.duration)),
    raw: Math.round(perMinute(typedChars, state.duration)),
    accuracy: state.keys ? Math.floor((state.correctKeys / state.keys) * 100) : 0,
    samples: state.samples,
    duration: state.duration,
    lang,
  };
}
