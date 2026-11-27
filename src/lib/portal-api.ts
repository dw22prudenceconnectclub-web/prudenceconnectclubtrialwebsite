import { supabase } from "./supabase";
import type {
  Announcement,
  AnnouncementCategory,
  AttendanceRow,
  AttendanceStatus,
  Duty,
  DutyStatus,
  Message,
  Profile,
  Role,
  ProfileStatus,
} from "./portal-types";

type Failure = { message: string } | null;

function db() {
  if (!supabase) throw new Error("The portal backend is not configured yet.");
  return supabase;
}
function rows<T>(result: { data: unknown; error: Failure }): T[] {
  if (result.error) throw new Error(result.error.message);
  return (result.data ?? []) as T[];
}
function done(result: { error: Failure }) {
  if (result.error) throw new Error(result.error.message);
}

// Sign-in and registration
export async function signIn(email: string, password: string) {
  const { error } = await db().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}
export async function signUp(input: {
  email: string;
  password: string;
  fullName: string;
  grade: string;
  isExternal: boolean;
}) {
  const { data, error } = await db().auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.fullName,
        grade: input.grade,
        is_external: input.isExternal ? "true" : "false",
      },
    },
  });
  if (error) throw new Error(error.message);
  return { needsEmailConfirmation: data.session === null };
}
export async function signOutUser() {
  await db().auth.signOut();
}

// Announcements
export async function listAnnouncements() {
  return rows<Announcement>(
    await db()
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  );
}
export async function createAnnouncement(input: {
  title: string;
  body: string;
  category: AnnouncementCategory;
}) {
  done(await db().from("announcements").insert(input));
}
export async function deleteAnnouncement(id: string) {
  done(await db().from("announcements").delete().eq("id", id));
}

// Duties
export async function listDuties() {
  return rows<Duty>(
    await db().from("duties").select("*").order("created_at", { ascending: false }).limit(200),
  );
}
export async function createDuty(input: {
  title: string;
  details: string;
  assignee_id: string;
  due_date: string | null;
}) {
  done(await db().from("duties").insert(input));
}
export async function setDutyStatus(id: string, status: DutyStatus) {
  done(await db().rpc("set_duty_status", { duty: id, new_status: status }));
}
export async function deleteDuty(id: string) {
  done(await db().from("duties").delete().eq("id", id));
}

// People
export async function listProfiles() {
  return rows<Profile>(await db().from("profiles").select("*").order("full_name"));
}
export async function adminUpdateProfile(input: {
  target: string;
  role: Role;
  status: ProfileStatus;
  rank: string;
  showOnBoard: boolean;
}) {
  done(
    await db().rpc("admin_update_profile", {
      target: input.target,
      new_role: input.role,
      new_status: input.status,
      new_rank: input.rank,
      new_show_on_board: input.showOnBoard,
    }),
  );
}

// Attendance
export async function listAttendance(filter?: { event_title: string; event_date: string }) {
  let query = db().from("attendance").select("*");
  if (filter)
    query = query.eq("event_title", filter.event_title).eq("event_date", filter.event_date);
  return rows<AttendanceRow>(await query.order("event_date", { ascending: false }).limit(2000));
}
export async function saveAttendance(
  list: { event_title: string; event_date: string; member_id: string; status: AttendanceStatus }[],
) {
  if (!list.length) return;
  done(
    await db().from("attendance").upsert(list, { onConflict: "event_title,event_date,member_id" }),
  );
}

// Messages to the directors
export async function sendMessage(input: { topic: string | null; body: string }) {
  done(await db().from("messages").insert(input));
}
export async function listMessages() {
  return rows<Message>(
    await db().from("messages").select("*").order("created_at", { ascending: false }).limit(200),
  );
}
export async function replyToMessage(id: string, reply: string) {
  done(await db().rpc("reply_to_message", { message: id, reply_text: reply }));
}
