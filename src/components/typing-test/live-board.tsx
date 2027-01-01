"use client";

import { memo, useEffect, useEffectEvent, useId, useRef } from "react";
import {
  AlphaLegend,
  BackspaceLegend,
  CapBody,
  EnterLegend,
  MoonLegend,
  PlanetLegend,
  PunctuationLegend,
  ShiftLegend,
  SolarLegend,
  SpaceLegend,
  TabLegend,
  UNIT,
  faceOf,
  type CapSet,
} from "./keycaps";

type Side = "left" | "right";

type Key = {
  /** `KeyboardEvent.code`: the physical position. */
  code: string;
  set: CapSet;
  /** Width in keycap units; 1 is a letter key. */
  units: number;
  legend: React.ReactNode;
  /** Which half of the split space bar this is. */
  side?: Side;
};

/** No key here: the case fills the space where a Windows key would be. */
type Blocker = { blocker: number };

const alphas = (row: string): Key[] =>
  Array.from(row, (letter) => ({ code: `Key${letter}`, set: "alpha", units: 1, legend: <AlphaLegend letter={letter} /> }));

const SPACE = { left: 2.25, right: 2.75 };
const spaceKey = (side: Side): Key => ({
  code: "Space",
  set: "black",
  units: SPACE[side],
  side,
  legend: <SpaceLegend units={SPACE[side]} side={side} />,
});

/** A 40% WKL: four rows of 12 units, split space bar, blockers beside both Controls. */
const COLUMNS = 12;
const ROWS: readonly (readonly (Key | Blocker)[])[] = [
  [
    { code: "Escape", set: "black", units: 1, legend: <PlanetLegend /> },
    ...alphas("QWERTYUIOP"),
    { code: "Backspace", set: "white", units: 1, legend: <BackspaceLegend /> },
  ],
  [
    { code: "Tab", set: "white", units: 1.25, legend: <TabLegend /> },
    ...alphas("ASDFGHJKL"),
    { code: "Enter", set: "white", units: 1.75, legend: <EnterLegend /> },
  ],
  [
    { code: "ShiftLeft", set: "orange", units: 1.75, legend: <ShiftLegend /> },
    ...alphas("ZXCVBNM"),
    { code: "Comma", set: "alpha", units: 1, legend: <PunctuationLegend shifted="<" plain="," /> },
    { code: "Period", set: "alpha", units: 1, legend: <PunctuationLegend shifted=">" plain="." /> },
    { code: "ShiftRight", set: "orange", units: 1.25, legend: <ShiftLegend /> },
  ],
  [
    { code: "ControlLeft", set: "gold", units: 1.25, legend: <SolarLegend units={1.25} /> },
    { blocker: 1 },
    { code: "AltLeft", set: "orange", units: 1.25, legend: <MoonLegend name="Deimos" units={1.25} /> },
    spaceKey("left"),
    spaceKey("right"),
    { code: "AltRight", set: "orange", units: 1.25, legend: <MoonLegend name="Phobos" units={1.25} /> },
    { blocker: 1 },
    { code: "ControlRight", set: "gold", units: 1.25, legend: <SolarLegend units={1.25} /> },
  ],
];

/** The case around the keys: slim cheeks, a deeper forehead and chin. */
const CASE = { x: 15, y: 27 };
const WIDTH = COLUMNS * UNIT + CASE.x * 2;
const HEIGHT = ROWS.length * UNIT + CASE.y * 2;
/** How far the cut-out runs past the keys. */
const WELL = 2.5;

type Placed = { key: Key; x: number; y: number };

const placed: Placed[] = ROWS.flatMap((row, r) => {
  let x = CASE.x;
  return row.flatMap((item) => {
    const at = x;
    x += ("blocker" in item ? item.blocker : item.units) * UNIT;
    return "blocker" in item ? [] : [{ key: item, x: at, y: CASE.y + r * UNIT }];
  });
});

/** The clock, as a line across both halves of the space bar. */
function SpaceTimer({ side, seconds }: { side: Side; seconds: number }) {
  const { x, y, w, h } = faceOf(SPACE[side]);
  const share = SPACE.left / (SPACE.left + SPACE.right);
  // Each half runs clear of its corner marks and up to the split.
  const from = side === "left" ? x + 20 : x + 4;
  return (
    <rect
      className="type-timer"
      x={from}
      y={y + h / 2 - 1.5}
      width={w - 24}
      height="3"
      rx="1.5"
      fill="var(--cap-black-legend)"
      style={{
        animationDuration: `${seconds * (side === "left" ? share : 1 - share)}s`,
        animationDelay: side === "left" ? "0s" : `${seconds * share}s`,
      }}
    />
  );
}

/** The drawing. Memoised: it changes when the clock starts, not on every letter. */
const BoardArt = memo(function BoardArt({ timerSeconds }: { timerSeconds: number | null }) {
  const metal = useId();
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--case-light)" />
          <stop offset="1" stopColor="var(--case-dark)" />
        </linearGradient>
      </defs>
      <rect width={WIDTH} height={HEIGHT} rx="5" fill="var(--case-edge)" />
      <rect x="1" y="1" width={WIDTH - 2} height={HEIGHT - 3.5} rx="4.5" fill={`url(#${metal})`} />
      <path d={`M5 1.75H${WIDTH - 5}`} stroke="#fff" strokeWidth="1.5" opacity="0.7" />

      {placed.map(({ key, x, y }) => (
        <rect
          key={`${x}-${y}`}
          x={x - WELL}
          y={y - WELL}
          width={key.units * UNIT + WELL * 2}
          height={UNIT + WELL * 2}
          rx="3"
          fill="var(--case-well)"
        />
      ))}

      {placed.map(({ key, x, y }) => {
        const face = faceOf(key.units);
        return (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`} className="type-key" data-code={key.code} data-side={key.side}>
            <rect className="type-key-glow" width={key.units * UNIT} height={UNIT} rx="3" />
            <g className="type-cap">
              <CapBody set={key.set} units={key.units} />
              <rect className="type-key-miss" x={face.x} y={face.y} width={face.w} height={face.h} rx="5" />
              {key.legend}
              {key.side && timerSeconds !== null ? <SpaceTimer side={key.side} seconds={timerSeconds} /> : null}
            </g>
          </g>
        );
      })}
    </svg>
  );
});

const LEFT_HAND = /^[qwertasdfgzxcvb]$/i;

type LiveBoardProps = {
  /** The character the test wants next; any other character lights its key as a miss. */
  expected: string;
  /** Length of the test once the clock runs, or `null` while it waits. */
  timerSeconds: number | null;
};

/**
 * A keyboard that follows the real one. Presses go straight to the DOM on
 * `keydown`, without a render in between, so a cap moves on the same frame as
 * the finger. Decorative: the test works the same without it.
 */
export function LiveBoard({ expected, timerSeconds }: LiveBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  /** The half of the space bar for the next space: the thumb opposite the last letter's hand. */
  const thumbRef = useRef<Side>("right");

  const press = useEffectEvent((e: KeyboardEvent) => {
    const letter = /^[a-z]$/i.test(e.key);
    if (letter) thumbRef.current = LEFT_HAND.test(e.key) ? "right" : "left";
    // Letters go by what they type, so Dvorak and AZERTY light the right legend.
    const code = letter ? `Key${e.key.toUpperCase()}` : e.code;
    const half = code === "Space" ? `[data-side="${thumbRef.current}"]` : "";
    const key = boardRef.current?.querySelector(`[data-code="${CSS.escape(code)}"]${half}`);
    const typing = e.target instanceof HTMLInputElement && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (!e.repeat) key?.setAttribute("data-pressed", typing && e.key !== expected ? "miss" : "hit");
  });

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const release = (selector: string) => {
      board.querySelectorAll(`${selector}[data-pressed]`).forEach((key) => key.removeAttribute("data-pressed"));
    };
    const releaseAll = () => release("");
    const onKeyDown = (e: KeyboardEvent) => press(e);
    const onKeyUp = (e: KeyboardEvent) => {
      // macOS never reports the keyup of a key held together with Command.
      if (e.key === "Meta") releaseAll();
      else release(`[data-code="${CSS.escape(/^[a-z]$/i.test(e.key) ? `Key${e.key.toUpperCase()}` : e.code)}"]`);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", releaseAll);
    };
  }, []);

  return (
    <div ref={boardRef} className="type-board" aria-hidden="true">
      <BoardArt timerSeconds={timerSeconds} />
    </div>
  );
}
