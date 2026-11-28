import { describe, expect, it } from "vitest";
import {
  awards,
  boardTiers,
  eventDisplayStatus,
  eventStatus,
  events,
  filterEvents,
  groupBoard,
  groupPublicBoard,
  monthlyReports,
  searchEvents,
  upcomingEvents,
  type ClubEvent,
} from "@/data/club";
import { completedEvents, nextEvent } from "@/data/portal";

const quiz: ClubEvent = {
  title: "Quiz O Mania",
  date: "2026-11-27",
  category: "Quiz",
  status: "pending",
};

describe("date-derived event status", () => {
  it("keeps a planned event pending on its own date", () => {
    expect(eventStatus(quiz, "2026-11-27")).toBe("pending");
    expect(upcomingEvents("2026-11-27").map((event) => event.title)).toContain("Quiz O Mania");
  });

  it("marks a planned event completed once its date has passed", () => {
    expect(eventStatus(quiz, "2026-11-28")).toBe("completed");
    expect(upcomingEvents("2026-11-28")).toHaveLength(0);
  });

  it("never reopens an event already marked completed", () => {
    expect(eventStatus({ ...quiz, status: "completed" }, "")).toBe("completed");
  });

  it("reports derived status through the event filter", () => {
    expect(filterEvents("Quiz", "2026-11-28").every((event) => event.status === "completed")).toBe(
      true,
    );
    expect(filterEvents("Quiz", "2026-11-27").some((event) => event.status === "pending")).toBe(
      true,
    );
  });

  it("uses the supplied date for completed and next-event lists", () => {
    expect(completedEvents("2026-11-27")).toHaveLength(events.length - 1);
    expect(completedEvents("2026-11-28")).toHaveLength(events.length);
    expect(nextEvent("2026-11-27")?.title).toBe("Quiz O Mania");
    expect(nextEvent("2026-11-28")).toBeNull();
  });
});

describe("public event browser", () => {
  it("shows planned, tentative, postponed and completed events distinctly", () => {
    expect(eventDisplayStatus(quiz, "2026-11-27")).toBe("upcoming");
    expect(eventDisplayStatus({ ...quiz, tentative: true }, "2026-11-27")).toBe("pending");
    expect(eventDisplayStatus({ ...quiz, postponed: true }, "2026-11-27")).toBe("postponed");
    expect(eventDisplayStatus(quiz, "2026-11-28")).toBe("completed");
  });

  it("searches by title, category and date without changing the record", () => {
    expect(searchEvents("quiz", "All events", "2026-11-27").map((e) => e.title)).toContain(
      "Quiz O Mania",
    );
    expect(searchEvents("webinar", "Webinar", "2026-11-28").length).toBeGreaterThan(0);
    expect(searchEvents("27 November 2026", "All events", "2026-11-27")).toHaveLength(1);
    expect(events).toHaveLength(13);
  });

  it("builds monthly reports only from completed events", () => {
    const reports = monthlyReports("2026-11-28");
    expect(reports[0]?.key).toBe("2026-11");
    expect(reports.reduce((sum, report) => sum + report.events.length, 0)).toBe(events.length);
  });

  it("keeps the awards roll empty until the secretary records real recipients", () => {
    expect(awards).toHaveLength(0);
  });
});

describe("rank-based board grouping", () => {
  it("groups static board roles into the declared tiers", () => {
    const tiers = groupBoard([
      { role: "President" },
      { role: "Treasurer" },
      { role: "Director of IT" },
    ]);
    expect(tiers.map((tier) => tier.key)).toEqual(["presidency", "secretariat", "directors"]);
  });

  it("groups public board people by rank and puts unknown ranks with directors", () => {
    const tiers = groupPublicBoard([
      { full_name: "Zed", rank_title: "Director of IT" },
      { full_name: "Ana", rank_title: "President" },
      { full_name: "Bob", rank_title: "Treasurer" },
      { full_name: "Cara", rank_title: "Community Lead" },
    ]);
    expect(tiers.map((tier) => tier.key)).toEqual(boardTiers.map((tier) => tier.key));
    expect(tiers[0]?.people.map((person) => person.full_name)).toEqual(["Ana"]);
    expect(tiers[1]?.people.map((person) => person.full_name)).toEqual(["Bob"]);
    expect(tiers[2]?.people.map((person) => person.full_name)).toEqual(["Cara", "Zed"]);
  });
});
