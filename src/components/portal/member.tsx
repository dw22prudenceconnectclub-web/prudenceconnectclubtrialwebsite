import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { useAuth } from "@/hooks/use-auth";
import { useAction, useLoad } from "@/hooks/use-load";
import { attendanceCsv } from "@/data/portal";
import {
  listAnnouncements,
  listAttendance,
  listDuties,
  listMessages,
  sendMessage,
  setDutyStatus,
} from "@/lib/portal-api";
import {
  categoryLabels,
  dutyStatuses,
  formatDay,
  formatStamp,
  roleLabels,
  type AnnouncementCategory,
  type DutyStatus,
} from "@/lib/portal-types";

export function ProfileCard() {
  const { profile, email } = useAuth();
  if (!profile) return null;
  const rows: [string, string][] = [
    ["Name", profile.full_name],
    ["Grade", profile.grade || "—"],
    ["Rank", profile.rank_title || roleLabels[profile.role]],
    ["Email", email ?? "—"],
  ];
  return (
    <Panel title="My profile">
      <dl className="grid gap-4 sm:grid-cols-4">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
            <dd className="mt-1 break-words text-sm">{v}</dd>
          </div>
        ))}
      </dl>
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

export function DutiesPanel() {
  const { data, loading, error, reload } = useLoad(listDuties, []);
  const action = useAction();
  const change = (id: string, status: DutyStatus) =>
    void action.run(async () => {
      await setDutyStatus(id, status);
      await reload();
    });
  return (
    <Panel
      title="My duties"
      note="Update the status as your work progresses; directors see the change."
    >
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading…</Empty>
      ) : data.length === 0 ? (
        <Empty>No duties assigned to you.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <h3 className="text-sm font-medium">{d.title}</h3>
                {d.details && <p className="text-sm text-muted-foreground">{d.details}</p>}
                {d.due_date && (
                  <p className="text-xs text-muted-foreground">Due {formatDay(d.due_date)}</p>
                )}
              </div>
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
            </li>
          ))}
        </ul>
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
                  <tr key={`${r.event_title}${r.event_date}`} className="border-t border-border">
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
  return (
    <Panel
      title="Message the directors"
      note="Goes straight to the director portal. Replies appear below."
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
              <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
              {m.reply && (
                <p className="mt-2 whitespace-pre-wrap border-l-2 border-primary pl-3 text-muted-foreground">
                  <span className="block text-xs">{m.replied_by_name || "Director"}</span>
                  {m.reply}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
