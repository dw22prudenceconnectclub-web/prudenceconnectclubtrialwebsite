import { describe, expect, it } from "vitest";
import { upcomingEvents } from "@/data/club";
import { buildIcs, googleCalendarUrl, nextDay } from "@/lib/calendar";

describe("calendar export", () => {
  it("rolls to the next day across month and year ends", () => {
    expect(nextDay("2026-11-30")).toBe("2026-12-01");
    expect(nextDay("2026-12-31")).toBe("2027-01-01");
  });

  it("builds a valid all-day iCalendar file for upcoming events", () => {
    const ics = buildIcs(upcomingEvents(), new Date("2026-11-27T10:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261127");
    expect(ics).toContain("DTEND;VALUE=DATE:20261128");
    expect(ics).toContain("SUMMARY:Quiz O Mania");
    expect(ics).toContain("DTSTAMP:20261127T100000Z");
  });

  it("escapes special characters and folds long lines", () => {
    const ics = buildIcs([
      { title: "A, B; C", date: "2026-12-01", category: "Quiz", status: "pending" },
    ]);
    expect(ics).toContain("SUMMARY:A\\, B\\; C");
    expect(ics.split("\r\n").every((line) => line.length <= 75)).toBe(true);
  });

  it("links to Google Calendar with the event date", () => {
    const url = googleCalendarUrl({
      title: "Quiz O Mania",
      date: "2026-11-27",
      category: "Quiz",
      status: "pending",
    });
    expect(url).toContain("calendar.google.com");
    expect(url).toContain("dates=20261127%2F20261128");
  });
});
