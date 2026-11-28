import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  BriefcaseBusiness,
  CalendarPlus,
  Check,
  Cog,
  Globe2,
  HeartHandshake,
  Instagram,
  Play,
  UserRound,
  Users,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClubGear } from "@/components/club-gear";
import logo from "@/assets/prudence-connect-club-logo.jpeg";
import { nextEvent } from "@/data/portal";
import { listPublishedMedia } from "@/lib/portal-api";
import { AddAllUpcoming, AskDirectors } from "@/components/site/event-actions";
import { OrbitMark, PhotoFrame } from "@/components/site/showcase";
import { downloadIcs, eventSlug, googleCalendarUrl } from "@/lib/calendar";
import {
  avenues,
  board,
  categories,
  collabs,
  contact,
  events,
  eventStatus,
  faqs,
  filterEvents,
  formatEventDate,
  groupBoard,
  groupPublicBoard,
  hasContact,
  media,
  socialLinks,
  stats,
  statItems,
  type Category,
} from "@/data/club";

const avenueIcons: Record<string, LucideIcon> = {
  club: Users,
  community: HeartHandshake,
  vocational: BriefcaseBusiness,
  international: Globe2,
};

export function Hero({ today }: { today: string | null }) {
  const next = today ? nextEvent(today) : null;
  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <ClubGear className="hero-gear" />
      <ClubGear className="hero-gear-small" />
      <div className="site-container hero-grid">
        <div className="reveal">
          <div className="eyebrow">Interact Club · Rotary International District 3011</div>
          <h1 id="hero-heading">
            Discover service
            <br />
            <em>designed for impact.</em>
          </h1>
          <p className="hero-copy">
            We bring together the students of Prudence School, Dwarka, to learn, lead and serve
            through structured projects, workshops and community action.
          </p>
          <div className="hero-actions">
            <Button variant="gold" asChild className="hero-button">
              <a href="#events">
                Explore Events <ArrowRight />
              </a>
            </Button>
            <Button variant="heroOutline" asChild className="hero-button">
              <a href="#participate">
                Participate in Events <Users />
              </a>
            </Button>
          </div>
          <div className="hero-badges" aria-hidden="true">
            <span>Service Above Self</span>
            <span>Led by Students</span>
            <span>Rotary 3011</span>
          </div>
        </div>
        <aside className="hero-panel reveal" aria-label="Club at a glance">
          <PhotoFrame />
          <div className="hero-panel-head">
            <div className="hero-logo-orbit">
              <OrbitMark compact />
            </div>
            <div>
              <strong>Prudence Connect Club</strong>
              <span>Interact Club of Prudence School</span>
            </div>
          </div>
          <ul className="hero-facts">
            <li>Sponsored by the Rotary Club of Delhi Vasant Valley</li>
            <li>Rotary International District 3011</li>
            <li>Prudence School, Dwarka Sector 22, New Delhi</li>
          </ul>
          {next ? (
            <div className="next-event">
              <span className={`next-label ${next.date === today ? "is-today" : ""}`}>
                {next.date === today ? "Today" : "Next event"}
              </span>
              <h2>{next.title}</h2>
              <p>
                {next.category} ·{" "}
                {formatEventDate(next.date, { day: "numeric", month: "long", year: "numeric" })}
              </p>
              <Button variant="gold" asChild>
                <Link to="/" search={{ event: next.title }} hash="participate">
                  Register to participate <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="next-event next-event--empty">
              <span className="next-label">Nothing scheduled</span>
              <h2>More is on the way.</h2>
              <p>
                No confirmed date has been published yet. Browse the record of what the club has
                already run.
              </p>
              <Button variant="gold" asChild>
                <a href="#events">
                  See all events <ArrowRight />
                </a>
              </Button>
            </div>
          )}
          <div className="hero-shortcuts">
            <a href="#reports">
              Monthly reports <ArrowRight size={14} />
            </a>
            <a href="#awards">
              Awards &amp; certificates <ArrowRight size={14} />
            </a>
          </div>
        </aside>
      </div>
      <a className="hero-bottom" href="#impact">
        A little action. A lasting impact. <ArrowDown size={14} />
      </a>
    </section>
  );
}

function Counter({ value }: { value: number }) {
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 1200, 1);
          setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span className="stat-number" ref={ref}>
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

export function Stats() {
  return (
    <section id="impact" className="stats-band" aria-label="Our impact">
      <div className="site-container">
        <div className="stats-card">
          {statItems.map((item) => (
            <div className="stat" key={item.key}>
              <Counter value={stats[item.key]} />
              <div className="stat-label">{item.label}</div>
              <div className="stat-detail">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About({ showHeading = true }: { showHeading?: boolean }) {
  const [active, setActive] = useState<string>(avenues[0].key);
  const current = avenues.find((a) => a.key === active) ?? avenues[0];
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
    const index = avenues.findIndex((a) => a.key === active);
    const nextAvenue = avenues[(index + step + avenues.length) % avenues.length] ?? avenues[0];
    setActive(nextAvenue.key);
    document.getElementById(`avenue-tab-${nextAvenue.key}`)?.focus();
  };
  return (
    <section className="section">
      <div className="site-container about-layout">
        <div className="about-copy reveal">
          {showHeading && (
            <>
              <div className="eyebrow">About the club</div>
              <h2>A community of young people committed to service.</h2>
            </>
          )}
          <p>
            Prudence Connect Club is the Interact Club of Prudence School, Dwarka. Interact is
            Rotary International’s service organisation for young people, and our club links the
            energy of students with Rotary’s tradition of service.
          </p>
          <p>
            Our work is organised around four Avenues of Service. Select an avenue to see how each
            shapes the club.
          </p>
          <div className="rotary-note">
            <Cog size={30} />
            <span>
              Sponsored by <strong>Rotary Club of Delhi Vasant Valley</strong>
              <br />
              Rotary International District 3011
            </span>
          </div>
        </div>
        <div className="avenues reveal">
          <div
            className="avenue-tabs"
            role="tablist"
            aria-label="Avenues of Service"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
          >
            {avenues.map((a) => {
              const Icon = avenueIcons[a.key] ?? Cog;
              return (
                <button
                  key={a.key}
                  type="button"
                  role="tab"
                  id={`avenue-tab-${a.key}`}
                  className="avenue-tab"
                  aria-selected={active === a.key}
                  aria-controls="avenue-panel"
                  tabIndex={active === a.key ? 0 : -1}
                  onClick={() => setActive(a.key)}
                >
                  <Icon aria-hidden="true" />
                  {a.title}
                </button>
              );
            })}
          </div>
          <div
            className="avenue-panel"
            role="tabpanel"
            id="avenue-panel"
            aria-labelledby={`avenue-tab-${current.key}`}
            key={current.key}
          >
            <CurrentIcon aria-hidden="true" />
            <h3>{current.title}</h3>
            <strong>{current.summary}</strong>
            <p>{current.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

type StatusFilter = "all" | "upcoming" | "completed";
const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export function Events({
  today = "",
  showHeading = true,
}: {
  today?: string;
  showHeading?: boolean;
}) {
  const [category, setCategory] = useState<Category>("All events");
  const [status, setStatus] = useState<StatusFilter>("all");
  const visible = filterEvents(category, today).filter(
    (e) =>
      status === "all" ||
      (status === "upcoming" ? e.status === "pending" : e.status === "completed"),
  );
  const countFor = (c: Category) =>
    events.filter((e) => c === "All events" || e.category === c).length;
  return (
    <section className="section events-section">
      <div className="site-container">
        {showHeading && (
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Programme</div>
              <h2>Events and initiatives.</h2>
            </div>
            <p className="section-intro">
              A record of the club’s projects, webinars, workshops and competitions. Upcoming events
              are open for participation.
            </p>
          </div>
        )}
        <div className="filter-row">
          <div className="chip-group" role="group" aria-label="Filter events by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
                <small>{countFor(c)}</small>
              </button>
            ))}
          </div>
          <div className="chip-group" role="group" aria-label="Filter events by status">
            {statusFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                className="chip"
                aria-pressed={status === f.id}
                onClick={() => setStatus(f.id)}
              >
                {f.label}
              </button>
            ))}
            <AddAllUpcoming today={today} />
          </div>
        </div>
        <div className="event-list" aria-live="polite">
          {visible.length === 0 && (
            <p className="empty-state">
              No events match these filters. Try a different category or status.
            </p>
          )}
          {visible.map((event) => {
            const upcoming = event.status === "pending";
            return (
              <article className={`event-card ${upcoming ? "is-upcoming" : ""}`} key={event.title}>
                <time
                  className="event-date"
                  dateTime={event.date}
                  title={formatEventDate(event.date, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                >
                  <span className="event-day">
                    {formatEventDate(event.date, { day: "numeric" })}
                  </span>
                  <span className="event-month">
                    {formatEventDate(event.date, { month: "short" })}
                  </span>
                </time>
                <div className="event-body">
                  <span className="event-category">{event.category}</span>
                  <h3>{event.title}</h3>
                </div>
                <div className="event-action">
                  {upcoming ? (
                    <>
                      <Button variant="gold" size="sm" asChild>
                        <Link to="/" search={{ event: event.title }} hash="participate">
                          Participate <ArrowRight />
                        </Link>
                      </Button>
                      <div
                        className="calendar-links"
                        aria-label={`Add ${event.title} to your calendar`}
                      >
                        <CalendarPlus aria-hidden="true" />
                        <a
                          href={googleCalendarUrl(event)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Google
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadIcs(`${eventSlug(event.title)}.ics`, [event])}
                        >
                          Apple / Outlook
                        </button>
                      </div>
                    </>
                  ) : (
                    <span className="event-status">
                      <Check /> Completed
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <AskDirectors />
      </div>
    </section>
  );
}

export function Collaborate({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <section className="section">
      <div className="site-container">
        {showHeading && (
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Partnerships</div>
              <h2>Open to collaboration.</h2>
            </div>
            <p className="section-intro">
              The club welcomes partnerships that create genuine value for students and the
              community.
            </p>
          </div>
        )}
        <div className="collab-grid">
          {collabs.map((c) => (
            <article className="collab-card reveal" key={c.name}>
              <div className="collab-mark" aria-hidden="true">
                {c.initials}
              </div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <span className="collab-tag">Collaboration welcome</span>
            </article>
          ))}
        </div>
        <p className="collab-note">
          To propose a collaboration, please speak with a member of the board at Prudence School.
        </p>
      </div>
    </section>
  );
}

function MediaTile({ item }: { item: (typeof media)[number] }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="media-tile">
      {playing ? (
        <iframe
          src={item.url}
          title={item.title}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <>
          {item.thumbnail && (
            <img className="media-thumbnail" src={item.thumbnail} alt="" loading="lazy" />
          )}
          <ClubGear className="media-gear" />
          <img className="media-logo" src={logo} alt="" loading="lazy" />
          <Button
            variant="heroOutline"
            size="icon"
            className="play-button"
            aria-label={`Play ${item.title}`}
            onClick={() => setPlaying(true)}
          >
            <Play />
          </Button>
          <div className="media-caption">
            <h3>{item.title}</h3>
            <small>{item.kind}</small>
          </div>
        </>
      )}
    </div>
  );
}

export const hasMedia = media.some((item) => item.url);

export function Media({
  showHeading = true,
  emptyNote,
}: {
  showHeading?: boolean;
  emptyNote?: ReactNode;
}) {
  // Items published from the admin portal are added to the ones listed in club.ts.
  const [remote, setRemote] = useState<typeof media>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    listPublishedMedia()
      .then((list) => {
        if (!active) return;
        setRemote(
          list.map((m) => ({
            title: m.title,
            kind: m.kind === "reel" ? ("Reels" as const) : ("YouTube" as const),
            url: m.url,
            thumbnail: m.thumbnail_url ?? "",
          })),
        );
      })
      .catch(() => undefined)
      .finally(() => active && setLoaded(true));
    return () => {
      active = false;
    };
  }, []);
  const items = [...media.filter((m) => m.url), ...remote];
  const kinds = (["Reels", "YouTube"] as const).filter((k) => items.some((m) => m.kind === k));
  const [picked, setTab] = useState<"Reels" | "YouTube" | null>(null);
  const tab = picked && kinds.includes(picked) ? picked : (kinds[0] ?? "Reels");
  if (!kinds.length) return loaded && emptyNote ? <>{emptyNote}</> : null;
  return (
    <section className="section media-section">
      <div className="site-container">
        {showHeading && (
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Gallery</div>
              <h2>The club in motion.</h2>
            </div>
            <p className="section-intro">
              Highlights from our projects and events. Media loads only when you press play.
            </p>
          </div>
        )}
        {kinds.length > 1 && (
          <div className="media-tabs" role="tablist" aria-label="Media type">
            {kinds.map((k) => (
              <Button
                role="tab"
                id={`tab-${k}`}
                aria-controls={`panel-${k}`}
                aria-selected={tab === k}
                key={k}
                variant="ghost"
                onClick={() => setTab(k)}
              >
                {k === "Reels" ? <Instagram /> : <Youtube />}
                {k}
              </Button>
            ))}
          </div>
        )}
        <div
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          className={tab === "Reels" ? "reel-grid" : "youtube-grid"}
        >
          {items
            .filter((m) => m.kind === tab)
            .map((m) => (
              <MediaTile key={m.url} item={m} />
            ))}
        </div>
      </div>
    </section>
  );
}

export const hasBoard = board.some((person) => person.name);

function BoardTiers({ people }: { people: { name: string; role: string; photo?: string }[] }) {
  return (
    <div className="board-tiers">
      {groupBoard(people).map((tier) => (
        <section className="board-tier" key={tier.key} aria-labelledby={`board-tier-${tier.key}`}>
          <h3 id={`board-tier-${tier.key}`}>{tier.label}</h3>
          <div className="board-grid">
            {tier.people.map((person) => (
              <article className="board-person" key={`${person.role}-${person.name}`}>
                <div className="board-photo">
                  {person.photo ? (
                    <img src={person.photo} alt={person.name} loading="lazy" />
                  ) : (
                    <UserRound aria-hidden="true" />
                  )}
                </div>
                <h4>{person.name}</h4>
                <p>{person.role}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Board() {
  const people = board
    .filter((person) => person.name)
    .map((person) => ({ name: person.name, role: person.role, photo: person.photo }));
  if (!people.length) return null;
  return (
    <section className="section">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Leadership</div>
            <h2>Meet the Board.</h2>
          </div>
          <p className="section-intro">
            The student team responsible for the club’s direction and programmes.
          </p>
        </div>
        <BoardTiers people={people} />
      </div>
    </section>
  );
}

/** Live board from `public_board` (name + rank only). No grade, email or photo is exposed. */
export function PublicBoardView({
  people,
}: {
  people: { full_name: string; rank_title: string }[];
}) {
  if (!people.length) return null;
  return (
    <section className="section">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Leadership</div>
            <h2>Meet the Board.</h2>
          </div>
          <p className="section-intro">
            Published by an administrator. Only names and ranks are shown.
          </p>
        </div>
        <div className="board-tiers">
          {groupPublicBoard(people).map((tier) => (
            <section
              className="board-tier"
              key={tier.key}
              aria-labelledby={`board-tier-${tier.key}`}
            >
              <h3 id={`board-tier-${tier.key}`}>{tier.label}</h3>
              <div className="board-grid">
                {tier.people.map((person) => (
                  <article
                    className="board-person"
                    key={`${person.rank_title}-${person.full_name}`}
                  >
                    <div className="board-photo">
                      <UserRound aria-hidden="true" />
                    </div>
                    <h4>{person.full_name}</h4>
                    <p>{person.rank_title}</p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
