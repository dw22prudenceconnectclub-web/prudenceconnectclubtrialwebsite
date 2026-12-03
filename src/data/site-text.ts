export type SiteTextField = {
  key: string;
  label: string;
  fallback: string;
  multiline?: boolean;
};

/**
 * Text the admin can change from the portal. Each key is read on the public site through
 * `useSiteText`, which falls back to the text here when nothing has been saved. To make another
 * piece of text editable, add it here and read it with `t("key")`.
 */
export const siteTextFields: SiteTextField[] = [
  { key: "hero.title", label: "Home: main heading", fallback: "Prudence Connect Club" },
  { key: "hero.intro", label: "Home: introduction", fallback: "We bring together the students of Prudence School, Dwarka, to learn, lead and serve through structured projects, workshops and community action.", multiline: true },
  { key: "about.title", label: "About: heading", fallback: "A student club, run by students, backed by Rotary." },
  { key: "about.avenues", label: "About: service heading", fallback: "Four ways we serve." },
  { key: "about.process", label: "About: process heading", fallback: "From an idea to a record." },
  { key: "help.title", label: "Help: heading", fallback: "Questions, answered." },
  { key: "help.faq", label: "Help: FAQ heading", fallback: "Common questions." },
  { key: "intro.motto", label: "Introduction: motto", fallback: "Service Above Self" },
  { key: "intro.branch", label: "Introduction: school branch", fallback: "Prudence School · Dwarka Sector 22" },
  { key: "intro.district", label: "Introduction: district", fallback: "Rotary District 3011" },
  {
    key: "home.explore.title",
    label: "Home page: “Explore” heading",
    fallback: "Every way to serve, in one place.",
  },
  {
    key: "home.explore.intro",
    label: "Home page: “Explore” intro",
    fallback: "Follow the club’s work, or jump straight to the part that matters to you.",
    multiline: true,
  },
  {
    key: "help.compose.intro",
    label: "Help page: message box intro",
    fallback: "Messages go to the directors’ inbox. You will see any reply in your portal.",
    multiline: true,
  },
  {
    key: "help.contact.title",
    label: "Help page: contacts card title",
    fallback: "Other ways to reach us",
  },
  {
    key: "help.contact.empty",
    label: "Help page: text when no contacts are published",
    fallback:
      "Contact details have not been published yet. Please speak to a member of the board at Prudence School.",
    multiline: true,
  },
];

const fallbacks = Object.fromEntries(siteTextFields.map((field) => [field.key, field.fallback]));

/** Saved text if present and not blank, otherwise the built-in text. */
export function resolveSiteText(content: Record<string, string>, key: string) {
  const saved = content[key]?.trim();
  return saved ? saved : (fallbacks[key] ?? "");
}
