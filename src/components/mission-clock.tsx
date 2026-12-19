"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

/** Ticks once a minute, on the minute, so every open tab flips together. */
function subscribe(onTick: () => void) {
  let interval = 0;
  const timeout = window.setTimeout(() => {
    onTick();
    interval = window.setInterval(onTick, MINUTE);
  }, MINUTE - (Date.now() % MINUTE));
  return () => {
    window.clearTimeout(timeout);
    window.clearInterval(interval);
  };
}

// A whole-minute number is stable between ticks, so React only re-renders on the minute.
const getSnapshot = () => Math.floor(Date.now() / MINUTE);
const getServerSnapshot = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

type MissionClockProps = {
  startsAt: string;
  endsAt: string;
  className?: string;
};

/**
 * T-minus readout to the meetup. The server (and the static export) renders a
 * placeholder of the same width, so the readout fills in without shifting.
 */
export function MissionClock({ startsAt, endsAt, className }: MissionClockProps) {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (minute === null) {
    return (
      <span className={className} aria-hidden="true">
        T– --D --H --M
      </span>
    );
  }

  const now = minute * MINUTE;
  const start = Date.parse(startsAt);
  const end = Date.parse(endsAt);

  if (now >= end) return <span className={className}>Mission complete</span>;
  if (now >= start) return <span className={className}>Mission live</span>;

  const total = Math.ceil((start - now) / MINUTE);
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const minutes = total % 60;

  return (
    <span
      className={className}
      aria-label={`${days} days, ${hours} hours and ${minutes} minutes to the meetup`}
    >
      T– {days}D {pad(hours)}H {pad(minutes)}M
    </span>
  );
}
