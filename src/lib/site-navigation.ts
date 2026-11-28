/**
 * The public site is one scrolling document. These ids are the single source of truth for
 * header links, footer links, old-route redirects and scroll-spy highlighting.
 */
export const publicSections = [
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "reports", label: "Reports" },
  { id: "awards", label: "Awards" },
  { id: "collaborate", label: "Collaborate" },
  { id: "media", label: "Media" },
  { id: "board", label: "Board" },
  { id: "participate", label: "Participate" },
  { id: "help", label: "Help" },
] as const;

export type PublicSectionId = (typeof publicSections)[number]["id"];

export const publicSectionIds: readonly PublicSectionId[] = publicSections.map(
  (section) => section.id,
);
