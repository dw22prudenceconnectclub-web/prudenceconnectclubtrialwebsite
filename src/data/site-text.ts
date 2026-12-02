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
