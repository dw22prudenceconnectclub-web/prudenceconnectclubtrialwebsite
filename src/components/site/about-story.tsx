import { useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Cog,
  Globe2,
  HeartHandshake,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { avenues } from "@/data/club";

const avenueIcons: Record<string, LucideIcon> = {
  club: Users,
  community: HeartHandshake,
  vocational: BriefcaseBusiness,
  international: Globe2,
};

const steps = [
  {
    title: "A project is proposed",
    text: "Members bring an idea to the board: a service drive, a workshop, a competition or a talk.",
  },
  {
    title: "The board plans it",
    text: "Directors set the date, the venue and the people responsible, then publish the event on this site.",
  },
  {
    title: "The club records it",
    text: "Attendance and duties are kept in the portal, so every project ends with a clear record.",
  },
] as const;

/** About page: a short introduction, an interactive avenue explorer and how a project runs. */
export function AboutStory() {
  const [active, setActive] = useState<string>(avenues[0].key);
  const current = avenues.find((avenue) => avenue.key === active) ?? avenues[0];
  const CurrentIcon = avenueIcons[current.key] ?? Cog;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const index = avenues.findIndex((avenue) => avenue.key === active);
    const next = avenues[(index + step + avenues.length) % avenues.length] ?? avenues[0];
    setActive(next.key);
    document.getElementById(`story-tab-${next.key}`)?.focus();
  };

  return (
    <>
      <section className="section about-intro" aria-labelledby="about-story-heading">
        <div className="site-container">
          <Reveal className="about-lead">
            <div>
              <div className="eyebrow">Who we are</div>
              <h2 id="about-story-heading">A student club, run by students, backed by Rotary.</h2>
            </div>
            <p>
              Prudence Connect Club is the Interact Club of Prudence School, Dwarka. Interact is
              Rotary International’s service organisation for young people. Our members plan the
              projects, run the sessions and keep the record — with the school and the sponsoring
              Rotary club behind them.
            </p>
          </Reveal>
          <div className="about-facts">
            <Reveal className="tile about-fact" delay={0}>
              <span className="tile-label">Sponsored by</span>
              <strong>Rotary Club of Delhi Vasant Valley</strong>
              <p className="tile-sub">The Rotary club that charters and advises us.</p>
            </Reveal>
            <Reveal className="tile about-fact" delay={70}>
              <span className="tile-label">District</span>
              <strong>Rotary International District 3011</strong>
              <p className="tile-sub">Part of the wider Interact and Rotary family.</p>
            </Reveal>
            <Reveal className="tile about-fact" delay={140}>
              <span className="tile-label">Based at</span>
              <strong>Prudence School, Dwarka</strong>
              <p className="tile-sub">Dwarka Sector 22, New Delhi.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section about-avenues" aria-labelledby="avenues-heading">
        <div className="site-container">
          <Reveal className="section-heading">
            <div>
              <div className="eyebrow">Avenues of Service</div>
              <h2 id="avenues-heading">Four ways we serve.</h2>
            </div>
            <p className="section-intro">
              Rotary organises service under four avenues. Choose one to see what it means for this
              club.
            </p>
          </Reveal>
          <Reveal className="avenue-board" scale>
            <div
              className="avenue-rail"
              role="tablist"
              aria-label="Avenues of Service"
              aria-orientation="vertical"
              onKeyDown={onKeyDown}
            >
              {avenues.map((avenue) => {
                const Icon = avenueIcons[avenue.key] ?? Cog;
                const selected = active === avenue.key;
                return (
                  <button
                    key={avenue.key}
                    type="button"
                    role="tab"
                    id={`story-tab-${avenue.key}`}
                    aria-selected={selected}
                    aria-controls="avenue-detail"
                    tabIndex={selected ? 0 : -1}
                    className="avenue-rail-item"
                    onClick={() => setActive(avenue.key)}
                  >
                    <span className="icon-chip">
                      <Icon aria-hidden="true" />
                    </span>
                    <span>
                      <strong>{avenue.title}</strong>
                      <small>{avenue.summary}</small>
                    </span>
                    <ArrowRight className="avenue-rail-arrow" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div
              className="avenue-detail"
              role="tabpanel"
              id="avenue-detail"
              aria-labelledby={`story-tab-${current.key}`}
            >
              <div className="avenue-detail-inner" key={current.key}>
                <span className="icon-chip icon-chip--lg">
                  <CurrentIcon aria-hidden="true" />
                </span>
                <div className="eyebrow">Avenue {avenues.indexOf(current) + 1} of 4</div>
                <h3>{current.title}</h3>
                <strong>{current.summary}</strong>
                <p>{current.text}</p>
                <Button variant="outline" asChild>
                  <Link to="/events">
                    See the events record <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section about-process" aria-labelledby="process-heading">
        <div className="site-container">
          <Reveal className="section-heading">
            <div>
              <div className="eyebrow">How it works</div>
              <h2 id="process-heading">From an idea to a record.</h2>
            </div>
          </Reveal>
          <ol className="process-list">
            {steps.map((step, index) => (
              <Reveal as="li" className="tile process-step" key={step.title} delay={index * 80}>
                <span className="process-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="rotary-note about-note" delay={120}>
            <Cog size={30} aria-hidden="true" />
            <span>
              Sponsored by <strong>Rotary Club of Delhi Vasant Valley</strong>
              <br />
              Rotary International District 3011
            </span>
          </Reveal>
        </div>
      </section>
    </>
  );
}
