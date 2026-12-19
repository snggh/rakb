export type Member = {
  id: string;
  name: string;
  role: string;
  photo: string;
  /** Shown with an "In Memoriam" note on the team grid. */
  inMemoriam?: boolean;
};

export const members: Member[] = [
  {
    id: "seno",
    name: "Seno Rahmanto",
    role: "Founder & Creative Lead",
    photo: "/team/seno.webp",
    inMemoriam: true,
  },
  {
    id: "dito",
    name: "Pradipto Jati",
    role: "Finance & Administration",
    photo: "/team/dito.webp",
  },
  {
    id: "arden",
    name: "Arden Joewondo",
    role: "Program Lead & Operations",
    photo: "/team/arden.webp",
  },
  {
    id: "hendra",
    name: "Hendra Saputra",
    role: "Advisor & Partner Relations",
    photo: "/team/hendra.webp",
  },
];
