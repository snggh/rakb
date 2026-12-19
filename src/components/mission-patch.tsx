import { useId } from "react";

type MissionPatchProps = {
  /** Top arc, e.g. "Mission: Keyboard Exploration". */
  concept: string;
  /** Bottom arc, e.g. "RAKB-02 · 27.02.2027". */
  caption: string;
  /** Legend on the keycap. Keep it to two or three characters. */
  legend: string;
  className?: string;
};

/** A four-point star centred on (x, y), drawn with concave sides. */
function star(x: number, y: number, s: number) {
  return `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;
}

/**
 * The meetup's mission patch: a keycap in orbit inside an embroidered-style
 * roundel. Original artwork for RAKB, drawn with `--patch-*` and `--hud-gold`
 * tokens so it follows the colorway and legend mode. Decorative: the text it
 * carries is already on the page, so it is hidden from assistive tech.
 */
export function MissionPatch({ concept, caption, legend, className }: MissionPatchProps) {
  const id = useId();
  const top = `${id}-top`;
  const bottom = `${id}-bottom`;
  const front = `${id}-front`;

  return (
    <svg
      className={`mission-patch${className ? ` ${className}` : ""}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Top arc runs clockwise from 200° to -20°, so glyphs stand outward
            from the baseline and the long concept line has room to breathe. */}
        <path id={top} d="M 29.5 125.7 A 75 75 0 1 1 170.5 125.7" />
        {/* Bottom arc runs counter-clockwise, so glyphs stand inward and read upright. */}
        <path id={bottom} d="M 17 100 A 83 83 0 0 0 183 100" />
        {/* The near half of the orbit, drawn again over the keycap. */}
        <clipPath id={front}>
          <rect x="30" y="106" width="140" height="40" />
        </clipPath>
      </defs>

      <circle cx="100" cy="100" r="98" fill="var(--patch-bg)" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="var(--patch-ring)" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="66" fill="var(--patch-disc)" />

      <g className="mission-patch-type" fill="var(--patch-text)">
        <text fontSize="8.75" letterSpacing="1.2">
          <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">
            {concept.toUpperCase()}
          </textPath>
        </text>
        <text fontSize="8.5" letterSpacing="2">
          <textPath href={`#${bottom}`} startOffset="50%" textAnchor="middle">
            {caption.toUpperCase()}
          </textPath>
        </text>
      </g>
      {/* Separators between the two arcs of text. */}
      <circle cx="23.7" cy="120.4" r="2.4" fill="var(--patch-ring)" />
      <circle cx="176.3" cy="120.4" r="2.4" fill="var(--patch-ring)" />

      <g transform="rotate(-16 100 108)">
        <ellipse
          cx="100"
          cy="108"
          rx="58"
          ry="17"
          fill="none"
          stroke="var(--patch-ring)"
          strokeWidth="2.5"
          opacity="0.55"
        />
      </g>

      <g strokeLinejoin="round" stroke="var(--patch-cap-ink)" strokeWidth="2.5">
        <path d="M61 133 L139 133 L129 80 L71 80 Z" fill="var(--patch-cap)" />
        <rect x="73" y="70" width="54" height="50" rx="7" fill="var(--patch-cap-top)" />
      </g>
      <text
        className="mission-patch-type"
        x="100"
        y="101"
        fontSize="15"
        textAnchor="middle"
        fill="var(--patch-ring)"
      >
        {legend}
      </text>

      <g transform="rotate(-16 100 108)" clipPath={`url(#${front})`}>
        <ellipse
          cx="100"
          cy="108"
          rx="58"
          ry="17"
          fill="none"
          stroke="var(--patch-ring)"
          strokeWidth="2.5"
        />
      </g>
      <circle cx="152" cy="94" r="4" fill="var(--patch-ring)" />

      <g fill="var(--hud-gold)">
        <path d={star(56, 68, 7)} />
        <path d={star(146, 62, 4.5)} />
        <path d={star(64, 140, 3.5)} />
      </g>
    </svg>
  );
}
