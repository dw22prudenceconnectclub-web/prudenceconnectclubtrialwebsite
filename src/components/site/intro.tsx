import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown } from "lucide-react";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { fitWordmark, introProgress } from "@/lib/intro";

const lines = ["Prudence", "Connect", "Club"] as const;

/**
 * Full-screen wordmark shown first on the home page. It stays pinned while the site slides up
 * over it as the visitor scrolls, then the header appears. Scroll-driven values are written
 * straight to CSS variables, so scrolling never re-renders React.
 */
export function IntroSplash() {
  const stageRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const word = wordRef.current;
    if (!stage || !word) return;
    const lineEls = Array.from(word.querySelectorAll<HTMLElement>(".intro-line"));
    let frame = 0;

    const fit = () => {
      lineEls.forEach((el) => {
        el.style.fontSize = "100px";
      });
      const widths = lineEls.map((el) => el.getBoundingClientRect().width);
      if (widths.some((w) => w === 0)) return;
      const { width, sizes } = fitWordmark(
        widths,
        Math.min(window.innerWidth * 0.92, 1400),
        window.innerHeight * 0.34,
      );
      word.style.width = `${width}px`;
      lineEls.forEach((el, i) => {
        const size = sizes[i];
        if (size) el.style.fontSize = `${size}px`;
      });
      word.dataset["fit"] = "true";
    };
    const update = () => {
      frame = 0;
      const p = introProgress(window.scrollY, window.innerHeight);
      stage.style.setProperty("--p", p.toFixed(3));
      // The site panel reads the same value so its shadow only appears as it slides over the splash.
      stage.parentElement?.style.setProperty("--p", p.toFixed(3));
      if (p >= 0.9) stage.dataset["done"] = "true";
      else delete stage.dataset["done"];
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      fit();
      onScroll();
    };

    fit();
    update();
    void document.fonts.ready.then(fit);
    document.fonts.addEventListener("loadingdone", fit);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.fonts.removeEventListener("loadingdone", fit);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("home-content")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section ref={stageRef} className="intro-stage" aria-label="Welcome to Prudence Connect Club">
      <div className="intro-meta" aria-hidden="true">
        <span>Interact Club</span>
        <span>Prudence School · Dwarka</span>
        <span>Rotary District 3011</span>
      </div>
      <div ref={wordRef} className="intro-word" role="img" aria-label="Prudence Connect Club">
        <img className="intro-logo" src={logo} alt="" width="240" height="240" />
        <div className="intro-lines" aria-hidden="true">
          {lines.map((line, i) => (
            <span className="intro-line" style={{ "--i": i } as CSSProperties} key={line}>
              {line}
            </span>
          ))}
        </div>
      </div>
      <div className="intro-foot">
        <span>Service Above Self</span>
        <div className="intro-progress" aria-hidden="true">
          <span />
        </div>
        <a className="intro-cue" href="#home-content" onClick={enter}>
          Scroll to enter <ArrowDown aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
