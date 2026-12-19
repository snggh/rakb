/**
 * Theme = legend mode × colorway.
 *
 * Legend mode borrows keycap vocabulary instead of "dark" / "light":
 *   WoB — White on Black: light legends on a dark board (the default).
 *   BoW — Black on White: dark legends on a light board.
 *
 * Colorway is the palette the whole site is dressed in — the plan is to run one
 * GMK-style colorway per meetup. Adding one is two steps:
 *   1. Add an entry here.
 *   2. Add the matching `[data-colorway="<id>"]` blocks in `src/app/globals.css`
 *      (copy the commented template at the bottom of the theme layer).
 * Nothing else in the codebase reads colors directly, so the site follows.
 */

export const themeStorageKey = "rakb-legend";

export type LegendMode = (typeof legendModes)[number]["id"];

export const legendModes = [
  {
    id: "wob",
    label: "WoB",
    name: "White on Black",
    hint: "Light legends, dark board",
  },
  {
    id: "bow",
    label: "BoW",
    name: "Black on White",
    hint: "Dark legends, light board",
  },
] as const;

export type Colorway = {
  id: string;
  name: string;
  /** Shown in the community/tools pages if we ever list past colorways. */
  note: string;
  /**
   * Legend mode for a first visit, before anyone picks one. Leave it out to
   * follow the operating system's light/dark setting.
   */
  defaultMode?: LegendMode;
};

export const colorways = [
  {
    id: "default",
    name: "Aksara",
    note: "House colorway — plain black, plain white, one blue accent.",
  },
  {
    id: "foundation",
    name: "Foundation",
    note: "Warm greige and cream with a full set of colorful alphas.",
  },
  {
    id: "a",
    name: "GMK A",
    note: "Deep teal-blue against a cool grey plate, with a red accent.",
  },
  {
    id: "mars-cadet",
    name: "Mars Cadet",
    note: "Off-white and grey mission hardware, charcoal instruments, one safety-orange accent.",
    defaultMode: "bow",
  },
] as const satisfies readonly Colorway[];

/**
 * The colorway the site is currently wearing. Point this at the upcoming
 * meetup's theme — it is the single switch for the whole site and the logo.
 */
export const activeColorway: (typeof colorways)[number]["id"] = "mars-cadet";

const active: Colorway | undefined = colorways.find((c) => c.id === activeColorway);

/**
 * The active colorway's first-visit legend mode, or `null` to follow the OS.
 * A stored choice always wins over either.
 */
export const colorwayDefaultMode: LegendMode | null = active?.defaultMode ?? null;

/** What the page renders before the pre-paint script runs, and without JavaScript. */
export const defaultLegendMode: LegendMode = colorwayDefaultMode ?? "wob";
