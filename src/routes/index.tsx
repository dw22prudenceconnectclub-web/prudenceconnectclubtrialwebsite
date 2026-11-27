import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { SiteFooter, SiteHeader, type NavItem } from "@/components/site/chrome";
import {
  About,
  Board,
  Collaborate,
  Events,
  Hero,
  Media,
  Stats,
  hasBoard,
  hasMedia,
} from "@/components/site/sections";
import { Participate } from "@/components/site/participate";
import { useActiveSection, useScrollProgress, useToday } from "@/hooks/use-site-effects";

const title = "Prudence Connect Club — Service Above Self";
const description =
  "The student-led Interact Club of Prudence School, Dwarka. Explore our events, learn about our Avenues of Service and register to participate.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const navItems: NavItem[] = [
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "collaborate", label: "Collaborate" },
  ...(hasMedia ? [{ id: "media", label: "Media" }] : []),
  ...(hasBoard ? [{ id: "board", label: "Board" }] : []),
  { id: "participate", label: "Participate" },
];
const navIds = navItems.map((item) => item.id);

function Index() {
  const today = useToday();
  const { progress, pastHero } = useScrollProgress();
  const active = useActiveSection(navIds);
  const [selectedEvent, setSelectedEvent] = useState("");
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader items={navItems} active={active} progress={progress} />
      <main id="main">
        <Hero today={today} onSelectEvent={setSelectedEvent} />
        <Stats />
        <About />
        <Events onSelectEvent={setSelectedEvent} />
        <Collaborate />
        <Media />
        <Board />
        <Participate selected={selectedEvent} onSelectEvent={setSelectedEvent} />
      </main>
      <SiteFooter items={navItems} />
      {pastHero && (
        <button
          type="button"
          className="to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp />
        </button>
      )}
    </>
  );
}
