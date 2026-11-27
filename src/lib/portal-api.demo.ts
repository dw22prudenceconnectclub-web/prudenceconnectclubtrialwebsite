/**
 * DEV ONLY. Imported dynamically from portal-api.ts behind `import.meta.env.DEV`.
 * Production builds replace that condition with `false`, so this module is not bundled.
 * It mirrors every portal-api function and enforces the same role rules as Supabase RLS.
 */
import type {
  Announcement,
  AnnouncementCategory,
  AttendanceRow,
  AttendanceStatus,
  Duty,
  DutyStatus,
  Message,
  Profile,
  ProfileStatus,
  Role,
} from "./portal-types";

type DemoState = {
  currentUserId: string | null;
  profiles: Profile[];
  announcements: Announcement[];
  duties: Duty[];
  attendance: AttendanceRow[];
  messages: Message[];
};

const storageKey = "pcc-demo-v1";
const stamp = (offsetMinutes = 0) => new Date(Date.now() - offsetMinutes * 60_000).toISOString();

function seed(): DemoState {
  return {
    currentUserId: null,
    profiles: [
      {
        id: "demo-admin",
        full_name: "Demo President",
        grade: "12",
        role: "admin",
        status: "approved",
        is_external: false,
        rank_title: "President",
        show_on_board: true,
        created_at: stamp(6000),
      },
      {
        id: "demo-director",
        full_name: "Demo Director",
        grade: "11",
        role: "director",
        status: "approved",
        is_external: false,
        rank_title: "Director of IT",
        show_on_board: true,
        created_at: stamp(5000),
      },
      {
        id: "demo-member",
        full_name: "Demo Member",
        grade: "9",
        role: "member",
        status: "approved",
        is_external: false,
        rank_title: "Member",
        show_on_board: false,
        created_at: stamp(4000),
      },
      {
        id: "demo-pending",
        full_name: "Demo Applicant",
        grade: "8",
        role: "member",
        status: "pending",
        is_external: true,
        rank_title: "Member",
        show_on_board: false,
        created_at: stamp(30),
      },
    ],
    announcements: [
      {
        id: "demo-announcement-1",
        title: "Demo: next club session",
        body: "This is sample data for the development demo only.",
        category: "session",
        author_name: "Demo Director",
        created_at: stamp(120),
      },
    ],
    duties: [
      {
        id: "demo-duty-1",
        title: "Demo: prepare the session room",
        details: "Sample duty assigned to the demo member.",
        assignee_id: "demo-member",
        status: "pending",
        due_date: null,
        created_at: stamp(90),
      },
    ],
    attendance: [
      {
        event_title: "CyberQuest",
        event_date: "2026-11-26",
        member_id: "demo-member",
        status: "present",
      },
    ],
    messages: [
      {
        id: "demo-message-1",
        sender_id: "demo-member",
        topic: "Events",
        body: "Demo question about the next event.",
        status: "open",
        reply: null,
        replied_by_name: null,
        replied_at: null,
        created_at: stamp(60),
      },
    ],
  };
}

let state: DemoState | undefined;
const listeners = new Set<() => void>();

function store(): DemoState {
  if (state) return state;
  if (typeof window !== "undefined") {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) {
        state = JSON.parse(saved) as DemoState;
        return state;
      }
    } catch {
      // Private browsing can block sessionStorage; fall back to memory.
    }
  }
  state = seed();
  return state;
}

function persist() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(store()));
    } catch {
      // Keep the in-memory copy when storage is unavailable.
    }
  }
  listeners.forEach((listener) => listener());
}

const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function current(): Profile | null {
  const data = store();
  return data.profiles.find((p) => p.id === data.currentUserId) ?? null;
}

function requireStaff() {
  const profile = current();
  if (!profile || profile.status !== "approved" || !["director", "admin"].includes(profile.role))
    throw new Error("Only directors and admins can do that.");
  return profile;
}

function requireAdmin() {
  const profile = current();
  if (!profile || profile.status !== "approved" || profile.role !== "admin")
    throw new Error("Only an admin can do that.");
  return profile;
}

function requireApproved() {
  const profile = current();
  if (!profile || profile.status !== "approved") throw new Error("Approval is required.");
  return profile;
}

export function resetDemoData() {
  state = seed();
  persist();
}

export function getAuthSnapshot() {
  const data = store();
  const profile = current();
  return Promise.resolve({
    userId: data.currentUserId,
    email: demoEmails[profile?.id ?? ""] ?? null,
    profile,
  });
}

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const demoEmails: Record<string, string> = {
  "demo-admin": "admin@demo.local",
  "demo-director": "director@demo.local",
  "demo-member": "member@demo.local",
  "demo-pending": "pending@demo.local",
};

export async function signIn(email: string, password: string) {
  if (!password) throw new Error("Enter a password.");
  const profile = store().profiles.find((p) => demoEmails[p.id] === email.trim().toLowerCase());
  if (!profile) {
    throw new Error(
      "Demo sign-in only: use admin@demo.local, director@demo.local, member@demo.local or pending@demo.local.",
    );
  }
  store().currentUserId = profile.id;
  persist();
}

export async function signUp(input: {
  email: string;
  password: string;
  fullName: string;
  grade: string;
  isExternal: boolean;
}) {
  const data = store();
  const exists = Object.values(demoEmails).includes(input.email.trim().toLowerCase());
  if (exists) throw new Error("That demo account already exists.");
  const profile: Profile = {
    id: id("demo-user"),
    full_name: input.fullName,
    grade: input.grade,
    role: "member",
    status: "pending",
    is_external: input.isExternal,
    rank_title: "Member",
    show_on_board: false,
    created_at: stamp(),
  };
  data.profiles.push(profile);
  demoEmails[profile.id] = input.email.trim().toLowerCase();
  persist();
  return { needsEmailConfirmation: true };
}

export async function signOutUser() {
  store().currentUserId = null;
  persist();
}

export async function listAnnouncements(): Promise<Announcement[]> {
  requireApproved();
  return [...store().announcements].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createAnnouncement(input: {
  title: string;
  body: string;
  category: AnnouncementCategory;
}) {
  const author = requireStaff();
  store().announcements.unshift({
    ...input,
    id: id("demo-announcement"),
    author_name: author.full_name,
    created_at: stamp(),
  });
  persist();
}

export async function deleteAnnouncement(announcementId: string) {
  requireStaff();
  const data = store();
  data.announcements = data.announcements.filter((a) => a.id !== announcementId);
  persist();
}

export async function listDuties(): Promise<Duty[]> {
  const profile = requireApproved();
  const staff = profile.role !== "member";
  return store()
    .duties.filter((d) => staff || d.assignee_id === profile.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createDuty(input: {
  title: string;
  details: string;
  assignee_id: string;
  due_date: string | null;
}) {
  requireStaff();
  store().duties.unshift({
    ...input,
    id: id("demo-duty"),
    status: "pending",
    created_at: stamp(),
  });
  persist();
}

export async function setDutyStatus(dutyId: string, status: DutyStatus) {
  const profile = requireApproved();
  const duty = store().duties.find((d) => d.id === dutyId);
  if (!duty || (duty.assignee_id !== profile.id && profile.role === "member"))
    throw new Error("Not allowed.");
  duty.status = status;
  persist();
}

export async function deleteDuty(dutyId: string) {
  requireStaff();
  const data = store();
  data.duties = data.duties.filter((d) => d.id !== dutyId);
  persist();
}

export async function listProfiles(): Promise<Profile[]> {
  const profile = requireApproved();
  const staff = profile.role !== "member";
  return store()
    .profiles.filter((p) => staff || p.id === profile.id)
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
}

export async function adminUpdateProfile(input: {
  target: string;
  role: Role;
  status: ProfileStatus;
  rank: string;
  showOnBoard: boolean;
}) {
  const admin = requireAdmin();
  if (input.target === admin.id && (input.role !== "admin" || input.status !== "approved"))
    throw new Error("Admins cannot demote themselves.");
  const target = store().profiles.find((p) => p.id === input.target);
  if (!target) throw new Error("Profile not found.");
  target.role = input.role;
  target.status = input.status;
  target.rank_title = input.rank;
  target.show_on_board = input.showOnBoard;
  persist();
}

export async function listAttendance(filter?: { event_title: string; event_date: string }) {
  const profile = requireApproved();
  const staff = profile.role !== "member";
  return store()
    .attendance.filter(
      (row) =>
        (staff || row.member_id === profile.id) &&
        (!filter ||
          (row.event_title === filter.event_title && row.event_date === filter.event_date)),
    )
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
}

export async function saveAttendance(
  list: { event_title: string; event_date: string; member_id: string; status: AttendanceStatus }[],
) {
  requireStaff();
  if (!list.length) return;
  const rows = store().attendance;
  for (const row of list) {
    const index = rows.findIndex(
      (r) =>
        r.event_title === row.event_title &&
        r.event_date === row.event_date &&
        r.member_id === row.member_id,
    );
    if (index >= 0) rows[index] = row;
    else rows.push(row);
  }
  persist();
}

export async function sendMessage(input: { topic: string | null; body: string }) {
  const profile = requireApproved();
  store().messages.unshift({
    ...input,
    id: id("demo-message"),
    sender_id: profile.id,
    status: "open",
    reply: null,
    replied_by_name: null,
    replied_at: null,
    created_at: stamp(),
  });
  persist();
}

export async function listMessages(): Promise<Message[]> {
  const profile = requireApproved();
  const staff = profile.role !== "member";
  return store()
    .messages.filter((m) => staff || m.sender_id === profile.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function replyToMessage(messageId: string, reply: string) {
  const profile = requireStaff();
  const message = store().messages.find((m) => m.id === messageId);
  if (!message) throw new Error("Message not found.");
  message.reply = reply;
  message.status = "answered";
  message.replied_at = stamp();
  message.replied_by_name = profile.full_name;
  persist();
}

export async function listPublicBoard() {
  return store()
    .profiles.filter((p) => p.status === "approved" && p.show_on_board)
    .map((p) => ({ full_name: p.full_name, rank_title: p.rank_title }));
}
