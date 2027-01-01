"use client";

import { memo, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { LiveBoard } from "./live-board";
import { SENTINEL, createTest, testReducer, toResult, type Duration, type TestResult } from "./engine";
import { pickWords, type Lang } from "./words";

/** Enough for 60 seconds at 400 WPM. */
const WORD_COUNT = 400;
/** Words rendered past the current one: comfortably more than the three visible lines. */
const LOOKAHEAD = 60;
const TICK_MS = 100;

type WordProps = {
  word: string;
  typed: string | undefined;
  current: boolean;
};

const Word = memo(function Word({ word, typed = "", current }: WordProps) {
  const extra = typed.slice(word.length);
  return (
    <span className="type-word" data-current={current ? "" : undefined}>
      {Array.from(word, (char, i) => (
        <span key={i} data-state={i < typed.length ? (typed[i] === char ? "right" : "wrong") : undefined}>
          {char}
        </span>
      ))}
      {Array.from(extra, (char, i) => (
        <span key={word.length + i} data-state="extra">
          {char}
        </span>
      ))}
    </span>
  );
});

type TypingRoundProps = {
  lang: Lang;
  duration: Duration;
  autoFocus: boolean;
  /** The settings row. It gives its place to the clock while the test runs. */
  options: React.ReactNode;
  onFinish: (result: TestResult) => void;
  onRestart: () => void;
};

/** One run of the test. Remount it (a new `key`) for fresh words and a fresh clock. */
export function TypingRound({ lang, duration, autoFocus, options, onFinish, onRestart }: TypingRoundProps) {
  const [state, dispatch] = useReducer(testReducer, null, () => createTest(pickWords(lang, WORD_COUNT), duration));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  const index = state.typed.length - 1;
  const current = state.typed[index];
  const expected = state.words[index][current.length] ?? " ";
  const running = state.startedAt !== null && !state.done;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  // The reducer may refuse or trim what was typed; the input follows it.
  useLayoutEffect(() => {
    const input = inputRef.current;
    const value = SENTINEL + state.typed[state.typed.length - 1];
    if (input && input.value !== value) input.value = value;
  }, [state]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => dispatch({ type: "tick", at: performance.now() }), TICK_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (state.done) onFinish(toResult(state, lang));
  }, [state, lang, onFinish]);

  // Caret and line scroll: measured, because where a word wraps is the browser's call.
  useLayoutEffect(() => {
    const words = wordsRef.current;
    const caret = caretRef.current;
    if (!words || !caret) return;
    const place = () => {
      const word = words.querySelector<HTMLElement>("[data-current]");
      if (!word) return;
      const next = word.children[current.length] as HTMLElement | undefined;
      const last = word.lastElementChild as HTMLElement;
      const x = next ? next.offsetLeft : last.offsetLeft + last.offsetWidth;
      const line = word.offsetHeight;
      caret.style.transform = `translate(${x}px, ${word.offsetTop}px)`;
      // Keep the current line in the middle of the three once past the first.
      words.style.transform = `translateY(${-Math.max(0, word.offsetTop - line)}px)`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(words);
    return () => observer.disconnect();
  }, [index, current]);

  // Typing anywhere on the page starts the test, unless a control has the key.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const input = inputRef.current;
      if (!input || document.activeElement === input || e.key.length !== 1) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, button, a, [tabindex], [contenteditable]")) return;
      if (e.key === " ") e.preventDefault();
      // Focus moves before the character lands, so the first letter is not lost.
      input.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="type-round" data-running={running ? "" : undefined} data-focused={focused ? "" : undefined}>
      <div className="type-top">
        <div className="type-options" inert={running}>
          {options}
        </div>
        <span className="type-clock" role="timer" aria-label="Seconds left" aria-hidden={!running}>
          {duration - state.samples.length}
        </span>
      </div>

      <div
        className="type-stage-text"
        // Keep the input focused through the press, and focus on click only: iOS
        // raises the keyboard for a fresh focus made inside a click.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          className="type-input"
          type="text"
          defaultValue={SENTINEL}
          lang={lang}
          aria-label={`Type the words on screen. The ${duration} second clock starts with your first letter.`}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          onChange={(e) => dispatch({ type: "input", value: e.target.value, at: performance.now() })}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            // The caret on screen is always at the end; keep the real one there too.
            if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) e.preventDefault();
          }}
          onFocus={(e) => {
            const end = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(end, end);
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
        />
        <div className="type-clip" aria-hidden="true">
          <div ref={wordsRef} className="type-words" lang={lang}>
            <span ref={caretRef} className="type-caret" />
            {state.words.slice(0, index + LOOKAHEAD).map((word, i) => (
              <Word key={i} word={word} typed={state.typed[i]} current={i === index} />
            ))}
          </div>
        </div>
        {running && !focused ? (
          <div className="type-away" aria-hidden="true">
            <span className="type-only-fine">Click to keep typing</span>
            <span className="type-only-coarse">Tap to keep typing</span>
          </div>
        ) : null}
      </div>

      {running || focused ? null : (
        <p className="type-only-coarse type-tap-hint" aria-hidden="true">
          Tap the words to start
        </p>
      )}

      <LiveBoard expected={expected} timerSeconds={running ? duration : null} />

      <button type="button" className="type-restart" onClick={onRestart}>
        New words
        <span className="type-restart-keys type-only-fine" aria-hidden="true">
          <kbd>Tab</kbd>
          <kbd>Enter</kbd>
        </span>
      </button>
    </div>
  );
}
