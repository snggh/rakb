export type Sponsor = {
  id: string;
  name: string;
  logo?: string;
};

/**
 * Hidden until Vol. 2 tickets open. Flip to true to show the sponsor
 * sections on the home and About Us pages again.
 */
export const showSponsors = false;

export const sponsors: Sponsor[] = [
  { id: "sp1", name: "Sponsor logo" },
  { id: "sp2", name: "Sponsor logo" },
  { id: "sp3", name: "Sponsor logo" },
  { id: "sp4", name: "Sponsor logo" },
  { id: "sp5", name: "Logo" },
  { id: "sp6", name: "Logo" },
];

export const sponsorsIntro =
  "Shops, artisans, and friends of the community who supplied prizes, parts, and equipment. Slots for Vol. 2 are open.";
