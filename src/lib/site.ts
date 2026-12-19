export const site = {
  name: "Ruang Aksara Keyboard",
  description:
    "Ruang Aksara Keyboard is a collective movement built around bringing people together through mechanical keyboards",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakb.co.id",
  instagram: "https://www.instagram.com/ruangaksarakb/",
  youtube: "https://www.youtube.com/@ruangaksarakb",
  instagramHandle: "@ruangaksarakb",
  youtubeHandle: "@ruangaksarakb",
  email: "ruangaksarakb@gmail.com",
  whatsapp: "https://wa.me/6281290414505",
  whatsappNumber: "0812-9041-4505",
  /** WhatsApp is hidden from the footer contacts for now; flip to true to show it. */
  showWhatsapp: false,
} as const;

/**
 * Tools is hidden from the menus (and sitemap) until it has real content.
 * The /tools page still exists; flip to true to list it again.
 */
export const showTools = false;

export const navItems = [
  { href: "/schedule", label: "Schedule" },
  { href: "/getting-there", label: "Getting There" },
  { href: "/rules", label: "Rules" },
  { href: "/gallery", label: "Gallery" },
  { href: "/community", label: "About Us" },
  ...(showTools ? [{ href: "/tools", label: "Tools" } as const] : []),
  { href: "/faq", label: "FAQ" },
] as const;

export const routes: readonly string[] = [
  "/",
  ...navItems.map((item) => item.href),
  "/register",
];
