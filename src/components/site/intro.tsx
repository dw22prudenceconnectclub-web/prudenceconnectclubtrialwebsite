import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown } from "lucide-react";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { fitWordmark, introPhases, logoTarget } from "@/lib/intro";
import { useSiteText } from "@/hooks/use-site-text";

const lines = ["Prudence", "Connect", "Club"] as const;

/**
 * Full-screen gold splash shown first on the home page. It starts with only the logo, large, in the
 * middle. Scrolling flies the logo up and shrinks it while the wordmark, motto, branch and district
 * come up; a second scroll phase then slides the site over the splash. Scroll-driven values are
 * written straight to CSS variables, so scrolling never re-renders React.
 */
export function IntroSplash() {
  const t = useSiteText();
  const stageRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const word = wordRef.current;
    const slot = slotRef.current;
    const logoEl = logoRef.current;
    if (!stage || !word || !slot || !logoEl) return;
    const lineEls = Array.from(word.querySelectorAll<HTMLElement>(".intro-line"));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
        window.innerHeight * 0.42,
      );
      word.style.width = `${width}px`;
      lineEls.forEach((el, i) => {
        const size = sizes[i];
        if (size) el.style.fontSize = `${size}px`;
      });
      word.dataset["fit"] = "true";
      // Offsets ignore transforms, so this stays correct while the site is sliding over the splash.
      const target = logoTarget(
        { width: stage.clientWidth, height: stage.clientHeight },
        {
          centerX: word.offsetLeft + slot.offsetLeft + slot.offsetWidth / 2,
          centerY: word.offsetTop + slot.offsetTop + slot.offsetHeight / 2,
          size: slot.offsetWidth,
        },
        logoEl.offsetWidth,
      );
      stage.style.setProperty("--dx", `${target.dx.toFixed(1)}px`);
      stage.style.setProperty("--dy", `${target.dy.toFixed(1)}px`);
      stage.style.setProperty("--s", target.scale.toFixed(4));
    };
    const update = () => {
      frame = 0;
      const { reveal, cover } = calm
        ? { reveal: 1, cover: 0 }
        : introPhases(window.scrollY, window.innerHeight);
      stage.style.setProperty("--r", reveal.toFixed(3));
      stage.style.setProperty("--p", cover.toFixed(3));
      // The site panel reads the same value so its shadow only appears as it slides over the splash.
      stage.parentElement?.style.setProperty("--p", cover.toFixed(3));
      if (cover >= 0.9) stage.dataset["done"] = "true";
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
    <>
      <section ref={stageRef} className="intro-stage" aria-label="Welcome to Prudence Connect Club">
        <div className="intro-meta">
          <span>Interact Club</span>
          <span>{t("intro.branch")}</span>
          <span>{t("intro.district")}</span>
        </div>
        <img
          ref={logoRef}
          className="intro-logo"
          src={logo}
          alt="Prudence Connect Club logo"
          width="460"
          height="460"
        />
        <div ref={wordRef} className="intro-word" role="img" aria-label="Prudence Connect Club">
          <div ref={slotRef} className="intro-slot" aria-hidden="true" />
          <div className="intro-lines" aria-hidden="true">
            {lines.map((line, i) => (
              <span className="intro-line" style={{ "--i": i } as CSSProperties} key={line}>
                {line}
              </span>
            ))}
          </div>
        </div>
        <div className="intro-foot">
          <span>{t("intro.motto")}</span>
          <a className="intro-cue" href="#home-content" onClick={enter}>
            Scroll to enter <ArrowDown aria-hidden="true" />
          </a>
        </div>
      </section>
      <div className="intro-spacer" aria-hidden="true" />
    </>
  );
}
