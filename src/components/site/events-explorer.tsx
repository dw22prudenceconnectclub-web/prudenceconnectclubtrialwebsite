import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  Check,
  Clock,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddAllUpcoming, AskDirectors } from "@/components/site/event-actions";
import { downloadIcs, eventSlug, googleCalendarUrl } from "@/lib/calendar";
import {
  categories,
  eventDisplayLabels,
  eventDisplayOrder,
  eventDisplayStatus,
  formatEventDate,
  searchEvents,
  type Category,
  type ClubEvent,
  type EventDisplayStatus,
} from "@/data/club";

type StatusFilter = "all" | EventDisplayStatus;

const statusOrder: StatusFilter[] = ["all", ...eventDisplayOrder];

function statusIcon(status: EventDisplayStatus) {
  if (status === "completed") return <Check aria-hidden="true" />;
  if (status === "postponed") return <RotateCcw aria-hidden="true" />;
  if (status === "pending") return <Clock aria-hidden="true" />;
  return <CalendarClock aria-hidden="true" />;
}

const emptyCopy: Record<StatusFilter, string> = {
  all: "No events match your search. Try a shorter word or a different category.",
  upcoming: "No confirmed upcoming events yet. The board adds a date here once it is approved.",
  pending: "No events are waiting on a date right now.",
  postponed: "No events are currently postponed.",
  completed: "No completed events match these filters.",
};

function EventCard({ event, status }: { event: ClubEvent; status: EventDisplayStatus }) {
  const longDate = formatEventDate(event.date, {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <article className={`ev-card ev-${status}`}>
      <time className="ev-date" dateTime={event.date} title={longDate}>
        <span className="ev-day">{formatEventDate(event.date, { day: "numeric" })}</span>
        <span className="ev-month">{formatEventDate(event.date, { month: "short" })}</span>
        <span className="ev-year">{formatEventDate(event.date, { year: "numeric" })}</span>
      </time>
      <div className="ev-main">
        <div className="ev-meta">
          <span className="pill status" data-status={status}>
            {statusIcon(status)}
            {eventDisplayLabels[status]}
          </span>
          <span className="ev-cat">{event.category}</span>
        </div>
        <h3>{event.title}</h3>
        <p className="ev-when">{longDate}</p>
      </div>
      <div className="ev-actions">
        {status === "upcoming" && (
          <>
            <Button variant="gold" size="sm" asChild>
              <Link to="/join" search={{ event: event.title }}>
                Participate <ArrowRight />
              </Link>
            </Button>
            <div className="calendar-links" aria-label={`Add ${event.title} to your calendar`}>
              <CalendarPlus aria-hidden="true" />
              <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">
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
        )}
        {status === "pending" && (
          <span className="ev-note">Date still being confirmed by the board.</span>
        )}
        {status === "postponed" && (
          <span className="ev-note">A new date will be published once it is confirmed.</span>
        )}
        {status === "completed" && (
          <span className="event-status">
            <Check /> Completed
          </span>
        )}
      </div>
    </article>
  );
}

/**
 * Public event browser: search, category chips and the four status groups. All filtering happens
 * in memory over the same record the rest of the site uses, so nothing is fetched or guessed.
 */
export function EventsExplorer({
  today = "",
  showHeading = true,
}: {
  today?: string;
  showHeading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All events");
  const [status, setStatus] = useState<StatusFilter>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && document.activeElement === searchRef.current) {
        setQuery("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const inCategory = useMemo(() => searchEvents(query, category, today), [query, category, today]);
  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      all: inCategory.length,
      upcoming: 0,
      pending: 0,
      postponed: 0,
      completed: 0,
    };
    for (const event of inCategory) base[eventDisplayStatus(event, today)] += 1;
    return base;
  }, [inCategory, today]);

  const visible = useMemo(() => {
    const list =
      status === "all"
        ? inCategory
        : inCategory.filter((event) => eventDisplayStatus(event, today) === status);
    const soonestFirst = status === "upcoming" || status === "pending";
    return [...list].sort((a, b) =>
      soonestFirst ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
    );
  }, [inCategory, status, today]);

  const categoryCount = (c: Category) =>
    c === "All events" ? inCategory.length : searchEvents(query, c, today).length;
  const filtered = query.trim() !== "" || category !== "All events" || status !== "all";
  const reset = () => {
    setQuery("");
    setCategory("All events");
    setStatus("all");
  };

  return (
    <section id="events" className="section events-section">
      <div className="site-container">
        {!showHeading && <h2 className="sr-only">Event record</h2>}
        {showHeading && (
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Programme</div>
              <h2>Events and initiatives.</h2>
            </div>
            <p className="section-intro">
              Every project, webinar, workshop and competition the club has run or is planning.
              Search the record, or filter by what is coming up.
            </p>
          </div>
        )}

        <div className="ev-toolbar">
          <label className="search" htmlFor="event-search">
            <Search aria-hidden="true" />
            <input
              id="event-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search events by name, type or date"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >
                <X aria-hidden="true" />
              </button>
            ) : (
              <kbd aria-hidden="true">/</kbd>
            )}
          </label>
          <AddAllUpcoming today={today} />
        </div>

        <div className="seg ev-status" role="tablist" aria-label="Filter events by status">
          {statusOrder.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={status === id}
              onClick={() => setStatus(id)}
            >
              {id === "all" ? "All events" : eventDisplayLabels[id]}
              <b>{counts[id]}</b>
            </button>
          ))}
        </div>

        <div className="ev-categories" role="group" aria-label="Filter events by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
              {c !== "All events" && <small>{categoryCount(c)}</small>}
            </button>
          ))}
        </div>

        <div className="ev-result-line" aria-live="polite">
          <span>
            {visible.length} {visible.length === 1 ? "event" : "events"}
            {query.trim() && (
              <>
                {" "}
                for <strong>“{query.trim()}”</strong>
              </>
            )}
          </span>
          {filtered && (
            <button type="button" className="ev-reset" onClick={reset}>
              <X aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>

        <div className="ev-grid">
          {visible.length === 0 ? (
            <div className="ev-empty">
              <p>{emptyCopy[status]}</p>
              {filtered && (
                <Button variant="outline" size="sm" onClick={reset}>
                  Show all events
                </Button>
              )}
            </div>
          ) : (
            visible.map((event) => (
              <EventCard
                key={event.title}
                event={event}
                status={eventDisplayStatus(event, today)}
              />
            ))
          )}
        </div>

        <div className="ev-help">
          <AskDirectors />
        </div>
      </div>
    </section>
  );
}
