"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { durations, type TestResult } from "./engine";
import { recordBest, testDuration, testLang } from "./storage";
import { TypingResult } from "./typing-result";
import { TypingRound } from "./typing-round";
import { languages } from "./words";

const noSubscription = () => () => {};

type TypingTestProps = {
  /** Focus the words on mount. The overlay does; the 404 page leaves focus alone. */
  autoFocus?: boolean;
};

/** A small typing test: pick a language and a duration, type, share the card. */
export function TypingTest({ autoFocus = false }: TypingTestProps) {
  // The words are random, so they only exist after hydration.
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false);
  const lang = useSyncExternalStore(testLang.subscribe, testLang.get, () => "id" as const);
  const duration = useSyncExternalStore(testDuration.subscribe, testDuration.get, () => 30 as const);
  const [round, setRound] = useState({ id: 0, focus: autoFocus });
  const [finished, setFinished] = useState<{ result: TestResult; previousBest: number } | null>(null);

  const restart = useCallback(() => {
    setFinished(null);
    setRound((r) => ({ id: r.id + 1, focus: true }));
  }, []);

  const finish = useCallback((result: TestResult) => {
    setFinished({ result, previousBest: recordBest(result.lang, result.duration, result.wpm) });
  }, []);

  const options = (
    <>
      <div className="type-option-group" role="group" aria-label="Language">
        {languages.map((l) => (
          <button
            key={l.id}
            type="button"
            className="type-option"
            aria-pressed={lang === l.id}
            onClick={() => {
              testLang.set(l.id);
              restart();
            }}
          >
            {l.name}
          </button>
        ))}
      </div>
      <div className="type-option-group" role="group" aria-label="Duration in seconds">
        {durations.map((d) => (
          <button
            key={d}
            type="button"
            className="type-option"
            aria-pressed={duration === d}
            onClick={() => {
              testDuration.set(d);
              restart();
            }}
          >
            {d}
          </button>
        ))}
      </div>
    </>
  );

  return (
    <div className="type-test">
      {finished ? (
        <TypingResult result={finished.result} previousBest={finished.previousBest} onRestart={restart} />
      ) : mounted ? (
        <TypingRound
          key={`${round.id}-${lang}-${duration}`}
          lang={lang}
          duration={duration}
          autoFocus={round.focus}
          options={options}
          onFinish={finish}
          onRestart={restart}
        />
      ) : null}
    </div>
  );
}
