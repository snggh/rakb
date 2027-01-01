import type { MascotPath } from "@/components/mascot-gmk-a-paths";

/**
 * The artwork's flat colours, each mapped to a `--mascot-*` token so a colorway
 * can repaint the mascot from globals.css. The `fill` attribute keeps the
 * original colour as a fallback; the inline style wins wherever CSS runs.
 */
export const MASCOT_PAINT: Record<string, string> = {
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
            fill: paint ?? MASCOT_PAINT[p.fill.toLowerCase()] ?? p.fill,
            mixBlendMode: p.blend,
          }}
        />
      ))}
    </>
  );
}
