import { describe, expect, it } from "vitest";
import { stats, events, filterEvents } from "@/data/club";

describe("Club impact and event rules", () => {
  it("reports 46 completed events", () => expect(stats.events).toBe(46));
  it("reports 27 active members", () => expect(stats.members).toBe(27));
  it("reports 324 total participations", () => expect(stats.participations).toBe(324));
  it("reports 34 issued certificates", () => expect(stats.certificates).toBe(34));
  it("keeps Quiz O Mania pending on 27 November", () => {
    expect(events.find((event) => event.title === "Quiz O Mania")).toMatchObject({
      date: "2026-11-27",
      status: "pending",
    });
  });
  it("returns only quizzes when filtering by Quiz", () => {
    expect(filterEvents("Quiz").map((event) => event.title)).toEqual([
      "Quiz O Mania",
      "CyberQuest",
    ]);
  });
});
