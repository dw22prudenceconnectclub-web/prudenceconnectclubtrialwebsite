import { Camera, Lock, UsersRound } from "lucide-react";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { Reveal } from "@/components/ui/reveal";
import { publicSections } from "@/lib/site-navigation";

/** Decorative club seal used in the hero, intro and photo-ready surfaces. */
export function OrbitMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`orbit-mark ${compact ? "orbit-mark--compact" : ""}`} aria-hidden="true">
      <span className="orbit-ring orbit-ring--one" />
      <span className="orbit-ring orbit-ring--two" />
      <span className="orbit-ring orbit-ring--three" />
      <span className="orbit-core">
        <img src={logo} alt="" />
      </span>
      <span className="orbit-satellite orbit-satellite--a" />
      <span className="orbit-satellite orbit-satellite--b" />
      <span className="orbit-satellite orbit-satellite--c" />
    </div>
  );
}

/** A labelled image slot. No photo is invented; approved images can be dropped in later. */
export function PhotoFrame() {
  return (
    <div
      className="photo-frame"
      role="img"
      aria-label="Space reserved for official club photographs"
    >
      <div className="photo-frame-sky" aria-hidden="true" />
      <div className="photo-frame-grid" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <OrbitMark compact />
      <span className="photo-frame-note">
        <Camera aria-hidden="true" /> Official photos will appear here
      </span>
    </div>
  );
}

/** A quiet, accessible section shortcut rail for desktop visitors. */
export function SectionRail({ active }: { active: string }) {
  return (
    <nav className="section-rail" aria-label="Section shortcuts">
      {publicSections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          aria-label={`Jump to ${section.label}`}
          aria-current={active === section.id ? "location" : undefined}
        >
          <span className="rail-dot" aria-hidden="true" />
          <span className="rail-label" aria-hidden="true">
            {section.label}
          </span>
        </a>
      ))}
    </nav>
  );
}

/** Repeated brand phrases. Decorative only; the real headline stays in the hero. */
export function Marquee() {
  const phrases = [
    "Service Above Self",
    "Led by Students",
    "Rotary District 3011",
    "Prudence School · Dwarka",
  ];
  return (
    <div className="v-marquee" aria-hidden="true">
      <div className="v-marquee-track">
        {[...phrases, ...phrases, ...phrases, ...phrases].map((phrase, index) => (
          <span key={`${phrase}-${index}`}>
            <i className="v-marquee-mark" aria-hidden="true" /> {phrase}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Truthful media wall shown while official reels and videos are still unpublished. */
export function MediaPlaceholder({
  items,
}: {
  items: { title: string; kind: "Reels" | "YouTube" }[];
}) {
  return (
    <section className="section media-section" aria-labelledby="media-pending-heading">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Gallery</div>
            <h2 id="media-pending-heading">The club in motion.</h2>
          </div>
          <p className="section-intro">
            Official reels and videos will appear here once their links are approved. No embed is
            loaded until there is a published link.
          </p>
        </div>
        <div className="media-wall">
          {items.map((item, index) => (
            <Reveal
              className="media-tile media-tile--placeholder"
              key={item.title}
              delay={index * 70}
            >
              <div className="media-tile-art" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <img className="media-logo" src={logo} alt="" loading="lazy" />
              <span className="media-kind">{item.kind}</span>
              <div className="media-caption">
                <h3>{item.title}</h3>
                <small>
                  <Lock aria-hidden="true" /> Link pending
                </small>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Truthful board wall: roles are known, names stay unpublished until an administrator approves them. */
export function BoardPlaceholder({ roles, note }: { roles: string[]; note?: string }) {
  return (
    <section className="section board-section" aria-labelledby="board-pending-heading">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Leadership</div>
            <h2 id="board-pending-heading">Meet the Board.</h2>
          </div>
          <p className="section-intro">
            {note ??
              "Names appear here only after an administrator approves them. The role structure is already part of the club record."}
          </p>
        </div>
        <div className="board-wall">
          {roles.map((role, index) => (
            <Reveal className="board-card-skeleton" key={role} delay={(index % 5) * 60}>
              <div className="board-photo">
                <UsersRound aria-hidden="true" />
              </div>
              <h3>{role}</h3>
              <p>Awaiting publication</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
