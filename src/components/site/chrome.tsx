import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, Menu, X, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { socialLinks } from "@/data/club";

export type NavItem = { id: string; label: string };

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Prudence Connect Club home">
      <img src={logo} alt="Prudence Connect Club logo" width="52" height="52" />
      <div>
        <div className="brand-name">Prudence Connect Club</div>
        <div className="brand-sub">Interact · District 3011</div>
      </div>
    </Link>
  );
}

export function SiteHeader({
  items,
  active,
  progress,
}: {
  items: NavItem[];
  active: string;
  progress: number;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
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
              aria-current={active === item.id ? "true" : undefined}
            >
              {item.label}
            </a>
          ))}
          <Button variant="gold" asChild className="nav-cta">
            <Link to="/login">
              Member Login <ArrowRight />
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
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <Button variant="gold" asChild>
            <Link to="/login">
              Member Login <ArrowRight />
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ items }: { items: NavItem[] }) {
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
