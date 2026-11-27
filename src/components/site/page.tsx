import type { ReactNode } from "react";

/** Shared page header for the split public routes. */
export function PageHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  return (
    <div className="site-container page-heading reveal">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{intro}</p>
    </div>
  );
}

export function PageEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="site-container">
      <p className="empty-state">{children}</p>
    </div>
  );
}

/** Open Graph and basic meta shared by every public page. */
export function siteHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} — Prudence Connect Club` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — Prudence Connect Club` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
