import { Bell, CalendarDays } from "lucide-react";
import { completedEvents, nextEvent } from "@/data/portal";
import { useToday } from "@/hooks/use-site-effects";
import { formatDay } from "@/lib/portal-types";
import { Empty, Panel } from "./ui";

export function MemberEvents() {
  const today = useToday();
  const upcoming = today ? nextEvent(today) : null;
  const completed = completedEvents(today ?? "");
  return (
    <>
      <section aria-label="Next event" className="border-l-4 border-gold bg-accent px-5 py-4">
        <h2 className="flex items-center gap-2 font-display text-lg">
          <Bell size={18} /> Next event
        </h2>
        {!today ? (
          <Empty>Checking the programme…</Empty>
        ) : upcoming ? (
          <div className="mt-2">
            <p className="font-medium">{upcoming.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDay(upcoming.date)} · {upcoming.category}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No upcoming event is listed yet.</p>
        )}
      </section>
      <Panel title="Completed events">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {completed.map((event) => (
            <li
              key={`${event.title}-${event.date}`}
              className="rounded-md border border-border p-4"
            >
              <p className="text-xs text-muted-foreground">{event.category}</p>
              <h3 className="mt-1 font-medium">{event.title}</h3>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarDays size={14} /> {formatDay(event.date)}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
