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

const profileColumns =
  "id, full_name, grade, status, is_external, rank_title, show_on_board, created_at";

/** Generated Supabase types widen text columns to `string`; narrow them before they reach the UI. */
type RawProfile = Omit<Profile, "role" | "status"> & { status: string };

function profileStatus(value: string): ProfileStatus {
  if (value === "pending" || value === "approved" || value === "rejected") return value;
  throw new Error(`Unexpected profile status: ${value}`);
}

async function withRoles(profiles: RawProfile[]): Promise<Profile[]> {
  if (!profiles.length) return [];
  const { data, error } = await db()
    .from("user_roles")
    .select("user_id, role")
    .in(
      "user_id",
      profiles.map((p) => p.id),
    );
  if (error) throw new Error(error.message);
  return profiles.map((profile) => {
    const role = data?.find((r) => r.user_id === profile.id)?.role;
    return {
      ...profile,
      status: profileStatus(profile.status),
      role: role === "admin" || role === "director" ? role : "member",
    };
  });
}

type Failure = { message: string } | null;

/**
 * Dev demo mode: `VITE_DEMO_MODE=1` in .env, or `?demo=1` in the URL during local dev.
 * `import.meta.env.DEV` becomes false in production, so the mock is never bundled or reachable
 * on a deployed site even if the flag is set in the environment.
 */
export function isDemoMode() {
  if (import.meta.env.DEV !== true) return false;
  if (import.meta.env["VITE_DEMO_MODE"] === "1") return true;
  if (typeof window === "undefined") return false;

  // Remember the flag for the tab so internal navigation (for example after a demo
  // sign-in) does not silently switch back to the unconfigured live backend.
  const flag = new URLSearchParams(window.location.search).get("demo");
  try {
    if (flag === "1") {
      window.sessionStorage.setItem("pcc-demo", "1");
      return true;
    }
    if (flag === "0") {
      window.sessionStorage.removeItem("pcc-demo");
      return false;
    }
    return window.sessionStorage.getItem("pcc-demo") === "1";
  } catch {
    return flag === "1";
  }
}

/**
 * The import sits behind a build-time constant: Vite replaces `import.meta.env.DEV` with
 * `false` in production, making this import unreachable so the mock is dropped from the bundle.
 */
async function demo() {
  if (!import.meta.env.DEV) throw new Error("Demo mode is unavailable in production.");
  return import("./portal-api.demo");
}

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

// Session and profile: also used by AuthProvider so all backend reads stay in this module.
export async function getAuthSnapshot() {
  if (isDemoMode()) return (await demo()).getAuthSnapshot();
  const client = db();
  const { data, error: authError } = await client.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") throw new Error(authError.message);
  const user = data.user;
  if (!user) return { userId: null, email: null, profile: null };
  const { data: profile, error } = await client
    .from("profiles")
    .select(profileColumns)
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return {
    userId: user.id,
    email: user.email ?? null,
    profile: profile ? ((await withRoles([profile as RawProfile]))[0] ?? null) : null,
  };
}

export function subscribeAuth(listener: () => void) {
  if (isDemoMode()) {
    // The dynamic import resolves after AuthProvider mounts; subscribe as soon as it does.
    let unsubscribe = () => {};
    let cancelled = false;
    void demo().then((module) => {
      if (cancelled) return;
      unsubscribe = module.subscribeAuth(listener);
      listener();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }
  const { data } = db().auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") listener();
  });
  return () => data.subscription.unsubscribe();
}

/** Dev-only: clears all mock data and signs out. Throws if called in a production build. */
export async function resetDemoData() {
  if (!isDemoMode()) throw new Error("Demo data can only be reset in development.");
  await (await demo()).resetDemoData();
}

// Sign-in and registration
export async function signIn(email: string, password: string) {
  if (isDemoMode()) return (await demo()).signIn(email, password);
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
  if (isDemoMode()) return (await demo()).signUp(input);
  const { data, error } = await db().auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: window.location.origin,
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
  if (isDemoMode()) return (await demo()).signOutUser();
  const { error } = await db().auth.signOut();
  if (error) throw new Error(error.message);
}

// Announcements
export async function listAnnouncements() {
  if (isDemoMode()) return (await demo()).listAnnouncements();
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
  if (isDemoMode()) return (await demo()).createAnnouncement(input);
  done(await db().from("announcements").insert(input));
}
export async function deleteAnnouncement(id: string) {
  if (isDemoMode()) return (await demo()).deleteAnnouncement(id);
  done(await db().from("announcements").delete().eq("id", id));
}

// Duties
export async function listDuties() {
  if (isDemoMode()) return (await demo()).listDuties();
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
  if (isDemoMode()) return (await demo()).createDuty(input);
  done(await db().from("duties").insert(input));
}
export async function setDutyStatus(id: string, status: DutyStatus) {
  if (isDemoMode()) return (await demo()).setDutyStatus(id, status);
  done(await db().rpc("set_duty_status", { duty: id, new_status: status }));
}
export async function deleteDuty(id: string) {
  if (isDemoMode()) return (await demo()).deleteDuty(id);
  done(await db().from("duties").delete().eq("id", id));
}

// People
export async function listProfiles() {
  if (isDemoMode()) return (await demo()).listProfiles();
  return withRoles(
    rows<RawProfile>(await db().from("profiles").select(profileColumns).order("full_name")),
  );
}
export async function adminUpdateProfile(input: {
  target: string;
  role: Role;
  status: ProfileStatus;
  rank: string;
  showOnBoard: boolean;
}) {
  if (isDemoMode()) return (await demo()).adminUpdateProfile(input);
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
  if (isDemoMode()) return (await demo()).listAttendance(filter);
  let query = db().from("attendance").select("*");
  if (filter)
    query = query.eq("event_title", filter.event_title).eq("event_date", filter.event_date);
  return rows<AttendanceRow>(await query.order("event_date", { ascending: false }).limit(2000));
}
export async function saveAttendance(
  list: { event_title: string; event_date: string; member_id: string; status: AttendanceStatus }[],
) {
  if (isDemoMode()) return (await demo()).saveAttendance(list);
  if (!list.length) return;
  done(
    await db().from("attendance").upsert(list, { onConflict: "event_title,event_date,member_id" }),
  );
}

// Messages to the directors
export async function sendMessage(input: { topic: string | null; body: string }) {
  if (isDemoMode()) return (await demo()).sendMessage(input);
  done(await db().from("messages").insert(input));
}
export async function listMessages() {
  if (isDemoMode()) return (await demo()).listMessages();
  return rows<Message>(
    await db().from("messages").select("*").order("created_at", { ascending: false }).limit(200),
  );
}
export async function replyToMessage(id: string, reply: string) {
  if (isDemoMode()) return (await demo()).replyToMessage(id, reply);
  done(await db().rpc("reply_to_message", { message: id, reply_text: reply }));
}

/** Public board: name + rank only. The route falls back to club.ts when no backend is configured. */
export async function listPublicBoard() {
  if (isDemoMode()) return (await demo()).listPublicBoard();
  return rows<{ full_name: string; rank_title: string }>(
    await db().from("public_board").select("full_name, rank_title").order("rank_title"),
  );
}
