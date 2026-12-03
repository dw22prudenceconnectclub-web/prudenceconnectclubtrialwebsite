import { supabase } from "./supabase";
import type { SupabaseClient } from "@supabase/supabase-js";
import { askClubFn } from "./ask-club.functions";
import { documentExtension, documentProblem, type DocumentKind } from "./registration";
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
  PublicContact,
  DutyAttachment,
  DutyEvent,
  DutyStatus,
  HandoverCandidate,
  HealthCheck,
  MediaItem,
  MediaKind,
  Message,
  Profile,
  Role,
  ProfileStatus,
  SessionStatus,
  Urgency,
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
  section: string;
  phone: string;
  schoolBranch: string;
  isExternal: boolean;
  photo?: File | null;
  idCard?: File | null;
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
        section: input.section,
        phone: input.phone,
        school_branch: input.schoolBranch,
        is_external: input.isExternal ? "true" : "false",
      },
    },
  });
  if (error) throw new Error(error.message);
  // Uploads need a session. Without one (email confirmation required) the member adds them after signing in.
  let documentsUploaded = false;
  if (data.session && (input.photo || input.idCard)) {
    if (input.photo) await uploadMemberDocument("photo", input.photo);
    if (input.idCard) await uploadMemberDocument("id-card", input.idCard);
    documentsUploaded = true;
  }
  return { needsEmailConfirmation: data.session === null, documentsUploaded };
}
export async function signOutUser() {
  if (isDemoMode()) return (await demo()).signOutUser();
  const { error } = await db().auth.signOut();
  if (error) throw new Error(error.message);
}

// Password change (signed in). Demo mode has no real accounts, so it refuses instead of faking success.
const demoPasswordMessage = "Password changes are not available in the development demo.";

async function saveNewPassword(newPassword: string) {
  const client = db();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
  // If the old password was exposed, other sessions may belong to someone else: end them.
  const { error: otherError } = await client.auth.signOut({ scope: "others" });
  if (otherError) throw new Error(otherError.message);
}

/** Used while signed in: the current password is checked first so a borrowed, unlocked device cannot change it. */
export async function changePassword(currentPassword: string, newPassword: string) {
  if (isDemoMode()) throw new Error(demoPasswordMessage);
  const client = db();
  const { data, error: userError } = await client.auth.getUser();
  if (userError) throw new Error(userError.message);
  const email = data.user?.email;
  if (!email) throw new Error("You need to be signed in to change your password.");
  const { error: verifyError } = await client.auth.signInWithPassword({
    email,
    password: currentPassword,
  });
  if (verifyError) throw new Error("Your current password is not correct.");
  await saveNewPassword(newPassword);
}

/** Member-only club assistant. Sends the question and the member's session token; returns the answer text. */
export async function askClub(question: string) {
  if (isDemoMode()) throw new Error("The club assistant is not available in the development demo.");
  const { data, error } = await db().auth.getSession();
  if (error) throw new Error(error.message);
  const token = data.session?.access_token;
  if (!token) throw new Error("Please sign in again to use the assistant.");
  const result = await askClubFn({
    data: { question },
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!result.ok) throw new Error(result.message);
  return result.answer;
}

// Private member documents (formal photo and ID card). Only the member and staff can open them.
export async function uploadMemberDocument(kind: DocumentKind, file: File) {
  if (isDemoMode()) throw new Error("Uploads are not available in the development demo.");
  const problem = documentProblem(file, kind);
  if (problem) throw new Error(problem);
  const client = db();
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) throw new Error("Please sign in to upload documents.");
  const path = `${auth.user.id}/${kind}-${Date.now()}.${documentExtension(file.type)}`;
  const { error: uploadError } = await client.storage
    .from("member-docs")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(uploadError.message);
  const { error } = await client.rpc("set_own_documents", {
    new_id_card_path: kind === "id-card" ? path : "",
    new_photo_path: kind === "photo" ? path : "",
  });
  if (error) throw new Error(error.message);
  return path;
}

/** Short-lived link to a stored document, for the member or for staff reviewing an application. */
export async function getDocumentUrl(path: string) {
  if (isDemoMode() || !path) return "";
  const { data, error } = await db().storage.from("member-docs").createSignedUrl(path, 300);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

/** Admin: feature (or stop featuring) an approved member in the public contact popup. */
export async function setContactFeatured(target: string, featured: boolean) {
  if (isDemoMode()) throw new Error("Contact popup is not available in the development demo.");
  done(await db().rpc("admin_set_contact", { target, featured }));
}

export async function listPublicContacts(): Promise<PublicContact[]> {
  if (isDemoMode()) return [];
  const client = db();
  const { data, error } = await client.rpc("public_contacts");
  if (error) throw new Error(error.message);
  return Promise.all(
    (data ?? []).map(async (row) => {
      let photo_url = "";
      if (row.photo_path) {
        const signed = await client.storage
          .from("member-docs")
          .createSignedUrl(row.photo_path, 3600);
        photo_url = signed.data?.signedUrl ?? "";
      }
      return {
        id: row.id,
        full_name: row.full_name,
        rank_title: row.rank_title,
        email: row.email,
        phone: row.phone,
        photo_url,
      };
    }),
  );
}

// Admin-editable website text. Keys the site does not use are ignored.
export async function listSiteContent(): Promise<Record<string, string>> {
  if (isDemoMode()) return {};
  const { data, error } = await db().from("site_content").select("key, value");
  if (error) throw new Error(error.message);
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
}

export async function saveSiteContent(key: string, value: string) {
  if (isDemoMode()) throw new Error("Site editing is not available in the development demo.");
  done(
    await db()
      .from("site_content")
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" }),
  );
}

export async function deleteSiteContent(key: string) {
  if (isDemoMode()) throw new Error("Site editing is not available in the development demo.");
  done(await db().from("site_content").delete().eq("key", key));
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
export async function updateAnnouncement(
  id: string,
  input: { title: string; body: string; category: AnnouncementCategory },
) {
  if (isDemoMode()) return (await demo()).updateAnnouncement(id, input);
  done(await db().from("announcements").update(input).eq("id", id));
}

// Duties
export async function listDuties() {
  if (isDemoMode()) return (await demo()).listDuties();
  return rows<Duty>(
    await db().from("duties").select("*").order("created_at", { ascending: false }).limit(200),
  );
}
export type DutyInput = {
  title: string;
  details: string;
  assignee_id: string;
  due_date: string | null;
  due_time: string | null;
  urgency: Urgency;
};
/** Returns the new duty id so attachments can be added straight away. */
export async function createDuty(input: DutyInput): Promise<string> {
  if (isDemoMode()) return (await demo()).createDuty(input);
  const { data, error } = await loose().from("duties").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}
export async function updateDuty(id: string, input: Omit<DutyInput, "assignee_id">) {
  if (isDemoMode()) return (await demo()).updateDuty(id, input);
  done(await loose().from("duties").update(input).eq("id", id));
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
/** Members may change only their own name and grade; rank, role and approval stay admin-only. */
export async function updateOwnProfile(input: { full_name: string; grade: string }) {
  if (isDemoMode()) return (await demo()).updateOwnProfile(input);
  done(
    await db().rpc("update_own_profile", {
      new_full_name: input.full_name.trim(),
      new_grade: input.grade.trim(),
    }),
  );
}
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

// ---------------------------------------------------------------------------------------------
// Portal v2. These tables arrived after the generated Supabase types, so they use an untyped client
// handle. Row shapes are declared in portal-types.ts and every write is re-checked by RLS/RPCs.
// ---------------------------------------------------------------------------------------------
function loose() {
  return db() as unknown as SupabaseClient;
}

// Messages: a sender may edit or withdraw while unanswered; staff may remove any message.
export async function updateMessage(id: string, input: { topic: string | null; body: string }) {
  if (isDemoMode()) return (await demo()).updateMessage(id, input);
  done(await loose().from("messages").update(input).eq("id", id));
}
export async function deleteMessage(id: string) {
  if (isDemoMode()) return (await demo()).deleteMessage(id);
  done(await loose().from("messages").delete().eq("id", id));
}

// Duty attachments (https links only)
export async function listDutyAttachments() {
  if (isDemoMode()) return (await demo()).listDutyAttachments();
  return rows<DutyAttachment>(
    await loose().from("duty_attachments").select("*").order("created_at").limit(500),
  );
}
export async function addDutyAttachment(input: {
  duty_id: string;
  kind: AttachmentKind;
  label: string;
  url: string;
}) {
  if (isDemoMode()) return (await demo()).addDutyAttachment(input);
  done(await loose().from("duty_attachments").insert(input));
}
export async function updateDutyAttachment(
  id: string,
  input: { kind: AttachmentKind; label: string; url: string },
) {
  if (isDemoMode()) return (await demo()).updateDutyAttachment(id, input);
  done(await loose().from("duty_attachments").update(input).eq("id", id));
}
export async function removeDutyAttachment(id: string) {
  if (isDemoMode()) return (await demo()).removeDutyAttachment(id);
  done(await loose().from("duty_attachments").delete().eq("id", id));
}

// Duty handover ("cancellation"): reason required, another approved member selected.
export async function listHandoverCandidates() {
  if (isDemoMode()) return (await demo()).listHandoverCandidates();
  const result = await loose().rpc("duty_handover_candidates");
  if (result.error) throw new Error(result.error.message);
  return (result.data ?? []) as HandoverCandidate[];
}
export async function handOverDuty(id: string, newAssignee: string, reason: string) {
  if (isDemoMode()) return (await demo()).handOverDuty(id, newAssignee, reason);
  done(
    await loose().rpc("hand_over_duty", {
      duty: id,
      new_assignee: newAssignee,
      reason_text: reason,
    }),
  );
}
export async function listDutyEvents() {
  if (isDemoMode()) return (await demo()).listDutyEvents();
  return rows<DutyEvent>(
    await loose()
      .from("duty_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
  );
}

// Sessions
export async function listSessions() {
  if (isDemoMode()) return (await demo()).listSessions();
  return rows<ClubSession>(
    await loose()
      .from("sessions")
      .select("*")
      .order("session_date", { ascending: false })
      .limit(200),
  );
}
export async function createSession(input: {
  title: string;
  session_date: string;
  status: SessionStatus;
  note: string;
}) {
  if (isDemoMode()) return (await demo()).createSession(input);
  done(await loose().from("sessions").insert(input));
}
export async function updateSession(
  id: string,
  input: { title: string; session_date: string; status: SessionStatus; note: string },
) {
  if (isDemoMode()) return (await demo()).updateSession(id, input);
  done(await loose().from("sessions").update(input).eq("id", id));
}
export async function deleteSession(id: string) {
  if (isDemoMode()) return (await demo()).deleteSession(id);
  done(await loose().from("sessions").delete().eq("id", id));
}

// Bug reports: any approved user files one; admins triage.
export async function submitBugReport(input: { title: string; details: string; page: string }) {
  if (isDemoMode()) return (await demo()).submitBugReport(input);
  done(await loose().from("bug_reports").insert(input));
}
export async function listBugReports() {
  if (isDemoMode()) return (await demo()).listBugReports();
  return rows<BugReport>(
    await loose()
      .from("bug_reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
  );
}
export async function setBugStatus(id: string, status: BugStatus) {
  if (isDemoMode()) return (await demo()).setBugStatus(id, status);
  done(await loose().from("bug_reports").update({ status }).eq("id", id));
}
export async function deleteBugReport(id: string) {
  if (isDemoMode()) return (await demo()).deleteBugReport(id);
  done(await loose().from("bug_reports").delete().eq("id", id));
}

// Media (videos and reels) managed from the admin portal. The public site reads published items only.
export async function listPublishedMedia() {
  if (isDemoMode()) return (await demo()).listPublishedMedia();
  return rows<MediaItem>(
    await loose()
      .from("media_items")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(100),
  );
}
export async function listAllMedia() {
  if (isDemoMode()) return (await demo()).listAllMedia();
  return rows<MediaItem>(
    await loose()
      .from("media_items")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
  );
}
export type MediaInput = {
  title: string;
  kind: MediaKind;
  url: string;
  thumbnail_url: string | null;
  published: boolean;
};
export async function createMedia(input: MediaInput) {
  if (isDemoMode()) return (await demo()).createMedia(input);
  done(await loose().from("media_items").insert(input));
}
export async function updateMedia(id: string, input: MediaInput) {
  if (isDemoMode()) return (await demo()).updateMedia(id, input);
  done(await loose().from("media_items").update(input).eq("id", id));
}
export async function deleteMedia(id: string) {
  if (isDemoMode()) return (await demo()).deleteMedia(id);
  done(await loose().from("media_items").delete().eq("id", id));
}

/**
 * Website health, measured honestly: one lightweight read per table from this browser, with timing.
 * It proves the backend is reachable and the signed-in role can read each table. It is not uptime
 * monitoring and says nothing about the public hosting.
 */
export async function getWebsiteHealth(): Promise<HealthCheck[]> {
  if (isDemoMode()) return (await demo()).getWebsiteHealth();
  const client = loose();
  const tables = [
    "profiles",
    "announcements",
    "duties",
    "attendance",
    "messages",
    "sessions",
    "bug_reports",
  ];
  return Promise.all(
    tables.map(async (name): Promise<HealthCheck> => {
      const start = performance.now();
      const { error } = await client.from(name).select("*", { count: "exact", head: true });
      return {
        name,
        ok: !error,
        ms: Math.round(performance.now() - start),
        error: error?.message ?? "",
      };
    }),
  );
}
