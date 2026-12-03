import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { DocumentLink } from "./documents";
import { memberStats } from "@/lib/member-stats";
import { siteTextFields, type SiteTextField } from "@/data/site-text";
import { siteContentKey } from "@/hooks/use-site-text";
import { useAuth } from "@/hooks/use-auth";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  adminUpdateProfile,
  deleteSiteContent,
  listAttendance,
  listDuties,
  listMessages,
  listProfiles,
  listSiteContent,
  saveSiteContent,
  setContactFeatured,
} from "@/lib/portal-api";
import {
  roleLabels,
  type AttendanceRow,
  type Duty,
  type Message,
  type Profile,
  type ProfileStatus,
  type Role,
} from "@/lib/portal-types";

const roles: Role[] = ["member", "director", "admin"];
const statuses: ProfileStatus[] = ["pending", "approved", "rejected"];

type Draft = { role: Role; status: ProfileStatus; rank: string; showOnBoard: boolean };
type Overview = {
  profiles: Profile[];
  messages: Message[];
  duties: Duty[];
  attendance: AttendanceRow[];
};

function draftOf(profile: Profile): Draft {
  return {
    role: profile.role,
    status: profile.status,
    rank: profile.rank_title,
    showOnBoard: profile.show_on_board,
  };
}

export function OverviewPanel() {
  const { data, loading, error } = useLoad<Overview>(
    async () => {
      const [profiles, messages, duties, attendance] = await Promise.all([
        listProfiles(),
        listMessages(),
        listDuties(),
        listAttendance(),
      ]);
      return { profiles, messages, duties, attendance };
    },
    { profiles: [], messages: [], duties: [], attendance: [] },
  );
  const pending = data.profiles.filter((p) => p.status === "pending").length;
  const approved = data.profiles.filter((p) => p.status === "approved").length;
  const onBoard = data.profiles.filter((p) => p.show_on_board && p.status === "approved").length;
  const openMessages = data.messages.filter((m) => m.status === "open").length;
  const cards = [
    ["Pending approvals", pending],
    ["Approved people", approved],
    ["On public board", onBoard],
    ["Open messages", openMessages],
    ["Active duties", data.duties.filter((d) => d.status !== "completed").length],
    ["Attendance records", data.attendance.length],
  ] as const;

  return (
    <Panel title="Overview" note="Counts come from the same records shown in the tables below.">
      <ErrorLine message={error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {cards.map(([label, value]) => (
            <div key={label} className="glass-inset p-4">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Panel>
  );
}

export function ApprovalsPanel() {
  const { data, loading, error, reload } = useLoad(listProfiles, []);
  const action = useAction();
  const pending = data.filter((profile) => profile.status === "pending");
  const decide = (profile: Profile, status: ProfileStatus) =>
    void action.run(async () => {
      await adminUpdateProfile({
        target: profile.id,
        role: profile.role,
        status,
        rank: profile.rank_title || "Member",
        showOnBoard: profile.show_on_board,
      });
      await reload();
    });

  return (
    <Panel
      title="Sign-up approvals"
      note="New accounts always start as pending members. Approve them here; set rank and role in People."
    >
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading requests…</Empty>
      ) : pending.length === 0 ? (
        <Empty>No requests are waiting.</Empty>
      ) : (
        <ul className="grid gap-3">
          {pending.map((profile) => (
            <li
              key={profile.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <h3 className="text-sm font-medium">{profile.full_name}</h3>
                <p className="text-xs text-muted-foreground">
                  Grade {profile.grade || "—"}
                  {profile.section ? ` ${profile.section}` : ""} ·{" "}
                  {profile.school_branch || "Branch not given"} · {profile.phone || "No phone"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <DocumentLink path={profile.photo_path} label="Photo" />
                  <DocumentLink path={profile.id_card_path} label="ID card" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="gold"
                  disabled={action.busy}
                  onClick={() => decide(profile, "approved")}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() => decide(profile, "rejected")}
                >
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function PeoplePanel() {
  const { userId } = useAuth();
  const { data, loading, error, reload } = useLoad(listProfiles, []);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const action = useAction();

  useEffect(() => {
    setDrafts(Object.fromEntries(data.map((profile) => [profile.id, draftOf(profile)])));
  }, [data]);

  const edit = (id: string, patch: Partial<Draft>) => {
    const profile = data.find((p) => p.id === id);
    if (!profile) return;
    setDrafts((current) => ({
      ...current,
      [id]: { ...(current[id] ?? draftOf(profile)), ...patch },
    }));
  };

  const save = (profile: Profile) => {
    const draft = drafts[profile.id] ?? draftOf(profile);
    void action.run(async () => {
      await adminUpdateProfile({
        target: profile.id,
        role: draft.role,
        status: draft.status,
        rank: draft.rank.trim(),
        showOnBoard: draft.showOnBoard,
      });
      await reload();
    });
  };

  return (
    <Panel
      title="People and ranks"
      note="Role and approval are server-enforced. The public board shows only name and rank for approved people you opt in."
    >
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading people…</Empty>
      ) : data.length === 0 ? (
        <Empty>No people yet.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2">Name</th>
                <th>Grade</th>
                <th>Contact</th>
                <th>Documents</th>
                <th>Public contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Rank</th>
                <th>Public board</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((profile) => {
                const draft = drafts[profile.id] ?? draftOf(profile);
                const self = profile.id === userId;
                return (
                  <tr key={profile.id} className="border-t border-border align-top">
                    <td className="py-3">
                      {profile.full_name}
                      {self && <span className="block text-xs text-muted-foreground">You</span>}
                    </td>
                    <td>
                      {profile.grade || "—"}
                      {profile.section ? ` ${profile.section}` : ""}
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {profile.phone || "—"}
                      <br />
                      {profile.school_branch || "—"}
                    </td>
                    <td>
                      <div className="grid gap-1">
                        <DocumentLink path={profile.photo_path} label="Photo" />
                        <DocumentLink path={profile.id_card_path} label="ID card" />
                      </div>
                    </td>
                    <td>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={profile.is_contact}
                          disabled={profile.status !== "approved" || action.busy}
                          onChange={(e) =>
                            void action.run(async () => {
                              await setContactFeatured(profile.id, e.target.checked);
                              await reload();
                            })
                          }
                        />
                        Show in popup
                      </label>
                    </td>
                    <td>
                      <select
                        aria-label={`Role for ${profile.full_name}`}
                        className={fieldClass}
                        value={draft.role}
                        disabled={self || action.busy}
                        onChange={(e) => edit(profile.id, { role: e.target.value as Role })}
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabels[role]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${profile.full_name}`}
                        className={fieldClass}
                        value={draft.status}
                        disabled={self || action.busy}
                        onChange={(e) =>
                          edit(profile.id, { status: e.target.value as ProfileStatus })
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status[0]?.toUpperCase()}
                            {status.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        aria-label={`Rank for ${profile.full_name}`}
                        className={fieldClass}
                        value={draft.rank}
                        maxLength={60}
                        onChange={(e) => edit(profile.id, { rank: e.target.value })}
                      />
                    </td>
                    <td className="text-center">
                      <input
                        type="checkbox"
                        aria-label={`Show ${profile.full_name} on the public board`}
                        checked={draft.showOnBoard}
                        disabled={action.busy}
                        onChange={(e) => edit(profile.id, { showOnBoard: e.target.checked })}
                      />
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="gold"
                        disabled={action.busy}
                        onClick={() => save(profile)}
                      >
                        Save
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

type MemberOverview = { profiles: Profile[]; attendance: AttendanceRow[]; messages: Message[] };

/** One table for the admin: every approved member with grade, attendance totals and help requests. */
export function MembersOverviewPanel() {
  const { data, loading, error } = useLoad<MemberOverview>(
    async () => {
      const [profiles, attendance, messages] = await Promise.all([
        listProfiles(),
        listAttendance(),
        listMessages(),
      ]);
      return { profiles, attendance, messages };
    },
    { profiles: [], attendance: [], messages: [] },
  );
  const stats = memberStats(data.profiles, data.attendance, data.messages);

  return (
    <Panel
      title="Members overview"
      note="Every approved member with grade, attendance totals and help requests."
    >
      <ErrorLine message={error} />
      {loading ? (
        <Empty>Loading members…</Empty>
      ) : stats.length === 0 ? (
        <Empty>No approved members yet.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2">Name</th>
                <th>Grade</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Excused</th>
                <th>Attendance</th>
                <th>Help requests</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row) => (
                <tr key={row.profile.id} className="border-t border-border">
                  <td className="py-2">{row.profile.full_name}</td>
                  <td>
                    {row.profile.grade || "—"}
                    {row.profile.section ? ` ${row.profile.section}` : ""}
                  </td>
                  <td>{row.present}</td>
                  <td>{row.absent}</td>
                  <td>{row.excused}</td>
                  <td>{row.rate === null ? "—" : `${row.rate}%`}</td>
                  <td>
                    {row.totalRequests === 0
                      ? "—"
                      : `${row.openRequests} open of ${row.totalRequests}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

/** Admin editor for the website text listed in data/site-text.ts. Saved text replaces the built-in text. */
export function SiteTextPanel() {
  const queryClient = useQueryClient();
  const { data, loading, error, reload } = useLoad<Record<string, string>>(listSiteContent, {});
  const action = useAction();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setDrafts(
      Object.fromEntries(
        siteTextFields.map((field) => [field.key, data[field.key] ?? field.fallback]),
      ),
    );
  }, [data]);

  const refreshSite = async () => {
    await reload();
    await queryClient.invalidateQueries({ queryKey: siteContentKey });
  };
  const save = (field: SiteTextField) =>
    void action.run(async () => {
      const value = (drafts[field.key] ?? "").trim();
      if (!value || value === field.fallback) await deleteSiteContent(field.key);
      else await saveSiteContent(field.key, value);
      await refreshSite();
    });
  const reset = (field: SiteTextField) =>
    void action.run(async () => {
      await deleteSiteContent(field.key);
      await refreshSite();
    });

  return (
    <Panel
      title="Website text"
      note="Change wording on the public site. Reset brings back the original text."
    >
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : (
        <div className="grid max-w-2xl gap-4">
          {siteTextFields.map((field) => (
            <div key={field.key} className="grid gap-1.5">
              <label className="text-sm font-medium" htmlFor={`text-${field.key}`}>
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  id={`text-${field.key}`}
                  className={fieldClass}
                  rows={3}
                  maxLength={4000}
                  value={drafts[field.key] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [field.key]: e.target.value }))}
                />
              ) : (
                <input
                  id={`text-${field.key}`}
                  className={fieldClass}
                  maxLength={200}
                  value={drafts[field.key] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [field.key]: e.target.value }))}
                />
              )}
              <div className="flex gap-2">
                <Button size="sm" variant="gold" disabled={action.busy} onClick={() => save(field)}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={action.busy || data[field.key] === undefined}
                  onClick={() => reset(field)}
                >
                  Reset
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
