/**
 * Rundown for Vol. 2 — still a draft; times are to be confirmed.
 *
 * `approximate: true` marks a time that follows something outside our control
 * (maghrib) and renders with a ± prefix.
 */
export const rundownStatus = {
  draft: true,
  badge: "Times to confirm",
  note: "Draft rundown · maghrib ±18.16 WIB, per the Kemenag schedule for late February",
} as const;

export type RundownItem = {
  time: string;
  title: string;
  note: string;
  approximate?: boolean;
};

export const rundown: readonly RundownItem[] = [
  { time: "15.00", title: "Doors open", note: "Registration and check-in." },
  { time: "15.30", title: "Workshop · session 1", note: "Stabilizer tuning with builders." },
  { time: "16.00", title: "Typing race · heats", note: "One-on-one rounds." },
  { time: "16.45", title: "Talkshow", note: "Building boards, making content." },
  { time: "17.30", title: "Kahoot quiz", note: "Keyboard knowledge, on phones." },
  { time: "17.50", title: "Typing race · final", note: "The last two racers." },
  { time: "18.16", title: "Maghrib · iftar", note: "Takjil and a shared meal.", approximate: true },
  { time: "18.50", title: "Spin the wheel", note: "One spin per participant." },
  { time: "19.30", title: "Doors close", note: "See you at Vol. 3." },
];

/** What runs the whole time doors are open, alongside the rundown. */
export const openAllDay = {
  label: "Open all day",
  hours: "15.00–19.30",
  items: [
    { id: "showcase", title: "Keyboard showcase" },
    { id: "meetup", title: "Community meetup" },
    { id: "shops", title: "Keyboard shops" },
    { id: "artisan", title: "Artisan corner" },
    { id: "photo", title: "Photo corner" },
  ],
} as const;
