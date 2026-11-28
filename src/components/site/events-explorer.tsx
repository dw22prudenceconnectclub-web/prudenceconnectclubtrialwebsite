import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddAllUpcoming, AskDirectors } from "@/components/site/event-actions";
import { downloadIcs, eventSlug, googleCalendarUrl } from "@/lib/calendar";
import {
  calendarDays,
  eventDisplayLabels,
  eventDisplayOrder,
  eventDisplayStatus,
  eventDetailRows,
  eventSafeCover,
  eventSafeLinks,
  events,
  formatEventDate,
  monthHeading,
  monthKeyOf,
  searchEvents,
  shiftMonth,
  type CalendarDay,
  type ClubEvent,
  type EventDisplayStatus,
} from "@/data/club";

type StatusFilter = "all" | EventDisplayStatus;

const statusOrder: StatusFilter[] = ["all", ...eventDisplayOrder];
const weekdays = [
  { short: "Mon", long: "Monday" },
  { short: "Tue", long: "Tuesday" },
  { short: "Wed", long: "Wednesday" },
  { short: "Thu", long: "Thursday" },
  { short: "Fri", long: "Friday" },
  { short: "Sat", long: "Saturday" },
  { short: "Sun", long: "Sunday" },
] as const;

function statusIcon(status: EventDisplayStatus) {
  if (status === "completed") return <Check aria-hidden="true" />;
  if (status === "postponed") return <RotateCcw aria-hidden="true" />;
  if (status === "pending") return <Clock aria-hidden="true" />;
  return <CalendarClock aria-hidden="true" />;
}

const emptyCopy: Record<StatusFilter, string> = {
  all: "No events match your search. Try a shorter word or a different status.",
  upcoming: "No confirmed upcoming events yet. The board adds a date here once it is approved.",
  pending: "No events are waiting on a date right now.",
  postponed: "No events are currently postponed.",
  completed: "No completed events match these filters.",
};

function EventCard({
  event,
  status,
  onOpen,
}: {
  event: ClubEvent;
  status: EventDisplayStatus;
  onOpen: (event: ClubEvent) => void;
}) {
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
        </div>
        <h3>{event.title}</h3>
        <p className="ev-when">{longDate}</p>
      </div>
      <div className="ev-actions">
        <button
          type="button"
          className="ev-detail-btn"
          onClick={() => onOpen(event)}
          aria-label={`View details for ${event.title}`}
        >
          Details <ArrowRight aria-hidden="true" />
        </button>
        {status === "upcoming" && (
          <>
            <Button variant="gold" size="sm" asChild>
              <Link to="/" search={{ event: event.title }} hash="participate">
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

/** A compact event marker inside a calendar day. The visible title stays in its accessible name. */
function CalendarEventChip({
  event,
  status,
  onSelect,
  onOpen,
}: {
  event: ClubEvent;
  status: EventDisplayStatus;
  onSelect: () => void;
  onOpen: (event: ClubEvent) => void;
}) {
  const date = formatEventDate(event.date, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <button
      type="button"
      className="cal-event"
      data-status={status}
      title={`${event.title} — ${date}. View details`}
      onClick={() => {
        onSelect();
        onOpen(event);
      }}
      aria-label={`${event.title}, ${eventDisplayLabels[status]}, ${date}. View details`}
    >
      <span className="cal-event-dot" aria-hidden="true" />
      <span className="cal-event-name">{event.title}</span>
    </button>
  );
}

/** Accessible preview opened from a calendar marker. It renders only published fields. */
function EventDialogContent({
  event,
  status,
  onClose,
}: {
  event: ClubEvent;
  status: EventDisplayStatus;
  onClose: () => void;
}) {
  const rows = eventDetailRows(event);
  const cover = eventSafeCover(event);
  const links = eventSafeLinks(event);
  const longDate = formatEventDate(event.date, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="ev-dialog-inner">
      <div className="ev-dialog-head">
        <div>
          <span className="pill status" data-status={status}>
            {statusIcon(status)}
            {eventDisplayLabels[status]}
          </span>
          <h2 id="event-dialog-title">{event.title}</h2>
          <time dateTime={event.date}>{longDate}</time>
        </div>
        <button
          type="button"
          className="ev-dialog-close"
          onClick={onClose}
          aria-label="Close event details"
        >
          <X aria-hidden="true" />
        </button>
      </div>

      {cover && <img className="ev-dialog-cover" src={cover} alt="" loading="lazy" />}

      {event.summary?.trim() && <p className="ev-dialog-summary">{event.summary.trim()}</p>}

      <dl className="ev-dialog-facts">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>

      {links.length > 0 ? (
        <div className="ev-dialog-links">
          <span className="tile-label">Published links</span>
          {links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
              <ExternalLink aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : (
        <p className="ev-dialog-note">No links have been published for this event.</p>
      )}

      {status === "upcoming" && (
        <div className="ev-dialog-calendar">
          <span className="tile-label">Add to calendar</span>
          <div className="calendar-links">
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
        </div>
      )}

      <p className="ev-dialog-foot">Only details published by the club appear here.</p>
    </div>
  );
}

/**
 * Public event browser: a real month calendar with a selected-day agenda, search, status groups
 * and an accessible detail popup. Everything is derived from the same published event record;
 * postponed events stay out of dated cells because their next date is not known.
 */
export function EventsExplorer({
  today = "",
  showHeading = true,
}: {
  today?: string;
  showHeading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [month, setMonth] = useState(() =>
    monthKeyOf(searchEvents("", "All events", "")[0]?.date ?? "2026-01-01"),
  );
  const [pickedDate, setPickedDate] = useState("");
  const [detailEvent, setDetailEvent] = useState<ClubEvent | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const openDetail = (event: ClubEvent) => {
    if (eventDisplayStatus(event, today) !== "postponed" && event.date) setPickedDate(event.date);
    setDetailEvent(event);
    dialogRef.current?.showModal();
  };
  const closeDetail = () => dialogRef.current?.close();

  const found = useMemo(() => searchEvents(query, "All events", today), [query, today]);
  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      all: found.length,
      upcoming: 0,
      pending: 0,
      postponed: 0,
      completed: 0,
    };
    for (const event of found) base[eventDisplayStatus(event, today)] += 1;
    return base;
  }, [found, today]);

  const visible = useMemo(() => {
    const list =
      status === "all"
        ? found
        : found.filter((event) => eventDisplayStatus(event, today) === status);
    const soonestFirst = status === "upcoming" || status === "pending";
    return [...list].sort((a, b) =>
      soonestFirst ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
    );
  }, [found, status, today]);

  /** Only dated events belong in cells. A postponed event keeps its status but loses its cell. */
  const dated = useMemo(
    () => visible.filter((event) => event.date && eventDisplayStatus(event, today) !== "postponed"),
    [visible, today],
  );
  const undated = useMemo(
    () =>
      visible.filter((event) => !event.date || eventDisplayStatus(event, today) === "postponed"),
    [visible, today],
  );
  const byDate = useMemo(() => {
    const grouped = new Map<string, ClubEvent[]>();
    for (const event of dated) {
      grouped.set(event.date, [...(grouped.get(event.date) ?? []), event]);
    }
    for (const list of grouped.values()) list.sort((a, b) => a.title.localeCompare(b.title));
    return grouped;
  }, [dated]);

  const days = useMemo(() => calendarDays(month), [month]);
  const weeks = useMemo(() => {
    const rows: CalendarDay[][] = [];
    for (let index = 0; index < days.length; index += 7) rows.push(days.slice(index, index + 7));
    return rows;
  }, [days]);

  const monthOptions = useMemo(() => {
    const keys = [...new Set(events.map((event) => monthKeyOf(event.date)))].sort().reverse();
    return keys.includes(month) ? keys : [month, ...keys];
  }, [month]);
  const todayMonth = today ? monthKeyOf(today) : "";
  const monthEvents = dated.filter((event) => monthKeyOf(event.date) === month);
  const firstDateInMonth = monthEvents.map((event) => event.date).sort()[0] ?? "";
  const selectedDate =
    pickedDate && byDate.has(pickedDate)
      ? pickedDate
      : firstDateInMonth || (todayMonth === month ? today : "");
  const dayEvents = selectedDate ? (byDate.get(selectedDate) ?? []) : [];
  const selectedLabel = selectedDate
    ? formatEventDate(selectedDate, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const filtered = query.trim() !== "" || status !== "all";
  const reset = () => {
    setQuery("");
    setStatus("all");
    setPickedDate("");
    setMonth(monthKeyOf(searchEvents("", "All events", "")[0]?.date ?? "2026-01-01"));
  };

  return (
    <section className="section events-section">
      <div className="site-container">
        {!showHeading && <h2 className="sr-only">Event record</h2>}
        {showHeading && (
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Programme</div>
              <h2>Events and initiatives.</h2>
            </div>
            <p className="section-intro">
              Every published club project and initiative in one place. Search the record, or filter
              by what is coming up.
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
              placeholder="Search events by name or date"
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

        <div className="ev-result-line" aria-live="polite">
          <span>
            {visible.length} {visible.length === 1 ? "event" : "events"} in the record ·{" "}
            {monthEvents.length} in {monthHeading(month)}
          </span>
          {filtered && (
            <button type="button" className="ev-reset" onClick={reset}>
              <X aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>

        <div className="cal-layout">
          <div className="cal-panel tile">
            <div className="cal-top">
              <div>
                <span className="tile-label">Calendar</span>
                <h3 className="cal-month-title">{monthHeading(month)}</h3>
                <p className="cal-sub">
                  {monthEvents.length === 0
                    ? "No published events in this month."
                    : `${monthEvents.length} ${monthEvents.length === 1 ? "event" : "events"} on the calendar.`}
                </p>
              </div>
              <div className="cal-controls">
                <label className="cal-jump">
                  <CalendarDays aria-hidden="true" />
                  <span className="sr-only">Jump to month</span>
                  <select value={month} onChange={(event) => setMonth(event.target.value)}>
                    {monthOptions.map((key) => (
                      <option key={key} value={key}>
                        {monthHeading(key)}
                      </option>
                    ))}
                  </select>
                </label>
                {todayMonth && (
                  <button
                    type="button"
                    className="cal-today"
                    onClick={() => setMonth(todayMonth)}
                    disabled={month === todayMonth}
                  >
                    Today
                  </button>
                )}
                <div className="cal-arrows">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => setMonth((current) => shiftMonth(current, -1))}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => setMonth((current) => shiftMonth(current, 1))}
                  >
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="cal-scroll">
              <div
                className="cal-grid"
                role="grid"
                aria-label={`${monthHeading(month)} event calendar`}
              >
                <div className="cal-weekdays" role="row">
                  {weekdays.map((day) => (
                    <div key={day.long} role="columnheader" aria-label={day.long}>
                      {day.short}
                    </div>
                  ))}
                </div>
                {weeks.map((week) => (
                  <div className="cal-week" role="row" key={week[0]?.date ?? week.length}>
                    {week.map((day) => {
                      const list = byDate.get(day.date) ?? [];
                      const isToday = today === day.date;
                      const isSelected = selectedDate === day.date;
                      const longDate = formatEventDate(day.date, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      });
                      return (
                        <div
                          key={day.date}
                          role="gridcell"
                          aria-selected={isSelected}
                          className={[
                            "cal-day",
                            day.inMonth ? "" : "is-outside",
                            isToday ? "is-today" : "",
                            isSelected ? "is-selected" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <button
                            type="button"
                            className="cal-day-btn"
                            onClick={() => setPickedDate(day.date)}
                            aria-label={`${longDate}${isToday ? ", Today" : ""}, ${
                              list.length === 0
                                ? "no events"
                                : `${list.length} ${list.length === 1 ? "event" : "events"}`
                            }`}
                          >
                            <span className="cal-day-num">{day.day}</span>
                          </button>
                          {isToday && <span className="cal-today-tag">Today</span>}
                          <div className="cal-day-events">
                            {list.slice(0, 3).map((event) => (
                              <CalendarEventChip
                                key={event.title}
                                event={event}
                                status={eventDisplayStatus(event, today)}
                                onSelect={() => setPickedDate(day.date)}
                                onOpen={openDetail}
                              />
                            ))}
                            {list.length > 3 && (
                              <button
                                type="button"
                                className="cal-more"
                                onClick={() => setPickedDate(day.date)}
                              >
                                +{list.length - 3} more
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="cal-legend" aria-label="Calendar key">
              {eventDisplayOrder.map((key) => (
                <span key={key}>
                  <i data-status={key} aria-hidden="true" /> {eventDisplayLabels[key]}
                </span>
              ))}
            </div>
          </div>

          <aside className="cal-detail tile" aria-label="Selected day agenda">
            <div className="cal-detail-head">
              <div>
                <span className="tile-label">Selected day</span>
                <h3 className="cal-detail-title">{selectedLabel || "Choose a day"}</h3>
              </div>
              {dayEvents.length > 0 && (
                <span className="pill">
                  {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
                </span>
              )}
            </div>
            {dayEvents.length > 0 ? (
              <div className="ev-grid cal-detail-grid">
                {dayEvents.map((event) => (
                  <EventCard
                    key={event.title}
                    event={event}
                    status={eventDisplayStatus(event, today)}
                    onOpen={openDetail}
                  />
                ))}
              </div>
            ) : (
              <div className="cal-detail-empty">
                <CalendarDays aria-hidden="true" />
                <p>
                  No published events on this day. Pick a day with a marker, jump to another month,
                  or clear the filters.
                </p>
              </div>
            )}
          </aside>
        </div>

        {undated.length > 0 && (
          <section className="cal-undated tile" aria-labelledby="cal-undated-title">
            <div className="cal-undated-head">
              <span className="tile-label">Not on the calendar</span>
              <h3 id="cal-undated-title">Waiting for a confirmed date</h3>
              <p>
                These events are recorded, but the board has not published a final date. They are
                deliberately not placed in a day cell.
              </p>
            </div>
            <div className="ev-grid cal-detail-grid">
              {undated.map((event) => (
                <EventCard
                  key={event.title}
                  event={event}
                  status={eventDisplayStatus(event, today)}
                  onOpen={openDetail}
                />
              ))}
            </div>
          </section>
        )}

        <div className="ev-help">
          <AskDirectors />
        </div>

        <dialog
          ref={dialogRef}
          className="ev-dialog"
          aria-labelledby="event-dialog-title"
          onClose={() => setDetailEvent(null)}
          onClick={(event) => {
            if (event.target === dialogRef.current) closeDetail();
          }}
        >
          {detailEvent && (
            <EventDialogContent
              event={detailEvent}
              status={eventDisplayStatus(detailEvent, today)}
              onClose={closeDetail}
            />
          )}
        </dialog>
      </div>
    </section>
  );
}
