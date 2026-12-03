import { describe, expect, it } from "vitest";
import { memberStats } from "@/lib/member-stats";
import type { AttendanceRow, Message, Profile } from "@/lib/portal-types";

const person = (id: string, name: string, status: Profile["status"] = "approved"): Profile => ({
  id,
  full_name: name,
  grade: "10",
  section: "A",
  phone: "",
  school_branch: "Dwarka",
  email: "",
  id_card_path: "",
  photo_path: "",
  is_contact: false,
  role: "member",
  status,
  is_external: false,
  rank_title: "Member",
  show_on_board: false,
  created_at: "2026-12-01T00:00:00Z",
});

const att = (member_id: string, status: AttendanceRow["status"], day: number): AttendanceRow => ({
  event_title: "Session",
  event_date: `2026-12-0${day}`,
  member_id,
  status,
});

const msg = (sender_id: string, status: Message["status"]): Message => ({
  id: `${sender_id}-${status}`,
  sender_id,
  topic: null,
  body: "help",
  status,
  reply: null,
  replied_by_name: null,
  replied_at: null,
  created_at: "2026-12-01T00:00:00Z",
});

describe("memberStats", () => {
  it("totals attendance and help requests per approved member, sorted by name", () => {
    const stats = memberStats(
      [person("b", "Bela"), person("a", "Asha"), person("p", "Pending", "pending")],
      [
        att("a", "present", 1),
        att("a", "absent", 2),
        att("a", "present", 3),
        att("b", "excused", 1),
      ],
      [msg("a", "open"), msg("a", "answered"), msg("b", "answered")],
    );
    expect(stats.map((s) => s.profile.full_name)).toEqual(["Asha", "Bela"]);
    expect(stats[0]).toMatchObject({
      present: 2,
      absent: 1,
      excused: 0,
      rate: 67,
      openRequests: 1,
      totalRequests: 2,
    });
    expect(stats[1]).toMatchObject({ present: 0, excused: 1, rate: 0, openRequests: 0 });
  });

  it("reports no rate when nothing is recorded", () => {
    expect(memberStats([person("a", "Asha")], [], [])[0]?.rate).toBeNull();
  });
});
