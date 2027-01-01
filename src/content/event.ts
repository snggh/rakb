export const event = {
  volume: "Vol. 02",
  volumeLabel: "Meetup Vol. 2",
  status: "In preparation",
  titleLines: ["Ruang Aksara", "Keyboard", "Meetup Vol. 2"] as const,
  tagline:
    "One room, a lot of boards. Bring your keyboard, run sound tests, share your builds, and meet people who take switches as seriously as you do.",
  dateLabel: "27 February 2027",
  dayLabel: "Saturday, 15.00 – 19.30",
  timeRange: "15.00 – 19.30",
  registrationOpen: true,
  ctaOpen: "Register now",
  ctaClosed: "Registration not open yet",

  /**
   * Registration is handled by an external ticketing platform. Put the public
   * ticket page URL here (https only) and every "Register" button on the site
   * points at it. While this is `null` the buttons lead to /register, which
   * explains that the ticket link is not live yet.
   *
   * The site itself never collects names, emails, phone numbers or payment
   * proof — that all stays with the ticketing provider.
   */
  ticketUrl: null as string | null,
  /**
   * Mission framing for the Mars Cadet colorway — shown in the hero HUD and on
   * the mission patch. `startsAt` drives the T-minus clock (WIB, UTC+7).
   */
  mission: {
    concept: "Mission: Keyboard Exploration",
    code: "RAKB-02",
    startsAt: "2027-02-27T15:00:00+07:00",
    endsAt: "2027-02-27T19:30:00+07:00",
    /** Venue, from the Google Maps pin (-6.29281, 106.79915). */
    coordinates: "06°17′34″S 106°47′57″E",
    patchDate: "27.02.2027",
  },
  capacity: "± 150 people",
  capacityNote: "Up to 350 keyboards on display",
  venue: {
    shortName: "BMW Motorrad Flagship",
    fullName: "BMW Motorrad Indonesia Flagship Store",
    address: "Jl. TB Simatupang No. 100, Cilandak Barat, South Jakarta 12430",
    shortAddress: "Jl. TB Simatupang No. 100, Cilandak",
    mapQuery:
      "BMW Motorrad Indonesia Flagship Store, Jl. TB Simatupang No.100, Cilandak Barat, Jakarta Selatan",
  },
  announcement: `Hello everyone!

The first Ruang Aksara Keyboard meetup was an extraordinary experience for us. Seeing so many stories, keyboards, and new friendships come out of a single room convinced us that this community deserves to keep growing.

So we are glad to announce that Ruang Aksara Keyboard Meetup Vol. 2 is in preparation.`,
  announcementSignoff: "— The organisers, Ruang Aksara Keyboard",
  heroImage: "/mascot/rakb-mascot-mars-cadet.svg",
  announcementImage: "/gallery/vol1/dsc00750.webp",
} as const;

export function mapEmbedSrc(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}
