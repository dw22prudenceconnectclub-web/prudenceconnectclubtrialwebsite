export type Role = "member" | "director" | "admin";
export type Portal = Role;

/** A member the admin chose to show in the public "Other ways to reach us" popup. */
export type PublicContact = {
  id: string;
  full_name: string;
  rank_title: string;
  email: string;
  phone: string;
  photo_url: string;
};
export type ProfileStatus = "pending" | "approved" | "rejected";

export type Profile = {
  id: string;
  full_name: string;
  grade: string;
  section: string;
  phone: string;
  school_branch: string;
  email: string;
  id_card_path: string;
  photo_path: string;
  is_contact: boolean;
  role: Role;
  status: ProfileStatus;
  is_external: boolean;
  rank_title: string;
  show_on_board: boolean;
  created_at: string;
};

export type AnnouncementCategory = "session" | "event" | "general";
export type Announcement = {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  author_name: string;
  created_at: string;
  updated_at: string | null;
};

export type DutyStatus = "pending" | "ongoing" | "completed" | "postponed" | "not_available";
export type Urgency = "low" | "normal" | "high" | "urgent";
export type Duty = {
  id: string;
  title: string;
  details: string;
  assignee_id: string;
  status: DutyStatus;
  urgency: Urgency;
  due_date: string | null;
  due_time: string | null;
  created_at: string;
};

export type AttachmentKind =
  "image" | "video" | "spreadsheet" | "presentation" | "document" | "link";
export type DutyAttachment = {
  id: string;
  duty_id: string;
  kind: AttachmentKind;
  label: string;
  url: string;
  created_at: string;
};
export type DutyEvent = {
  id: string;
  duty_id: string;
  from_user: string | null;
  to_user: string | null;
  reason: string;
  created_at: string;
};
/** A member who can take over a duty. Name only: no grade, email or rank is exposed. */
export type HandoverCandidate = { id: string; full_name: string };

export type SessionStatus = "pending" | "ongoing" | "completed" | "postponed" | "cancelled";
export type ClubSession = {
  id: string;
  title: string;
  session_date: string;
  status: SessionStatus;
  note: string;
  created_at: string;
};

export type BugStatus = "open" | "investigating" | "fixed" | "wont_fix";
export type BugReport = {
  id: string;
  reporter_id: string;
  title: string;
  details: string;
  page: string;
  status: BugStatus;
  created_at: string;
};

export type MediaKind = "reel" | "video";
export type MediaItem = {
  id: string;
  title: string;
  kind: MediaKind;
  url: string;
  thumbnail_url: string | null;
  published: boolean;
  created_at: string;
};

export type HealthCheck = { name: string; ok: boolean; ms: number; error: string };

export type AttendanceStatus = "present" | "absent" | "excused";
export type AttendanceRow = {
  event_title: string;
  event_date: string;
  member_id: string;
  status: AttendanceStatus;
};

export type Message = {
  id: string;
  sender_id: string;
  topic: string | null;
  body: string;
  status: "open" | "answered";
  reply: string | null;
  replied_by_name: string | null;
  replied_at: string | null;
  created_at: string;
};

export const dutyStatuses: { value: DutyStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "postponed", label: "Postponed" },
  { value: "not_available", label: "Not available" },
];
export const urgencies: { value: Urgency; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];
export const sessionStatuses: { value: SessionStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
];
export const bugStatuses: { value: BugStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "investigating", label: "Investigating" },
  { value: "fixed", label: "Fixed" },
  { value: "wont_fix", label: "Won't fix" },
];
export const attachmentKinds: { value: AttachmentKind; label: string }[] = [
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "spreadsheet", label: "Excel / spreadsheet" },
  { value: "presentation", label: "PowerPoint / slides" },
  { value: "document", label: "Document" },
  { value: "link", label: "Other link" },
];
export const mediaKinds: { value: MediaKind; label: string }[] = [
  { value: "reel", label: "Reel" },
  { value: "video", label: "Video" },
];

/** Member view of duties: the whiteboard groups them as pending / ongoing / completed. */
export type DutyGroup = "pending" | "ongoing" | "completed";
export const dutyGroups: { value: DutyGroup; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];
/** Postponed and "not available" duties are still waiting, so they sit under Pending. */
export function dutyGroupOf(status: DutyStatus): DutyGroup {
  if (status === "completed") return "completed";
  if (status === "ongoing") return "ongoing";
  return "pending";
}

const urgencyWeight: Record<Urgency, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
/** Most urgent first, then earliest due date, undated last. */
export function sortDuties<T extends { urgency: Urgency; due_date: string | null }>(list: T[]) {
  return [...list].sort(
    (a, b) =>
      urgencyWeight[a.urgency] - urgencyWeight[b.urgency] ||
      (a.due_date ?? "9999-12-31").localeCompare(b.due_date ?? "9999-12-31"),
  );
}

const rankLadder = ["President", "Vice President", "Secretary", "Joint Secretary", "Treasurer"];
/** Lower is more senior. Named board ranks first, other titles (directors) next, plain members last. */
export function rankWeight(rank: string) {
  const index = rankLadder.indexOf(rank);
  if (index >= 0) return index;
  return rank.trim() === "" || rank === "Member" ? 100 : 50;
}
/** Rank-wise ordering used wherever people are listed for assignment. */
export function byRank<T extends { rank_title: string; full_name: string }>(list: T[]) {
  return [...list].sort(
    (a, b) =>
      rankWeight(a.rank_title) - rankWeight(b.rank_title) || a.full_name.localeCompare(b.full_name),
  );
}

/** Returns the cleaned URL when it is a plain https link, otherwise null. Never allows other schemes. */
export function safeHttpsUrl(value: string) {
  const text = value.trim();
  if (!text || text.length > 500 || /\s/.test(text)) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function formatTime(time: string) {
  const [hours = "00", minutes = "00"] = time.split(":");
  return `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;
}

export const categoryLabels: Record<AnnouncementCategory, string> = {
  session: "Sessions",
  event: "Events",
  general: "General",
};
export const roleLabels: Record<Role, string> = {
  member: "Member",
  director: "Director / Secretary",
  admin: "President / Admin",
};
export const portalPaths = {
  member: "/portal/member",
  director: "/portal/director",
  admin: "/portal/admin",
} as const;
export const portalLabels: Record<Portal, string> = {
  member: "Member portal",
  director: "Director portal",
  admin: "Admin portal",
};

const level: Record<Role, number> = { member: 0, director: 1, admin: 2 };

/** Admins can open every portal, directors can open the member and director portals. */
export function canAccess(role: Role, portal: Portal) {
  return level[role] >= level[portal];
}

export function homePath(role: Role) {
  return portalPaths[role];
}

export function labelFor<T extends string>(options: { value: T; label: string }[], value: T) {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function formatDay(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
export function formatStamp(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
