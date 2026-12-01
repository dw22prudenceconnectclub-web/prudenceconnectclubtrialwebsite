import { beforeEach, describe, expect, it } from "vitest";
import {
  adminUpdateProfile,
  createAnnouncement,
  getAuthSnapshot,
  listAnnouncements,
  listAttendance,
  listMessages,
  listProfiles,
  listPublicBoard,
  replyToMessage,
  resetDemoData,
  saveAttendance,
  sendMessage,
  signIn,
  signOutUser,
  signUp,
} from "@/lib/portal-api.demo";

beforeEach(() => {
  window.sessionStorage.clear();
  resetDemoData();
});

describe("development demo backend", () => {
  it("restores the matching role on sign-in and clears it on sign-out", async () => {
    await signIn("admin@demo.local", "demo1234");
    expect((await getAuthSnapshot()).profile?.role).toBe("admin");
    await signOutUser();
    expect((await getAuthSnapshot()).userId).toBeNull();
  });

  it("blocks pending accounts and members from staff-only reads and writes", async () => {
    await signIn("member@demo.local", "demo1234");
    await expect(
      createAnnouncement({ title: "Nope", body: "Not allowed", category: "general" }),
    ).rejects.toThrow();
    await expect(
      saveAttendance([
        {
          event_title: "CyberQuest",
          event_date: "2026-11-26",
          member_id: "demo-member",
          status: "present",
        },
      ]),
    ).rejects.toThrow();

    await signOutUser();
    await signIn("pending@demo.local", "demo1234");
    await expect(listAnnouncements()).rejects.toThrow();
    await expect(listMessages()).rejects.toThrow();
  });

  it("lets a director post announcements but not change roles", async () => {
    await signIn("director@demo.local", "demo1234");
    await createAnnouncement({ title: "Demo", body: "Posted by a director", category: "session" });
    expect((await listAnnouncements())[0]).toMatchObject({ author_name: "Demo Director" });
    await expect(
      adminUpdateProfile({
        target: "demo-member",
        role: "admin",
        status: "approved",
        rank: "Member",
        showOnBoard: false,
      }),
    ).rejects.toThrow();
  });

  it("publishes only opted-in approved people to the public board", async () => {
    await signIn("admin@demo.local", "demo1234");
    expect((await listPublicBoard()).map((person) => person.full_name)).toEqual([
      "Demo President",
      "Demo Director",
    ]);
    await adminUpdateProfile({
      target: "demo-member",
      role: "director",
      status: "approved",
      rank: "Secretary",
      showOnBoard: true,
    });
    expect((await listProfiles()).find((p) => p.id === "demo-member")).toMatchObject({
      role: "director",
      status: "approved",
      rank_title: "Secretary",
      show_on_board: true,
    });
    expect((await listPublicBoard()).map((person) => person.full_name)).toContain("Demo Member");
  });

  it("scopes message threads and keeps replies staff-only", async () => {
    await signIn("member@demo.local", "demo1234");
    await sendMessage({ topic: "Events", body: "A demo question" });
    const mine = await listMessages();
    expect(mine.length).toBeGreaterThan(1);
    expect(mine.every((message) => message.sender_id === "demo-member")).toBe(true);
    await expect(replyToMessage(mine[0]?.id ?? "", "Nope")).rejects.toThrow();

    await signOutUser();
    await signIn("admin@demo.local", "demo1234");
    await sendMessage({ topic: "General", body: "A message from another approved user" });
    await signOutUser();
    await signIn("director@demo.local", "demo1234");
    const all = await listMessages();
    expect(all.some((message) => message.sender_id !== "demo-member")).toBe(true);
    await replyToMessage(all[0]?.id ?? "", "Answered by a director");
    expect((await listMessages()).find((message) => message.id === all[0]?.id)).toMatchObject({
      status: "answered",
      reply: "Answered by a director",
    });
  });

  it("upserts attendance and filters by event", async () => {
    await signIn("director@demo.local", "demo1234");
    await saveAttendance([
      {
        event_title: "CyberQuest",
        event_date: "2026-11-26",
        member_id: "demo-member",
        status: "absent",
      },
    ]);
    const rows = await listAttendance({
      event_title: "CyberQuest",
      event_date: "2026-11-26",
    });
    expect(rows.find((row) => row.member_id === "demo-member")?.status).toBe("absent");
  });

  it("creates new accounts as pending and needing confirmation", async () => {
    const result = await signUp({
      email: "new-demo-member@demo.local",
      password: "demo1234",
      fullName: "New Demo Member",
      grade: "10",
      section: "B",
      phone: "9000000000",
      schoolBranch: "Dwarka",
      isExternal: true,
    });
    expect(result.needsEmailConfirmation).toBe(true);
    await signIn("new-demo-member@demo.local", "demo1234");
    expect((await getAuthSnapshot()).profile).toMatchObject({ status: "pending", role: "member" });
  });
});
