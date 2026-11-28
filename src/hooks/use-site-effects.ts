import { useEffect, useState } from "react";

/** Today's date as YYYY-MM-DD in the visitor's timezone. Null until mounted, so SSR and hydration match. */
export function useToday() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-CA"));
  }, []);
  return today;
}

/** Page scroll progress (0 to 1) and whether the visitor has scrolled past the hero. */
export function useScrollProgress() {
  const [state, setState] = useState({ progress: 0, pastHero: false });
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setState({
        progress: max > 0 ? Math.min(window.scrollY / max, 1) : 0,
        pastHero: window.scrollY > 700,
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return state;
}

/** Matches the tiles that animate in (see bento.css). */
const TILE_SELECTOR =
  ".stats-card .stat, .home-link, .event-card, .collab-card, .faq-list article, .help-aside, .about-copy, .avenues, .board-tier, .filter-row, .media-tile, .join-form";

/**
 * Fallback for browsers without scroll-driven CSS animation: tiles fade in as they scroll into view.
 * Where the CSS version is supported this does nothing.
 */
export function useTileReveal(routeKey: string) {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.dataset["tiles"] = "io";
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const watch = () =>
      document.querySelectorAll(TILE_SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        observer.observe(el);
      });
    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.getElementById("main") ?? document.body, {
      childList: true,
      subtree: true,
    });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      delete root.dataset["tiles"];
    };
  }, [routeKey]);
}

/** The id of the section currently crossing the middle of the viewport. */
export function useActiveSection(ids: readonly string[]) {
  const key = ids.join("|");
  const [active, setActive] = useState("");
  useEffect(() => {
    const elements = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!elements.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) setActive(best.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [key]);
  return active;
}
