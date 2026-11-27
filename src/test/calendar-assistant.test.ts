import { describe, expect, it } from "vitest";
import { events, upcomingEvents } from "@/data/club";
import { buildIcs, googleCalendarUrl, nextDay } from "@/lib/calendar";
import { askSchema, buildMessages, createRateLimiter } from "@/lib/event-assistant";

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
    const ics = buildIcs([{ title: "A, B; C", date: "2026-12-01", category: "Quiz", status: "pending" }]);
    expect(ics).toContain("SUMMARY:A\\, B\\; C");
    expect(ics.split("\r\n").every((line) => line.length <= 75)).toBe(true);
  });

  it("links to Google Calendar with the event date", () => {
    const url = googleCalendarUrl({ title: "Quiz O Mania", date: "2026-11-27", category: "Quiz", status: "pending" });
    expect(url).toContain("calendar.google.com");
    expect(url).toContain("dates=20261127%2F20261128");
  });
});

describe("events assistant", () => {
  it("grounds the prompt in the event list and keeps the question separate", () => {
    const messages = buildMessages(events, "2026-11-28", "What is next?");
    expect(messages[0]?.content).toContain("Quiz O Mania | Quiz | 2026-11-27 | Upcoming");
    expect(messages[0]?.content).toContain("Today's date is 2026-11-28");
    expect(messages[1]).toEqual({ role: "user", content: "What is next?" });
  });

  it("validates question length", () => {
    expect(askSchema.safeParse({ question: "  hi " }).success).toBe(false);
    expect(askSchema.safeParse({ question: "x".repeat(301) }).success).toBe(false);
    expect(askSchema.safeParse({ question: "When is the quiz?" }).success).toBe(true);
  });

  it("limits requests per window", () => {
    const allow = createRateLimiter(2, 1000);
    expect(allow("a", 0)).toBe(true);
    expect(allow("a", 10)).toBe(true);
    expect(allow("a", 20)).toBe(false);
    expect(allow("b", 20)).toBe(true);
    expect(allow("a", 1500)).toBe(true);
  });
});
