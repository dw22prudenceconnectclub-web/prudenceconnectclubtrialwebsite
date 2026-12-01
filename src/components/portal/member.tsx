import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { AttachmentLinks, HandoverForm, UrgencyBadge } from "./duties";
import { useAuth } from "@/hooks/use-auth";
import { useAction, useLoad } from "@/hooks/use-load";
import { attendanceCsv } from "@/data/portal";
import {
  deleteMessage,
  listAnnouncements,
  listAttendance,
  listBugReports,
  listDutyAttachments,
  listDutyEvents,
  listDuties,
  listMessages,
  listSessions,
  sendMessage,
  setDutyStatus,
  submitBugReport,
  updateMessage,
  updateOwnProfile,
} from "@/lib/portal-api";
import {
  bugStatuses,
  categoryLabels,
  dutyGroupOf,
  dutyGroups,
  dutyStatuses,
  formatDay,
  formatStamp,
  formatTime,
  labelFor,
  roleLabels,
  sessionStatuses,
  sortDuties,
  type AnnouncementCategory,
  type Duty,
  type DutyAttachment,
  type DutyEvent,
  type DutyStatus,
} from "@/lib/portal-types";

export function ProfileCard() {
  const { profile, email, refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  if (!profile) return null;
  const rows: [string, string][] = [
    ["Name", profile.full_name],
    ["Grade", profile.grade || "—"],
    ["Rank", profile.rank_title || roleLabels[profile.role]],
    ["Email", email ?? "—"],
  ];
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const ok = await run(async () => {
      await updateOwnProfile({
        full_name: String(form.get("full_name") ?? ""),
        grade: String(form.get("grade") ?? ""),
      });
      await refresh();
    });
    if (ok) {
      setEditing(false);
      setSaved(true);
    }
  }
  return (
    <Panel title="My profile">
      {editing ? (
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
          <label className="grid gap-1 text-sm">
            Name
            <input
              name="full_name"
              defaultValue={profile.full_name}
              required
              minLength={2}
              maxLength={80}
              className={fieldClass}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Grade
            <input
              name="grade"
              defaultValue={profile.grade}
              required
              maxLength={20}
              className={fieldClass}
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" variant="gold" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(false)}
              disabled={busy}
            >
              Cancel
            </Button>
          </div>
          <ErrorLine message={error} />
        </form>
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-4">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-1 break-words text-sm">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
              Edit name and grade
            </Button>
            {saved && (
              <span className="text-sm text-muted-foreground" role="status">
                Profile saved.
              </span>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}

export function AnnouncementsPanel() {
  const { data, loading, error } = useLoad(listAnnouncements, []);
  const [tab, setTab] = useState<"all" | AnnouncementCategory>("all");
  const shown = tab === "all" ? data : data.filter((a) => a.category === tab);
  const tabs: ("all" | AnnouncementCategory)[] = ["all", "session", "event", "general"];
  return (
    <Panel title="Announcements">
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full border px-3 py-1 text-xs ${tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}
          >
            {t === "all" ? "All" : categoryLabels[t]}
          </button>
        ))}
      </div>
      <ErrorLine message={error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : shown.length === 0 ? (
        <Empty>Nothing posted here yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {shown.map((a) => (
            <li key={a.id} className="rounded-lg border border-border p-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-medium">{a.title}</h3>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {categoryLabels[a.category]} · {formatStamp(a.created_at)}
                  {a.updated_at ? " · edited" : ""}
                </span>
              </div>
              {a.body && (
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{a.body}</p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">— {a.author_name || "Directors"}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

type DutyData = { duties: Duty[]; attachments: DutyAttachment[]; events: DutyEvent[] };
const noDuties: DutyData = { duties: [], attachments: [], events: [] };

export function DutiesPanel() {
  const { userId } = useAuth();
  const { data, loading, error, reload } = useLoad<DutyData>(async () => {
    const [duties, attachments, events] = await Promise.all([
      listDuties(),
      listDutyAttachments(),
      listDutyEvents(),
    ]);
    return { duties, attachments, events };
  }, noDuties);
  const action = useAction();
  const [handing, setHanding] = useState<string | null>(null);
  const change = (id: string, status: DutyStatus) =>
    void action.run(async () => {
      await setDutyStatus(id, status);
      await reload();
    });

  return (
    <Panel
      title="My duties"
      note="Update the status as your work progresses; directors see the change. If you cannot do a duty, hand it to another member with a reason."
    >
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : data.duties.length === 0 ? (
        <Empty>No duties assigned to you.</Empty>
      ) : (
        <div className="grid gap-6">
          {dutyGroups.map((group) => {
            const items = sortDuties(
              data.duties.filter((duty) => dutyGroupOf(duty.status) === group.value),
            );
            if (!items.length) return null;
            return (
              <section key={group.value} aria-label={`${group.label} duties`}>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {group.label} ({items.length})
                </h3>
                <ul className="grid gap-3">
                  {items.map((d) => {
                    const received = data.events.find(
                      (event) => event.duty_id === d.id && event.to_user === userId,
                    );
                    return (
                      <li key={d.id} className="rounded-lg border border-border p-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h4 className="flex flex-wrap items-center gap-2 text-sm font-medium">
                              {d.title} <UrgencyBadge urgency={d.urgency} />
                            </h4>
                            {d.details && (
                              <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                                {d.details}
                              </p>
                            )}
                            {(d.due_date || d.due_time) && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Due {d.due_date ? formatDay(d.due_date) : ""}
                                {d.due_time ? ` at ${formatTime(d.due_time)}` : ""}
                              </p>
                            )}
                            {received && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Handed over to you. Reason: {received.reason}
                              </p>
                            )}
                            <AttachmentLinks
                              items={data.attachments.filter((a) => a.duty_id === d.id)}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Status for ${d.title}`}
                              className={`${fieldClass} w-auto`}
                              value={d.status}
                              disabled={action.busy}
                              onChange={(e) => change(d.id, e.target.value as DutyStatus)}
                            >
                              {dutyStatuses.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                            {d.status !== "completed" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setHanding(handing === d.id ? null : d.id)}
                              >
                                Can’t do this?
                              </Button>
                            )}
                          </div>
                        </div>
                        {handing === d.id && (
                          <HandoverForm
                            dutyId={d.id}
                            onCancel={() => setHanding(null)}
                            onDone={async () => {
                              setHanding(null);
                              await reload();
                            }}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

export function SessionsPanel() {
  const { data, loading, error } = useLoad(
    async () => {
      const [sessions, attendance] = await Promise.all([listSessions(), listAttendance()]);
      return { sessions, attendance };
    },
    { sessions: [], attendance: [] },
  );
  return (
    <Panel
      title="Sessions"
      note="Status of each club session, and your attendance once a director has marked it."
    >
      <ErrorLine message={error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : data.sessions.length === 0 ? (
        <Empty>No sessions have been scheduled yet.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2">Session</th>
                <th>Date</th>
                <th>Status</th>
                <th>My attendance</th>
              </tr>
            </thead>
            <tbody>
              {data.sessions.map((session) => {
                const mine = data.attendance.find(
                  (row) =>
                    row.event_title === session.title && row.event_date === session.session_date,
                );
                return (
                  <tr key={session.id} className="border-t border-border align-top">
                    <td className="py-2">
                      {session.title}
                      {session.note && (
                        <span className="block text-xs text-muted-foreground">{session.note}</span>
                      )}
                    </td>
                    <td>{formatDay(session.session_date)}</td>
                    <td>{labelFor(sessionStatuses, session.status)}</td>
                    <td className="capitalize">{mine ? mine.status : "—"}</td>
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

export function AttendancePanel() {
  const { data, loading, error } = useLoad(() => listAttendance(), []);
  const download = () => {
    const csv = attendanceCsv(
      data.map((r) => ({ title: r.event_title, date: r.event_date, status: r.status })),
    );
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-attendance.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Panel title="My attendance" note="Marked by directors after each session or event.">
      <ErrorLine message={error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : data.length === 0 ? (
        <Empty>No attendance recorded yet.</Empty>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Event</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr
                    key={`${r.event_title}|${r.event_date}|${r.member_id}`}
                    className="border-t border-border"
                  >
                    <td className="py-2">{r.event_title}</td>
                    <td>{formatDay(r.event_date)}</td>
                    <td className="capitalize">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button className="mt-4" size="sm" variant="outline" onClick={download}>
            <Download /> Download CSV
          </Button>
        </>
      )}
    </Panel>
  );
}

export function ContactDirectorsPanel() {
  const { data, loading, error, reload } = useLoad(listMessages, []);
  const action = useAction();
  const [editing, setEditing] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const topic = String(values.get("topic") ?? "").trim();
    void action.run(async () => {
      await sendMessage({ topic: topic || null, body: String(values.get("body") ?? "").trim() });
      form.reset();
      await reload();
    });
  };
  const saveEdit = (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const topic = String(values.get("topic") ?? "").trim();
    void action.run(async () => {
      await updateMessage(id, {
        topic: topic || null,
        body: String(values.get("body") ?? "").trim(),
      });
      setEditing(null);
      await reload();
    });
  };
  return (
    <Panel
      title="Message the directors"
      note="Goes straight to the director portal. Replies appear below. You can edit or withdraw a message until it is answered."
    >
      <form onSubmit={submit} className="grid gap-3">
        <input className={fieldClass} name="topic" placeholder="Topic (optional)" maxLength={80} />
        <textarea
          className={fieldClass}
          name="body"
          placeholder="Your message"
          required
          minLength={1}
          maxLength={2000}
          rows={3}
        />
        <ErrorLine message={action.error} />
        <Button type="submit" variant="gold" disabled={action.busy}>
          {action.busy ? "Sending…" : "Send to directors"}
        </Button>
      </form>
      <ErrorLine message={error} />
      {!loading && data.length > 0 && (
        <ul className="mt-5 grid gap-3">
          {data.map((m) => (
            <li key={m.id} className="rounded-lg border border-border p-3 text-sm">
              <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                <span>{m.topic || "General"}</span>
                <span>
                  {formatStamp(m.created_at)} · {m.status === "answered" ? "Answered" : "Open"}
                </span>
              </div>
              {editing === m.id ? (
                <form onSubmit={(e) => saveEdit(e, m.id)} className="mt-2 grid gap-2">
                  <input
                    className={fieldClass}
                    name="topic"
                    defaultValue={m.topic ?? ""}
                    maxLength={80}
                    aria-label="Topic"
                  />
                  <textarea
                    className={fieldClass}
                    name="body"
                    defaultValue={m.body}
                    required
                    maxLength={2000}
                    rows={3}
                    aria-label="Message"
                  />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" variant="gold" disabled={action.busy}>
                      Save
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
              )}
              {m.reply && (
                <p className="mt-2 whitespace-pre-wrap border-l-2 border-primary pl-3 text-muted-foreground">
                  <span className="block text-xs">{m.replied_by_name || "Director"}</span>
                  {m.reply}
                </p>
              )}
              {m.status === "open" && editing !== m.id && (
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(m.id)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={action.busy}
                    onClick={() =>
                      void action.run(async () => {
                        await deleteMessage(m.id);
                        await reload();
                      })
                    }
                  >
                    Withdraw
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function BugReportPanel() {
  const { data, loading, error, reload } = useLoad(listBugReports, []);
  const action = useAction();
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    setSent(false);
    void action.run(async () => {
      await submitBugReport({
        title: String(values.get("title") ?? "").trim(),
        details: String(values.get("details") ?? "").trim(),
        page: window.location.pathname,
      });
      form.reset();
      setSent(true);
      await reload();
    });
  };
  return (
    <Panel
      title="Report a problem"
      note="Something broken on the website or portal? The admins see this. Please do not include passwords or other people’s personal details."
    >
      <form onSubmit={submit} className="grid gap-3">
        <input
          className={fieldClass}
          name="title"
          placeholder="What went wrong?"
          required
          maxLength={120}
        />
        <textarea
          className={fieldClass}
          name="details"
          placeholder="Steps to reproduce (optional)"
          maxLength={2000}
          rows={3}
        />
        <ErrorLine message={action.error} />
        {sent && !action.error && (
          <p role="status" className="text-sm text-muted-foreground">
            Report saved. Thank you.
          </p>
        )}
        <Button type="submit" variant="gold" disabled={action.busy}>
          {action.busy ? "Sending…" : "Send report"}
        </Button>
      </form>
      <ErrorLine message={error} />
      {!loading && data.length > 0 && (
        <ul className="mt-5 grid gap-2">
          {data.map((bug) => (
            <li
              key={bug.id}
              className="flex flex-wrap justify-between gap-2 rounded-lg border border-border p-3 text-sm"
            >
              <span>{bug.title}</span>
              <span className="text-xs text-muted-foreground">
                {labelFor(bugStatuses, bug.status)} · {formatStamp(bug.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
