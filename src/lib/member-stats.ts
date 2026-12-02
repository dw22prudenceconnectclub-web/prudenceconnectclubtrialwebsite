import type { AttendanceRow, Message, Profile } from "./portal-types";

export type MemberStat = {
  profile: Profile;
  present: number;
  absent: number;
  excused: number;
  /** Share of recorded sessions the member attended, or null when nothing is recorded yet. */
  rate: number | null;
  openRequests: number;
  totalRequests: number;
};

/** One row per approved member: attendance totals and help requests, for the admin dashboard. */
export function memberStats(
  profiles: Profile[],
  attendance: AttendanceRow[],
  messages: Message[],
): MemberStat[] {
  return profiles
    .filter((profile) => profile.status === "approved")
    .map((profile) => {
      const mine = attendance.filter((row) => row.member_id === profile.id);
      const present = mine.filter((row) => row.status === "present").length;
      const absent = mine.filter((row) => row.status === "absent").length;
      const excused = mine.filter((row) => row.status === "excused").length;
      const requests = messages.filter((message) => message.sender_id === profile.id);
      return {
        profile,
        present,
        absent,
        excused,
        rate: mine.length === 0 ? null : Math.round((present / mine.length) * 100),
        openRequests: requests.filter((message) => message.status === "open").length,
        totalRequests: requests.length,
      };
    })
    .sort((a, b) => a.profile.full_name.localeCompare(b.profile.full_name));
}
