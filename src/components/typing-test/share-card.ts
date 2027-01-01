import { logoMark } from "@/components/logo";
import { MASCOT_PAINT } from "@/components/mascot-gmk-a-parts";
import { mascotParts, type MascotPath } from "@/components/mascot-gmk-a-paths";
import { event } from "@/content/event";
import { site } from "@/lib/site";
import type { TestResult } from "./engine";
import { languages } from "./words";

/**
 * The result as a picture, drawn on a canvas so what people see is exactly the
 * file they send. Every colour and font is read from the page's own tokens, so
 * the card wears the active colorway and legend mode.
 */

/** Square: group chats show it whole, without cropping. */
export const CARD_SIZE = 1080;
const MARGIN = 72;
const RIGHT = CARD_SIZE - MARGIN;

export type CardDetails = { name: string; board: string };

/** The character alone: no speech bubble, no ground shadow. Same paint order as the live mascot. */
const FIGURE: readonly (readonly MascotPath[])[] = [
  mascotParts.handOpen,
  mascotParts.body,
  mascotParts.legBack,
  mascotParts.legFront,
  mascotParts.eyeLeft,
  mascotParts.pupilLeft,
  mascotParts.eyeRight,
  mascotParts.pupilRight,
  mascotParts.face,
  mascotParts.armFist,
];

type Theme = {
  /** Resolves a custom property, given as `--token` or `var(--token)`. */
  color: (token: string) => string;
  display: string;
  sans: string;
  mono: string;
};

function readTheme(): Theme {
  const style = getComputedStyle(document.documentElement);
  const value = (token: string) => style.getPropertyValue(token.replace(/^var\((.*)\)$/, "$1")).trim();
  return {
    color: value,
    display: value("--font-display"),
    sans: value("--font-body"),
    mono: value("--font-mono"),
  };
}

type TextOptions = { font: string; color: string; align?: CanvasTextAlign };

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, { font, color, align = "left" }: TextOptions) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

/** The largest size up to `size` at which `value` fits in `width`. */
function fitSize(ctx: CanvasRenderingContext2D, value: string, weight: number, size: number, family: string, width: number) {
  ctx.font = `${weight} ${size}px ${family}`;
  return Math.min(size, Math.floor((size * width) / Math.max(1, ctx.measureText(value).width)));
}

function drawBackdrop(ctx: CanvasRenderingContext2D, { color }: Theme) {
  ctx.fillStyle = color("--color-bg");
  ctx.fillRect(0, 0, CARD_SIZE, CARD_SIZE);

  ctx.fillStyle = color("--hud-line");
  for (let i = 36; i < CARD_SIZE; i += 36) {
    ctx.fillRect(i, 0, 1, CARD_SIZE);
    ctx.fillRect(0, i, CARD_SIZE, 1);
  }

  // Viewfinder brackets, as around the homepage mascot.
  const inset = 32;
  const arm = 40;
  ctx.strokeStyle = color("--hud-bracket");
  ctx.lineWidth = 3;
  for (const [x, y, dx, dy] of [
    [inset, inset, 1, 1],
    [CARD_SIZE - inset, inset, -1, 1],
    [inset, CARD_SIZE - inset, 1, -1],
    [CARD_SIZE - inset, CARD_SIZE - inset, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * arm, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * arm);
    ctx.stroke();
  }
}

function drawLogo(ctx: CanvasRenderingContext2D, { color }: Theme, x: number, y: number, height: number) {
  const { width: w, height: h, plates, glyphs } = logoMark;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / h, height / h);
  for (const { fill, inset } of plates) {
    ctx.fillStyle = color(fill);
    ctx.beginPath();
    ctx.roundRect(inset, inset, w - inset * 2, h - inset * 2, h / 2 - inset);
    ctx.fill();
  }
  // The glyphs live in the flipped, 10× space the artwork was drawn in; see LogoMark.
  ctx.translate(-172, 867 - 46.9);
  ctx.scale(0.1, -0.1);
  for (const glyph of glyphs) {
    ctx.fillStyle = color(glyph.fill);
    ctx.fill(new Path2D(glyph.d));
  }
  ctx.restore();
}

function drawMascot(ctx: CanvasRenderingContext2D, { color }: Theme, x: number, y: number, width: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 300, width / 300);
  ctx.translate(8, -122);
  for (const path of FIGURE.flat()) {
    const token = MASCOT_PAINT[path.fill.toLowerCase()];
    ctx.fillStyle = (token && color(token)) || path.fill;
    ctx.globalAlpha = path.opacity ?? 1;
    ctx.globalCompositeOperation = path.blend ?? "source-over";
    ctx.fill(new Path2D(path.d));
  }
  ctx.restore();
}

/** Running WPM over the test: one series, zero-based, so only the axes need labels. */
function drawChart(ctx: CanvasRenderingContext2D, { color, mono }: Theme, result: TestResult) {
  const left = MARGIN + 60;
  const top = 640;
  const bottom = 840;
  const { samples, duration } = result;
  const peak = Math.max(...samples, 1);
  const step = [10, 20, 30, 40, 50, 75, 100].find((s) => peak <= s * 2) ?? 200;
  const max = step * 2;
  // The first second is too short to be a speed, so the line starts at the second one.
  const points = samples.map((v, i) => ({ s: i + 1, v })).slice(1);
  const px = (s: number) => left + ((s - 2) / (duration - 2)) * (RIGHT - left);
  const py = (v: number) => bottom - (Math.min(v, max) / max) * (bottom - top);
  const label = { font: `400 22px ${mono}`, color: color("--dim") };

  for (const v of [0, step, max]) {
    ctx.fillStyle = color("--color-divider");
    ctx.fillRect(left, Math.round(py(v)), RIGHT - left, 2);
    text(ctx, String(v), left - 16, py(v) + 8, { ...label, align: "right" });
  }
  text(ctx, "2s", left, bottom + 38, label);
  text(ctx, `${duration}s`, RIGHT, bottom + 38, { ...label, align: "right" });

  const line = new Path2D();
  points.forEach(({ s, v }) => line.lineTo(px(s), py(v)));
  const area = new Path2D(line);
  area.lineTo(RIGHT, bottom);
  area.lineTo(left, bottom);
  area.closePath();
  ctx.fillStyle = color("--accent-soft-bg");
  ctx.fill(area);

  const accent = color("--color-accent");
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke(line);

  const end = points[points.length - 1];
  ctx.beginPath();
  ctx.arc(px(end.s), py(end.v), 9, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = color("--color-bg");
  ctx.stroke();
}

/** Draws the whole card. Safe to call again on the same canvas. */
export async function drawCard(canvas: HTMLCanvasElement, result: TestResult, { name, board }: CardDetails): Promise<void> {
  const theme = readTheme();
  const { color, display, sans, mono } = theme;
  // Canvas text falls back silently, so the web fonts must be in first.
  await Promise.all(
    [`400 100px ${display}`, `400 24px ${sans}`, `600 40px ${sans}`, `400 24px ${mono}`].map((f) => document.fonts.load(f)),
  ).catch(() => {});

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const strong = color("--color-strong");
  const dim = color("--dim");

  drawBackdrop(ctx, theme);

  drawLogo(ctx, theme, MARGIN, MARGIN, 68);
  const language = languages.find((l) => l.id === result.lang)?.name;
  text(ctx, `${language}, ${result.duration} seconds`, RIGHT, MARGIN + 44, {
    font: `400 28px ${sans}`,
    color: dim,
    align: "right",
  });

  drawMascot(ctx, theme, 668, 190, 344);

  const wpm = String(result.wpm);
  const size = fitSize(ctx, wpm, 400, 250, display, 560);
  text(ctx, wpm, MARGIN - 8, 400, { font: `400 ${size}px ${display}`, color: strong });
  text(ctx, "words per minute", MARGIN, 470, { font: `400 34px ${sans}`, color: color("--color-accent-2") });

  let x = MARGIN;
  for (const [value, label] of [
    [`${result.accuracy}%`, "accuracy"],
    [String(result.raw), "raw WPM"],
  ]) {
    text(ctx, value, x, 572, { font: `600 44px ${sans}`, color: strong });
    x += ctx.measureText(value).width + 14;
    text(ctx, label, x, 572, { font: `400 28px ${sans}`, color: dim });
    x += ctx.measureText(label).width + 48;
  }

  drawChart(ctx, theme, result);

  ctx.fillStyle = color("--color-divider");
  ctx.fillRect(MARGIN, 912, RIGHT - MARGIN, 2);

  const host = new URL(site.url).host;
  text(ctx, host, RIGHT, 964, { font: `600 32px ${sans}`, color: strong, align: "right" });
  const meetup = `${event.volumeLabel}, ${event.dateLabel}`;
  text(ctx, meetup, RIGHT, 1006, { font: `400 24px ${sans}`, color: dim, align: "right" });
  const room = RIGHT - MARGIN - ctx.measureText(meetup).width - 40;

  const lines = [name.trim(), board.trim()].filter(Boolean);
  const [first = site.name, second] = lines;
  text(ctx, first, MARGIN, 964, { font: `600 ${fitSize(ctx, first, 600, 36, sans, room)}px ${sans}`, color: strong });
  if (second) {
    text(ctx, second, MARGIN, 1006, { font: `400 ${fitSize(ctx, second, 400, 26, sans, room)}px ${sans}`, color: dim });
  }
}

export function cardBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The card could not be exported"))), "image/png");
  });
}
