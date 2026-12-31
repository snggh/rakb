type HudFrameProps = {
  children: React.ReactNode;
  /** Readouts pinned to the frame's corners. Short, uppercase-friendly text. */
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
  className?: string;
};

/**
 * Viewfinder chrome around a hero object: corner brackets, edge ticks and four
 * corner readouts, all drawn with `--hud-*` tokens. Purely decorative framing;
 * the readouts are real text so they stay selectable and readable.
 */
export function HudFrame({
  children,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
  className,
}: HudFrameProps) {
  return (
    <div className={`hud-frame${className ? ` ${className}` : ""}`}>
      <span className="hud-corner" data-corner="tl" aria-hidden="true" />
      <span className="hud-corner" data-corner="tr" aria-hidden="true" />
      <span className="hud-corner" data-corner="bl" aria-hidden="true" />
      <span className="hud-corner" data-corner="br" aria-hidden="true" />
      <span className="hud-tick" data-edge="left" aria-hidden="true" />
      <span className="hud-tick" data-edge="right" aria-hidden="true" />
      {topLeft ? <div className="hud-readout" data-corner="tl">{topLeft}</div> : null}
      {topRight ? <div className="hud-readout" data-corner="tr">{topRight}</div> : null}
      {bottomLeft ? <div className="hud-readout" data-corner="bl">{bottomLeft}</div> : null}
      {bottomRight ? <div className="hud-readout" data-corner="br">{bottomRight}</div> : null}
      {children}
    </div>
  );
}

/** Technical grid behind a section: fine minor lines, stronger major lines, faded at the edges. */
export function HudGrid() {
  return <div className="hud-grid" aria-hidden="true" />;
}
