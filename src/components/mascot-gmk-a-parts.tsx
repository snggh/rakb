import type { MascotPath } from "@/components/mascot-gmk-a-paths";

/**
 * The artwork's flat colours, each mapped to a `--mascot-*` token so a colorway
 * can repaint the mascot from globals.css. The `fill` attribute keeps the
 * original colour as a fallback; the inline style wins wherever CSS runs.
 */
const PAINT: Record<string, string> = {
  "#1d648a": "var(--mascot-ink)",
  "#00648c": "var(--mascot-ink-2)",
  "#d8dee2": "var(--mascot-cap)",
  "#7c93a0": "var(--mascot-cap-side)",
  "#a44747": "var(--mascot-accent)",
  "#7c2f2f": "var(--mascot-accent-deep)",
  "#faefdd": "var(--mascot-eye)",
  "#251c14": "var(--mascot-pupil)",
  "#fff": "var(--mascot-highlight)",
};

type MascotPathsProps = {
  list: readonly MascotPath[];
  /** Paint every path in this part with one colour instead of the artwork's. */
  paint?: string;
};

/** Renders one body part's paths in the artwork's paint order. */
export function MascotPaths({ list, paint }: MascotPathsProps) {
  return (
    <>
      {list.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill}
          opacity={p.opacity}
          style={{
            fill: paint ?? PAINT[p.fill.toLowerCase()] ?? p.fill,
            mixBlendMode: p.blend,
          }}
        />
      ))}
    </>
  );
}

type PivotProps = {
  at: { readonly x: number; readonly y: number };
  className: string;
  children: React.ReactNode;
};

/**
 * Lets CSS rotate `children` about a point in viewBox units without relying on
 * `transform-origin`, whose reference box differs between browsers for SVG.
 * The outer and inner groups carry attribute transforms; only the middle one
 * is styled, so a CSS transform never overrides an attribute.
 */
export function Pivot({ at, className, children }: PivotProps) {
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <g className={className}>
        <g transform={`translate(${-at.x} ${-at.y})`}>{children}</g>
      </g>
    </g>
  );
}
