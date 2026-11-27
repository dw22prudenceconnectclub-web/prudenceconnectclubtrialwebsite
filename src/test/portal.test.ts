import { describe, expect, it } from "vitest";
import { completedEvents, nextEvent, attendanceCsv } from "../data/portal";

describe("member portal rules", () => {
  it("includes every completed event and excludes the pending event", () => {
    expect(completedEvents()).toHaveLength(12);
    expect(completedEvents().some((event) => event.title === "Quiz O Mania")).toBe(false);
  });
  it("notifies members of the next pending event including today", () => {
    expect(nextEvent("2026-11-27")?.title).toBe("Quiz O Mania");
    expect(nextEvent("2026-11-28")).toBeNull();
  });
  it("exports actual attendance values", () => {
    expect(
      attendanceCsv([{ title: "CyberQuest", date: "2026-11-26", status: "Self-reported" }]),
    ).toContain('"CyberQuest","2026-11-26","Self-reported"');
  });
});
