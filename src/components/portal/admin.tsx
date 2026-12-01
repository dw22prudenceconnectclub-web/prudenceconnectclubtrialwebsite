import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { useAuth } from "@/hooks/use-auth";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  adminUpdateProfile,
  listAttendance,
  listDuties,
  listMessages,
  listProfiles,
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

  const edit = (id: string, patch: Partial<Draft>) =>
    setDrafts((current) => ({
      ...current,
      [id]: { ...(current[id] ?? draftOf(data.find((p) => p.id === id)!)), ...patch },
    }));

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
