export type Role = "member" | "director" | "admin";
export type Portal = Role;
export type ProfileStatus = "pending" | "approved" | "rejected";

export type Profile = {
  id: string;
  full_name: string;
  grade: string;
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
};

export type DutyStatus = "pending" | "ongoing" | "completed" | "postponed" | "not_available";
export type Duty = {
  id: string;
  title: string;
  details: string;
  assignee_id: string;
  status: DutyStatus;
  due_date: string | null;
  created_at: string;
};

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
