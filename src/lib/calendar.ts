import type { ClubEvent } from "@/data/club";

const compact = (date: string) => date.replaceAll("-", "");
const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const note =
  "Prudence Connect Club (Interact Club of Prudence School). Please confirm the time and venue with the club.";

/** The day after a YYYY-MM-DD date. All-day calendar events end on the following day. */
export function nextDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function escapeText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

// RFC 5545 asks for lines of at most 75 octets; continuation lines start with one space.
function fold(line: string) {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 70) {
    parts.push(rest.slice(0, 70));
    rest = ` ${rest.slice(70)}`;
  }
  parts.push(rest);
  return parts.join("\r\n");
}

/** An iCalendar (.ics) file of all-day events, importable by Google, Apple and Outlook calendars. */
export function buildIcs(list: ClubEvent[], stamp = new Date()) {
  const dtstamp = stamp
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Prudence Connect Club//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Prudence Connect Club events",
    ...list.flatMap((event) => [
      "BEGIN:VEVENT",
      `UID:${slug(event.title)}-${compact(event.date)}@prudenceconnectclub`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compact(event.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(event.date))}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText(`${event.category}. ${note}`)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

export function googleCalendarUrl(event: ClubEvent) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${compact(event.date)}/${compact(nextDay(event.date))}`,
    details: `${event.category}. ${note}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Browser only: downloads the events as an .ics file. */
export function downloadIcs(filename: string, list: ClubEvent[]) {
  const blob = new Blob([buildIcs(list)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { slug as eventSlug };
