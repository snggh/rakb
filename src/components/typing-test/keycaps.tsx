/**
 * The keyset on the live board: GMK Mars Cadet, drawn after the real kits —
 * grey alphas with APL sublegends and white and orange modifiers (Mission
 * Control), the planet, Deimos, Phobos and black space bars (Curiosity), and
 * the gold solar panels (Solar Array). Colours are the `--cap-*` tokens.
 *
 * All art is in board units: one keycap unit is `UNIT` wide and tall.
 */

export const UNIT = 60;

/** Top-down Cherry profile: the face sits high on the cap, with a deep front slope. */
const GAP = 0.75;
const SLOPE = { side: 9, top: 2.5, front: 12.5 };

export type CapSet = "alpha" | "white" | "orange" | "black" | "gold";

type Face = { x: number; y: number; w: number; h: number };

/** Where a cap's face lies, from the key's own top left corner. */
export function faceOf(units: number): Face {
  return {
    x: GAP + SLOPE.side,
    y: GAP + SLOPE.top,
    w: units * UNIT - 2 * (GAP + SLOPE.side),
    h: UNIT - 2 * GAP - SLOPE.top - SLOPE.front,
  };
}

/** The bare cap: a skirt, three shaded slopes and the face. */
export function CapBody({ set, units }: { set: CapSet; units: number }) {
  const [l, t, r, b] = [GAP, GAP, units * UNIT - GAP, UNIT - GAP];
  const { x, y, w, h } = faceOf(units);
  const [fr, fb] = [x + w, y + h];
  // Slopes run in under the face's rounded corners.
  const c = 2;
  return (
    <>
      <rect x={l} y={t} width={r - l} height={b - t} rx="2.5" fill={`var(--cap-${set}-side)`} />
      <path d={`M${l} ${t + 1}L${x + c} ${y}V${fb - c}L${l} ${b - 1}Z`} fill="#fff" opacity="0.1" />
      <path d={`M${r} ${t + 1}L${fr - c} ${y}V${fb - c}L${r} ${b - 1}Z`} fill="#000" opacity="0.14" />
      <path d={`M${l + 1} ${b}L${x + c} ${fb - c}H${fr - c}L${r - 1} ${b}Z`} fill="#000" opacity="0.07" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill={`var(--cap-${set})`} />
      {/* The dish catches light along its top edge. */}
      <path d={`M${x + 5} ${y + 0.6}H${fr - 5}`} stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.28" />
    </>
  );
}

/** APL sublegends, each stroked in a 12 × 12 box. */
const APL: Record<string, string> = {
  Q: "M2 10L6 2L10 10",
  W: "M2 2L6 10L10 2",
  E: "M2.5 10V6a3.5 3.5 0 0 1 7 0V10",
  R: "M2.5 2V6a3.5 3.5 0 0 0 7 0V2",
  T: "M10 2.5H6a3.5 3.5 0 0 0 0 7H10",
  Y: "M2 2.5H6a3.5 3.5 0 0 1 0 7H2",
  U: "M2 2L6 10L10 2M3.6 5.2H8.4",
  I: "M6 6C4.8 4.4 4 3.8 3 3.8a2.2 2.2 0 0 0 0 4.4C4 8.2 4.8 7.6 6 6S8 3.8 9 3.8a2.2 2.2 0 0 1 0 4.4C8 8.2 7.2 7.6 6 6Z",
  O: "M3 2H9V10H3M9 6H4",
  P: "M4 2.6C7.5 1 9.5 3.5 9 6.5C8.6 9 7 10.3 5.3 10.2C3.5 10 2.9 8.2 3.6 6.8C4.5 5 7.8 5 9 6.8",
  A: "M6 2V10M2 10H10",
  S: "M2 2H10M6 2V10",
  D: "M2 2V10M2 6H10",
  F: "M10 2V10M2 6H10",
  G: "M6 11V1.5M3.5 4L6 1.5L8.5 4",
  H: "M6 1V10.5M3.5 8L6 10.5L8.5 8",
  J: "M11 6H1.5M4 3.5L1.5 6L4 8.5",
  K: "M1 6H10.5M8 3.5L10.5 6L8 8.5",
  L: "M1 6H11M3 4L1 6L3 8M9 4L11 6L9 8",
  Z: "M3.5 2V10H8.5",
  X: "M8.5 2H3.5V10",
  C: "M2 4.5H10M2 7.5H10M8 2L4 10",
  V: "M2 4.8C3.4 2.6 4.8 3 6 4S8.6 5.4 10 3.2M2 8.5H10",
  B: "M2 3H10M2 6H10M2 9H10",
  N: "M9.5 1.5L2.5 4.5L9.5 7.5M2.5 10.3H9.5",
  M: "M2.5 1.5L9.5 4.5L2.5 7.5M2.5 10.3H9.5",
};

const LINE = { fill: "none", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function AlphaLegend({ letter }: { letter: string }) {
  const { x, y, w, h } = faceOf(1);
  return (
    <>
      <text x={x + 4.5} y={y + 14.5} fontSize="14.5" fill="var(--cap-alpha-legend)">
        {letter}
      </text>
      <path
        d={APL[letter]}
        transform={`translate(${x + w - 16.5} ${y + h - 17.5})`}
        stroke="var(--cap-alpha-legend)"
        {...LINE}
      />
      {/* Homing bars. */}
      {letter === "F" || letter === "J" ? (
        <path d={`M${x + w / 2 - 5} ${y + h - 3}h10`} stroke="var(--cap-alpha-side)" strokeWidth="1.8" strokeLinecap="round" />
      ) : null}
    </>
  );
}

export function PunctuationLegend({ shifted, plain }: { shifted: string; plain: string }) {
  const { x, y, h } = faceOf(1);
  return (
    <g fontSize="13" fill="var(--cap-alpha-legend)">
      <text x={x + 5} y={y + 14}>
        {shifted}
      </text>
      <text x={x + 5} y={y + h - 8}>
        {plain}
      </text>
    </g>
  );
}

export function BackspaceLegend() {
  const { x, y, h } = faceOf(1);
  return <path d="M20 0H0M5 -4.5L0 0L5 4.5" transform={`translate(${x + 9} ${y + h / 2})`} stroke="var(--cap-white-legend)" {...LINE} />;
}

export function TabLegend() {
  const { x, y } = faceOf(1);
  return (
    <g transform={`translate(${x + 6} ${y + 9})`}>
      <path
        d="M0 -3.5V3.5M16 0H2.5M6 -3L2.5 0L6 3M16 21.5V28.5M0 25H13.5M10 22L13.5 25L10 28"
        stroke="var(--cap-white-legend)"
        {...LINE}
      />
      <text x="0" y="16" fontSize="10" fill="var(--cap-white-legend)">
        Tab
      </text>
    </g>
  );
}

export function EnterLegend() {
  const { x, y, h } = faceOf(1);
  return (
    <g transform={`translate(${x + 8} ${y + h / 2})`}>
      <path d="M18 -5V2H0M5 -2.5L0 2L5 6.5" stroke="var(--cap-white-legend)" {...LINE} />
      <text x="24" y="4.5" fontSize="11" fill="var(--cap-white-legend)">
        Enter
      </text>
    </g>
  );
}

export function ShiftLegend() {
  const { x, y, h } = faceOf(1);
  return (
    <g transform={`translate(${x + 5} ${y + h / 2})`}>
      <path d="M6.5 -8L13 -0.5H9.5V7H3.5V-0.5H0Z" stroke="var(--cap-orange-legend)" {...LINE} />
      <text x="17" y="4" fontSize="11" fill="var(--cap-orange-legend)">
        Shift
      </text>
    </g>
  );
}

/** Mars's two moons, each with its own small dot in the sky. */
export function MoonLegend({ name, units }: { name: string; units: number }) {
  const { x, y, w, h } = faceOf(units);
  return (
    <g fill="var(--cap-orange-legend)">
      <text x={x + 7} y={y + h / 2 + 4} fontSize="11">
        {name}
      </text>
      <circle cx={x + w - 7} cy={y + 7} r="1.8" />
    </g>
  );
}

/** A four-point star with concave sides. */
function star(x: number, y: number, s: number) {
  return `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;
}

export function PlanetLegend() {
  const { x, y, w, h } = faceOf(1);
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2 + 1})`}>
      <g fill="var(--cap-black-legend)">
        <circle r="10.5" />
        <path d={star(11.5, -13, 4)} />
        <path d={star(15.5, -7, 2)} />
        <path d={star(-6.5, 16, 2.2)} />
      </g>
      {/* The ring passes behind the planet's far side and out past the near one. */}
      <path d="M-8.6 7.2C-13.5 12.4 -15.6 13.8 -14.2 9.6C-13.4 7.2 -12 4.6 -10 2" stroke="var(--cap-black-legend)" {...LINE} />
      <path d="M-9 7.6C-3.4 3.6 0.6 0 4 -4" stroke="var(--cap-black)" {...LINE} />
      <path d={star(4, -4, 8.5)} fill="var(--cap-black)" />
    </g>
  );
}

const PANEL = { inset: 5.5, cols: 11, rows: 8 };

/** The solar cells: a dark panel, the cap's own gold showing through as grid lines. */
export function SolarLegend({ units }: { units: number }) {
  const face = faceOf(units);
  const { inset, cols, rows } = PANEL;
  const [x, y, w, h] = [face.x + inset, face.y + inset, face.w - inset * 2, face.h - inset * 2];
  const [cw, ch] = [w / cols, h / rows];
  const lines = [
    ...Array.from({ length: cols - 1 }, (_, i) => `M${x + cw * (i + 1)} ${y}v${h}`),
    ...Array.from({ length: rows - 1 }, (_, i) => `M${x} ${y + ch * (i + 1)}h${w}`),
  ].join("");
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="4" fill="var(--cap-gold-legend)" />
      <path d={lines} stroke="var(--cap-gold)" strokeWidth="1.1" />
      <rect x={x + cw * 4} y={y + ch * 3} width={cw * 3} height={ch * 2} fill="var(--cap-gold-legend)" />
    </>
  );
}

/**
 * The black bar's corner marks. The board splits its space bar, so each half
 * carries the marks of its own outer end and the two read as one bar.
 */
export function SpaceLegend({ units, side }: { units: number; side: "left" | "right" }) {
  const { x, y, w, h } = faceOf(units);
  const flip = side === "left" ? 1 : -1;
  const edge = side === "left" ? x + 5 : x + w - 5;
  const mark = "M0 7V3L3 0H8V3H4.5L3.5 4V7Z";
  return (
    <>
      <path d={mark} transform={`translate(${edge} ${y + 5}) scale(${flip} 1)`} fill="var(--cap-orange-legend)" />
      <path d={mark} transform={`translate(${edge} ${y + h - 5}) scale(${flip} -1)`} fill="var(--cap-black-legend)" />
    </>
  );
}
