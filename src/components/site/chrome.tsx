import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, Menu, X, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { socialLinks } from "@/data/club";
import { useActiveSection, useHashScroll, useScrollProgress } from "@/hooks/use-site-effects";
import { publicSections, publicSectionIds } from "@/lib/site-navigation";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { useAuth } from "@/hooks/use-auth";

export type NavItem = (typeof publicSections)[number];

/** One source of truth for header, footer and old-route redirects. */
export const publicNavItems: readonly NavItem[] = publicSections;

function scrollToTop() {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}

export function Brand() {
  return (
    <Link className="brand" to="/" hash="top">
      <img src={logo} alt="" width="52" height={52} />
      <div>
        <div className="brand-name">Prudence Connect Club</div>
        <div className="brand-sub">Interact · District 3011</div>
      </div>
    </Link>
  );
}

export function SiteHeader({ items, progress }: { items: readonly NavItem[]; progress: number }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(publicSectionIds);
  const { userId } = useAuth();

  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />
      <div className="site-container nav-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {items.map((item) => (
            <a
              className="nav-link"
              href={`#${item.id}`}
              key={item.id}
              aria-current={active === item.id ? "location" : undefined}
            >
              {item.label}
            </a>
          ))}
          <Button variant="gold" asChild className="nav-cta">
            <Link to={userId ? "/portal" : "/login"}>
              {userId ? "My portal" : "Member Login"} <ArrowRight />
            </Link>
          </Button>
        </nav>
        <Button
          variant="nav"
          size="icon"
          className="mobile-menu-button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </div>
      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {items.map((item) => (
            <a
              className="mobile-link"
              href={`#${item.id}`}
              key={item.id}
              aria-current={active === item.id ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <Button variant="gold" asChild>
            <Link to={userId ? "/portal" : "/login"} onClick={() => setMenuOpen(false)}>
              {userId ? "My portal" : "Member Login"} <ArrowRight />
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ items }: { items: readonly NavItem[] }) {
  const socials = [
    { key: "instagram", icon: Instagram, label: "Instagram" },
    { key: "youtube", icon: Youtube, label: "YouTube" },
  ] as const;
  const linked = socials.filter((s) => socialLinks[s.key]);
  return (
    <footer>
      <div className="site-container">
        <div className="footer-top">
          <div className="footer-about">
            <Brand />
            <p>
              The student-led Interact Club of Prudence School, Dwarka, sponsored by the Rotary Club
              of Delhi Vasant Valley.
            </p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <h2>Explore</h2>
            {items.map((item) => (
              <a href={`#${item.id}`} key={item.id}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="footer-contact">
            <h2>Find us</h2>
            <p>
              Prudence School
              <br />
              Dwarka Sector 22
              <br />
              New Delhi
            </p>
            {linked.length > 0 && (
              <div className="footer-socials">
                {linked.map((s) => (
                  <Button key={s.key} asChild variant="nav" size="icon">
                    <a
                      href={socialLinks[s.key]}
                      aria-label={s.label}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <s.icon />
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Prudence Connect Club. Service Above Self.</span>
          <span>Rotary International District 3011 · Built by the Director of IT</span>
        </div>
      </div>
    </footer>
  );
}

/** Shared public shell: skip link, anchor header, footer and back-to-top on the single page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  const { progress, pastHero } = useScrollProgress();
  const demo = useDemoMode();
  useHashScroll();
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {demo && (
        <div role="status" className="demo-banner">
          Development demo — sample data only, not real club records.
        </div>
      )}
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader items={publicNavItems} progress={progress} />
      <main id="main">{children}</main>
      <SiteFooter items={publicNavItems} />
      {pastHero && (
        <button type="button" className="to-top" aria-label="Back to top" onClick={scrollToTop}>
          <ArrowUpIcon />
        </button>
      )}
    </>
  );
}

// Keeping the icon local avoids another name collision in this file.
function ArrowUpIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}
