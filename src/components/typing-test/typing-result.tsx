"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { TestResult } from "./engine";
import { CARD_SIZE, cardBlob, drawCard } from "./share-card";
import { BOARD_MAX, NAME_MAX, playerBoard, playerName } from "./storage";

type ShareMethod = "share" | "copy" | "none";

/** Phones get the share sheet, where the group chats are; desktops get the clipboard. */
function shareMethod(): ShareMethod {
  const probe = new File([], "card.png", { type: "image/png" });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [probe] })) return "share";
  if (typeof ClipboardItem !== "undefined" && typeof navigator.clipboard?.write === "function") return "copy";
  return "none";
}

type TypingResultProps = {
  result: TestResult;
  /** Best WPM for this language and duration before this run; 0 if there was none. */
  previousBest: number;
  onRestart: () => void;
};

export function TypingResult({ result, previousBest, onRestart }: TypingResultProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const name = useSyncExternalStore(playerName.subscribe, playerName.get, () => "");
  const board = useSyncExternalStore(playerBoard.subscribe, playerBoard.get, () => "");
  const [method] = useState(shareMethod);
  const [status, setStatus] = useState("");

  // Focus the panel, not a button: people are often still typing when time runs out.
  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
    rootRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => void drawCard(canvas, result, { name, board });
    draw();
    // The card follows the WoB / BoW switch.
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [result, name, board]);

  const fileName = `rakb-typing-test-${result.wpm}wpm.png`;

  const share = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const file = new File([await cardBlob(canvas)], fileName, { type: "image/png" });
      await navigator.share({ files: [file] });
      setStatus("");
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Sharing did not work here. Download the image instead.");
    }
  };

  const copy = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      // Safari wants the pending blob itself, handed over within the click.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": cardBlob(canvas) })]);
      setStatus("Copied. Paste it into your group chat.");
    } catch {
      setStatus("Copying did not work here. Download the image instead.");
    }
  };

  const download = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = URL.createObjectURL(await cardBlob(canvas));
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus("Image saved.");
    } catch {
      setStatus("The image could not be saved. Take a screenshot instead.");
    }
  };

  const headline =
    result.wpm > previousBest
      ? "New personal best"
      : previousBest > 0
        ? `Your best is ${previousBest} WPM`
        : "No correct words this time";
  const summary = `${result.wpm} words per minute, ${result.accuracy}% accuracy, ${result.raw} raw WPM`;

  return (
    <div
      ref={rootRef}
      className="type-result"
      role="group"
      aria-label={`Your result: ${summary}`}
      tabIndex={-1}
      onKeyDown={(e) => {
        // A leftover space would scroll the page away from the result.
        if (e.key === " " && e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <canvas ref={canvasRef} className="type-card" width={CARD_SIZE} height={CARD_SIZE} role="img" aria-label={`Result card: ${summary}`} />

      <div className="type-share">
        <div>
          <p className="dialog-title">{headline}</p>
          <p className="mt-1 text-ui text-(--dim)">
            Add your details to the card if you like. They stay in this browser.
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-name`}>Name or handle</label>
          <input
            id={`${id}-name`}
            className="input"
            value={name}
            maxLength={NAME_MAX}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => playerName.set(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-board`}>Keyboard and switches</label>
          <input
            id={`${id}-board`}
            className="input"
            value={board}
            maxLength={BOARD_MAX}
            autoComplete="off"
            spellCheck={false}
            placeholder="Neo65, HMX Cloud"
            onChange={(e) => playerBoard.set(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          {method === "share" ? (
            <button type="button" className="btn btn-primary" onClick={share}>
              Share image
            </button>
          ) : null}
          {method === "copy" ? (
            <button type="button" className="btn btn-primary" onClick={copy}>
              Copy image
            </button>
          ) : null}
          <button type="button" className={`btn ${method === "none" ? "btn-primary" : "btn-secondary"}`} onClick={download}>
            Download
          </button>
          <button type="button" className="btn btn-secondary" onClick={onRestart}>
            Try again
          </button>
        </div>
        <p className="type-status" role="status">
          {status}
        </p>
      </div>
    </div>
  );
}
