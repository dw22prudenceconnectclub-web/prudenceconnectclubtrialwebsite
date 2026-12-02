/**
 * DEV ONLY. Imported dynamically from portal-api.ts behind `import.meta.env.DEV`.
 * Production builds replace that condition with `false`, so this module is not bundled.
 * It mirrors every portal-api function and enforces the same role rules as Supabase RLS.
 */
import type {
  Announcement,
  AnnouncementCategory,
  AttachmentKind,
  AttendanceRow,
  AttendanceStatus,
  BugReport,
  BugStatus,
  ClubSession,
  Duty,
  DutyAttachment,
  DutyEvent,
  DutyStatus,
  HandoverCandidate,
  HealthCheck,
  MediaItem,
  MediaKind,
  Message,
  Profile,
  ProfileStatus,
  Role,
  SessionStatus,
  Urgency,
} from "./portal-types";
import { safeHttpsUrl } from "./portal-types";

type DemoState = {
  currentUserId: string | null;
  profiles: Profile[];
  announcements: Announcement[];
  duties: Duty[];
  attendance: AttendanceRow[];
  messages: Message[];
  sessions: ClubSession[];
  attachments: DutyAttachment[];
  dutyEvents: DutyEvent[];
  bugs: BugReport[];
  media: MediaItem[];
};

const storageKey = "pcc-demo-v2";
const stamp = (offsetMinutes = 0) => new Date(Date.now() - offsetMinutes * 60_000).toISOString();

function seed(): DemoState {
  return {
    currentUserId: null,
    profiles: [
      {
        id: "demo-admin",
        full_name: "Demo President",
        grade: "12",
        section: "A",
        phone: "+91 00000 00000",
        school_branch: "Dwarka",
        email: "",
        id_card_path: "",
        photo_path: "",
        is_contact: false,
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
        section: "A",
        phone: "+91 00000 00000",
        school_branch: "Dwarka",
        email: "",
        id_card_path: "",
        photo_path: "",
        is_contact: false,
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
        section: "A",
        phone: "+91 00000 00000",
        school_branch: "Dwarka",
        email: "",
        id_card_path: "",
        photo_path: "",
        is_contact: false,
        role: "member",
        status: "approved",
        is_external: false,
        rank_title: "Member",
        show_on_board: false,
        created_at: stamp(4000),
      },
      {
        id: "demo-member-2",
        full_name: "Demo Member Two",
        grade: "10",
        section: "A",
        phone: "+91 00000 00000",
        school_branch: "Dwarka",
        email: "",
        id_card_path: "",
        photo_path: "",
        is_contact: false,
        role: "member",
        status: "approved",
        is_external: false,
        rank_title: "Member",
        show_on_board: false,
        created_at: stamp(3500),
      },
      {
        id: "demo-pending",
        full_name: "Demo Applicant",
        grade: "8",
        section: "A",
        phone: "+91 00000 00000",
        school_branch: "Dwarka",
        email: "",
        id_card_path: "",
        photo_path: "",
        is_contact: false,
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
        updated_at: null,
      },
    ],
    duties: [
      {
        id: "demo-duty-1",
        title: "Demo: prepare the session room",
        details: "Sample duty assigned to the demo member.",
        assignee_id: "demo-member",
        status: "pending",
        urgency: "high",
        due_date: null,
        due_time: null,
        created_at: stamp(90),
      },
    ],
    attachments: [
      {
        id: "demo-attachment-1",
        duty_id: "demo-duty-1",
        kind: "spreadsheet",
        label: "Demo room checklist",
        url: "https://example.com/demo-checklist.xlsx",
        created_at: stamp(89),
      },
    ],
    dutyEvents: [],
    sessions: [
      {
        id: "demo-session-1",
        title: "Weekly club session",
        session_date: "2026-12-05",
        status: "pending",
        note: "Sample session for the development demo.",
        created_at: stamp(100),
      },
      {
        id: "demo-session-2",
        title: "CyberQuest",
        session_date: "2026-11-26",
        status: "completed",
        note: "",
        created_at: stamp(5000),
      },
    ],
    bugs: [],
    media: [],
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
  "demo-member-2": "member2@demo.local",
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
  section: string;
  phone: string;
  schoolBranch: string;
  isExternal: boolean;
}) {
  const data = store();
  const exists = Object.values(demoEmails).includes(input.email.trim().toLowerCase());
  if (exists) throw new Error("That demo account already exists.");
  const profile: Profile = {
    id: id("demo-user"),
    full_name: input.fullName,
    grade: input.grade,
    section: input.section,
    phone: input.phone,
    school_branch: input.schoolBranch,
    email: input.email.trim().toLowerCase(),
    id_card_path: "",
    photo_path: "",
    is_contact: false,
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
  return { needsEmailConfirmation: true, documentsUploaded: false };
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
    updated_at: null,
  });
  persist();
}

export async function updateAnnouncement(
  announcementId: string,
  input: { title: string; body: string; category: AnnouncementCategory },
) {
  requireStaff();
  const item = store().announcements.find((a) => a.id === announcementId);
  if (!item) throw new Error("Announcement not found.");
  Object.assign(item, input, { updated_at: stamp() });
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
  due_time: string | null;
  urgency: Urgency;
}): Promise<string> {
  requireStaff();
  const dutyId = id("demo-duty");
  store().duties.unshift({
    ...input,
    id: dutyId,
    status: "pending",
    created_at: stamp(),
  });
  persist();
  return dutyId;
}

export async function updateDuty(
  dutyId: string,
  input: {
    title: string;
    details: string;
    due_date: string | null;
    due_time: string | null;
    urgency: Urgency;
  },
) {
  requireStaff();
  const duty = store().duties.find((d) => d.id === dutyId);
  if (!duty) throw new Error("Duty not found.");
  Object.assign(duty, input);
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
  data.attachments = data.attachments.filter((a) => a.duty_id !== dutyId);
  data.dutyEvents = data.dutyEvents.filter((e) => e.duty_id !== dutyId);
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

export async function updateOwnProfile(input: { full_name: string; grade: string }) {
  const profile = current();
  if (!profile) throw new Error("Sign in first.");
  profile.full_name = input.full_name;
  profile.grade = input.grade;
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

// ---------------------------------------------------------------------------------------------
// Portal v2 mirror. Same rules as supabase/migrations/20261128020000_portal_v2.sql.
// ---------------------------------------------------------------------------------------------
function canSeeDuty(profile: Profile, dutyId: string) {
  const duty = store().duties.find((d) => d.id === dutyId);
  return !!duty && (profile.role !== "member" || duty.assignee_id === profile.id);
}

function validAttachment(input: { label: string; url: string }) {
  const label = input.label.trim();
  if (label.length < 1 || label.length > 120) throw new Error("Give the attachment a label.");
  const url = safeHttpsUrl(input.url);
  if (!url) throw new Error("Attachment links must be https:// addresses.");
  return { label, url };
}

export async function listDutyAttachments(): Promise<DutyAttachment[]> {
  const profile = requireApproved();
  return store().attachments.filter((a) => canSeeDuty(profile, a.duty_id));
}

export async function addDutyAttachment(input: {
  duty_id: string;
  kind: AttachmentKind;
  label: string;
  url: string;
}) {
  requireStaff();
  if (!store().duties.some((d) => d.id === input.duty_id)) throw new Error("Duty not found.");
  const checked = validAttachment(input);
  store().attachments.push({
    id: id("demo-attachment"),
    duty_id: input.duty_id,
    kind: input.kind,
    ...checked,
    created_at: stamp(),
  });
  persist();
}

export async function updateDutyAttachment(
  attachmentId: string,
  input: { kind: AttachmentKind; label: string; url: string },
) {
  requireStaff();
  const item = store().attachments.find((a) => a.id === attachmentId);
  if (!item) throw new Error("Attachment not found.");
  Object.assign(item, { kind: input.kind, ...validAttachment(input) });
  persist();
}

export async function removeDutyAttachment(attachmentId: string) {
  requireStaff();
  const data = store();
  data.attachments = data.attachments.filter((a) => a.id !== attachmentId);
  persist();
}

export async function listHandoverCandidates(): Promise<HandoverCandidate[]> {
  const profile = requireApproved();
  return store()
    .profiles.filter((p) => p.status === "approved" && p.id !== profile.id)
    .map((p) => ({ id: p.id, full_name: p.full_name }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
}

export async function handOverDuty(dutyId: string, newAssignee: string, reason: string) {
  const profile = requireApproved();
  const duty = store().duties.find((d) => d.id === dutyId);
  if (!duty) throw new Error("Duty not found.");
  if (duty.assignee_id !== profile.id && profile.role === "member") throw new Error("Not allowed.");
  const cleaned = reason.trim();
  if (cleaned.length < 3 || cleaned.length > 500)
    throw new Error("A reason of 3-500 characters is required.");
  if (newAssignee === duty.assignee_id) throw new Error("Choose a different member.");
  const target = store().profiles.find((p) => p.id === newAssignee);
  if (!target || target.status !== "approved") throw new Error("That member is not available.");
  store().dutyEvents.unshift({
    id: id("demo-event"),
    duty_id: duty.id,
    from_user: duty.assignee_id,
    to_user: newAssignee,
    reason: cleaned,
    created_at: stamp(),
  });
  duty.assignee_id = newAssignee;
  duty.status = "pending";
  persist();
}

export async function listDutyEvents(): Promise<DutyEvent[]> {
  const profile = requireApproved();
  return store().dutyEvents.filter((e) => canSeeDuty(profile, e.duty_id));
}

// Sessions
function validSession(input: { title: string; session_date: string; note: string }) {
  const title = input.title.trim();
  if (title.length < 1 || title.length > 120) throw new Error("Give the session a title.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.session_date)) throw new Error("Choose a valid date.");
  if (input.note.length > 500) throw new Error("Note is too long.");
  return { title, session_date: input.session_date, note: input.note.trim() };
}

export async function listSessions(): Promise<ClubSession[]> {
  requireApproved();
  return [...store().sessions].sort((a, b) => b.session_date.localeCompare(a.session_date));
}

export async function createSession(input: {
  title: string;
  session_date: string;
  status: SessionStatus;
  note: string;
}) {
  requireStaff();
  store().sessions.push({
    id: id("demo-session"),
    status: input.status,
    ...validSession(input),
    created_at: stamp(),
  });
  persist();
}

export async function updateSession(
  sessionId: string,
  input: { title: string; session_date: string; status: SessionStatus; note: string },
) {
  requireStaff();
  const item = store().sessions.find((s) => s.id === sessionId);
  if (!item) throw new Error("Session not found.");
  Object.assign(item, { status: input.status, ...validSession(input) });
  persist();
}

export async function deleteSession(sessionId: string) {
  requireStaff();
  const data = store();
  data.sessions = data.sessions.filter((s) => s.id !== sessionId);
  persist();
}

// Messages: sender edits/withdraws while open, staff remove any
export async function updateMessage(
  messageId: string,
  input: { topic: string | null; body: string },
) {
  const profile = requireApproved();
  const message = store().messages.find((m) => m.id === messageId);
  if (!message || message.sender_id !== profile.id || message.status !== "open")
    throw new Error("Only your own unanswered messages can be edited.");
  if (input.body.trim().length < 1 || input.body.length > 2000)
    throw new Error("Write a message of up to 2000 characters.");
  message.topic = input.topic;
  message.body = input.body.trim();
  persist();
}

export async function deleteMessage(messageId: string) {
  const profile = requireApproved();
  const data = store();
  const message = data.messages.find((m) => m.id === messageId);
  if (!message) throw new Error("Message not found.");
  const own = message.sender_id === profile.id && message.status === "open";
  if (!own && profile.role === "member") throw new Error("Not allowed.");
  data.messages = data.messages.filter((m) => m.id !== messageId);
  persist();
}

// Bug reports
export async function submitBugReport(input: { title: string; details: string; page: string }) {
  const profile = requireApproved();
  const title = input.title.trim();
  if (title.length < 1 || title.length > 120) throw new Error("Give the report a short title.");
  if (input.details.length > 2000) throw new Error("Details are too long.");
  const recent = store().bugs.filter(
    (b) => b.reporter_id === profile.id && Date.now() - Date.parse(b.created_at) < 10 * 60_000,
  );
  if (recent.length >= 5)
    throw new Error("Please wait before sending another report (limit: 5 in 10 minutes).");
  store().bugs.unshift({
    id: id("demo-bug"),
    reporter_id: profile.id,
    title,
    details: input.details.trim(),
    page: input.page.slice(0, 200),
    status: "open",
    created_at: stamp(),
  });
  persist();
}

export async function listBugReports(): Promise<BugReport[]> {
  const profile = requireApproved();
  return store()
    .bugs.filter((b) => profile.role === "admin" || b.reporter_id === profile.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function setBugStatus(bugId: string, status: BugStatus) {
  requireAdmin();
  const bug = store().bugs.find((b) => b.id === bugId);
  if (!bug) throw new Error("Report not found.");
  bug.status = status;
  persist();
}

export async function deleteBugReport(bugId: string) {
  requireAdmin();
  const data = store();
  data.bugs = data.bugs.filter((b) => b.id !== bugId);
  persist();
}

// Media
type MediaInput = {
  title: string;
  kind: MediaKind;
  url: string;
  thumbnail_url: string | null;
  published: boolean;
};

function validMedia(input: MediaInput) {
  const title = input.title.trim();
  if (title.length < 1 || title.length > 120) throw new Error("Give the item a title.");
  const url = safeHttpsUrl(input.url);
  if (!url) throw new Error("Media links must be https:// addresses.");
  const thumbnail = input.thumbnail_url?.trim() ? safeHttpsUrl(input.thumbnail_url) : null;
  if (input.thumbnail_url?.trim() && !thumbnail)
    throw new Error("The thumbnail must be an https:// address.");
  return { title, kind: input.kind, url, thumbnail_url: thumbnail, published: input.published };
}

export async function listPublishedMedia(): Promise<MediaItem[]> {
  return store().media.filter((m) => m.published);
}

export async function listAllMedia(): Promise<MediaItem[]> {
  requireAdmin();
  return [...store().media].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createMedia(input: MediaInput) {
  requireAdmin();
  store().media.unshift({ id: id("demo-media"), ...validMedia(input), created_at: stamp() });
  persist();
}

export async function updateMedia(mediaId: string, input: MediaInput) {
  requireAdmin();
  const item = store().media.find((m) => m.id === mediaId);
  if (!item) throw new Error("Media item not found.");
  Object.assign(item, validMedia(input));
  persist();
}

export async function deleteMedia(mediaId: string) {
  requireAdmin();
  const data = store();
  data.media = data.media.filter((m) => m.id !== mediaId);
  persist();
}

export async function getWebsiteHealth(): Promise<HealthCheck[]> {
  requireApproved();
  return ["profiles", "duties", "sessions", "messages", "bug_reports"].map((name) => ({
    name,
    ok: true,
    ms: 0,
    error: "",
  }));
}
