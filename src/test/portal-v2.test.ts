import { describe, expect, it } from "vitest";
import {
  byRank,
  dutyGroupOf,
  formatTime,
  rankWeight,
  safeHttpsUrl,
  sortDuties,
} from "@/lib/portal-types";

describe("Portal v2 rules", () => {
  it("groups postponed and not-available duties under pending", () => {
    expect(dutyGroupOf("postponed")).toBe("pending");
    expect(dutyGroupOf("not_available")).toBe("pending");
    expect(dutyGroupOf("ongoing")).toBe("ongoing");
    expect(dutyGroupOf("completed")).toBe("completed");
  });

  it("sorts duties by urgency, then earliest due date, undated last", () => {
    const sorted = sortDuties([
      { id: "a", urgency: "normal" as const, due_date: "2026-12-01" },
      { id: "b", urgency: "urgent" as const, due_date: null },
      { id: "c", urgency: "normal" as const, due_date: "2026-11-30" },
      { id: "d", urgency: "normal" as const, due_date: null },
    ]);
    expect(sorted.map((duty) => duty.id)).toEqual(["b", "c", "a", "d"]);
  });

  it("orders people rank-wise: board ranks, then directors, then members", () => {
    expect(rankWeight("President")).toBeLessThan(rankWeight("Secretary"));
    expect(rankWeight("Director of IT")).toBeLessThan(rankWeight("Member"));
    const people = byRank([
      { full_name: "Zed", rank_title: "Member" },
      { full_name: "Amy", rank_title: "Director of IT" },
      { full_name: "Bo", rank_title: "President" },
    ]);
    expect(people.map((person) => person.full_name)).toEqual(["Bo", "Amy", "Zed"]);
  });

  it("accepts only plain https links for attachments and media", () => {
    expect(safeHttpsUrl("https://drive.google.com/file/d/1")).toBe(
      "https://drive.google.com/file/d/1",
    );
    expect(safeHttpsUrl("http://example.com")).toBeNull();
    expect(safeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpsUrl("https://user:pass@example.com")).toBeNull();
    expect(safeHttpsUrl("https://exa mple.com")).toBeNull();
    expect(safeHttpsUrl("")).toBeNull();
  });

  it("formats database times as HH:MM", () => {
    expect(formatTime("14:30:00")).toBe("14:30");
    expect(formatTime("9:05")).toBe("09:05");
  });
});
