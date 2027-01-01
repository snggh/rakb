import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { event } from "@/content/event";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${event.volumeLabel}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Required by `output: "export"` — the card is rendered once at build time.
export const dynamic = "force-static";

/** Twinkles around the mascot, same four-point shape as the mission patch. */
const stars = [
  { x: 52, y: 92, r: 15 },
  { x: 458, y: 44, r: 11 },
  { x: 492, y: 318, r: 14 },
  { x: 24, y: 336, r: 9 },
];

const starPath = ({ x, y, r }: (typeof stars)[number]) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const mascot = await readFile(join(process.cwd(), "public", event.heroImage), "base64");

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1b1d1d",
          color: "#f2f2ef",
          padding: 64,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: -180,
            left: 560,
            width: 640,
            height: 520,
            background: "rgba(238, 105, 0, 0.22)",
            filter: "blur(80px)",
          }}
        />
        <svg
          width="520"
          height="440"
          viewBox="0 0 520 440"
          style={{ position: "absolute", top: 64, left: 620 }}
        >
          <ellipse
            cx="260"
            cy="226"
            rx="248"
            ry="74"
            transform="rotate(-16 260 226)"
            fill="none"
            stroke="#ff8a3d"
            strokeWidth="3"
            opacity="0.55"
          />
          {stars.map((star) => (
            <path key={`${star.x}-${star.y}`} d={starPath(star)} fill="#f0b64a" />
          ))}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img
          src={`data:image/svg+xml;base64,${mascot}`}
          alt=""
          width={353}
          height={430}
          style={{ position: "absolute", top: 74, left: 704 }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 16,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#ff8a3d",
            fontWeight: 500,
          }}
        >
          {event.mission.concept} · {event.mission.code}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 600,
              lineHeight: 0.95,
              letterSpacing: -3,
            }}
          >
            <div>Ruang Aksara</div>
            <div>Keyboard</div>
            <div style={{ color: "#8c8e8f" }}>Meetup Vol. 2</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#c5c7ca",
            borderTop: "1px solid #393b3b",
            paddingTop: 24,
          }}
        >
          <div>{event.dateLabel}</div>
          <div>{event.venue.shortName}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
