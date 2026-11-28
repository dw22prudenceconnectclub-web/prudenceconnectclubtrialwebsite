import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { AttachmentEditor, AttachmentLinks, HandoverForm, UrgencyBadge } from "./duties";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  createAnnouncement,
  createDuty,
  createSession,
  deleteAnnouncement,
  deleteDuty,
  deleteSession,
  listAnnouncements,
  listDutyAttachments,
  listDutyEvents,
  listDuties,
  listProfiles,
  listSessions,
  setDutyStatus,
  updateAnnouncement,
  updateDuty,
  updateSession,
} from "@/lib/portal-api";
import {
  byRank,
  categoryLabels,
  dutyStatuses,
  formatDay,
  formatStamp,
  formatTime,
  sessionStatuses,
  sortDuties,
  urgencies,
  type Announcement,
  type AnnouncementCategory,
  type ClubSession,
  type Duty,
  type DutyAttachment,
  type DutyEvent,
  type DutyStatus,
  type Profile,
  type SessionStatus,
  type Urgency,
} from "@/lib/portal-types";

const categories: AnnouncementCategory[] = ["session", "event", "general"];
const text = (values: FormData, name: string) => String(values.get(name) ?? "").trim();

function Chip({ children }: { children: string }) {
  return <span className="chip-glass">{children}</span>;
}

/* ------------------------------------------------------------------ duties */
type DutyData = {
  duties: Duty[];
  profiles: Profile[];
  files: DutyAttachment[];
  log: DutyEvent[];
};
const noDuties: DutyData = { duties: [], profiles: [], files: [], log: [] };

function dutyFields(values: FormData) {
  return {
    title: text(values, "title"),
    details: text(values, "details"),
    due_date: text(values, "due") || null,
    due_time: text(values, "time") || null,
    urgency: (text(values, "urgency") || "normal") as Urgency,
  };
}

export function DutyManager() {
  const { data, loading, error, reload } = useLoad<DutyData>(async () => {
    const [duties, profiles, files, log] = await Promise.all([
      listDuties(),
      listProfiles(),
      listDutyAttachments(),
      listDutyEvents(),
    ]);
    return { duties, profiles, files, log };
  }, noDuties);
  const action = useAction();
  const [editing, setEditing] = useState<string | null>(null);
  const [handing, setHanding] = useState<string | null>(null);
  const people = byRank(data.profiles.filter((p) => p.status === "approved"));
  const who = (id: string | null) => data.profiles.find((p) => p.id === id);

  const create = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    void action.run(async () => {
      await createDuty({ ...dutyFields(values), assignee_id: text(values, "assignee") });
      form.reset();
      await reload();
    });
  };
  const save = (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(async () => {
      await updateDuty(id, dutyFields(values));
      setEditing(null);
      await reload();
    });
  };

  return (
    <Panel
      title="Duties"
      note="Assign by name (ordered by rank), set urgency and a deadline, attach links, and follow each duty to completion."
    >
      <ErrorLine message={error || action.error} />
      <form onSubmit={create} className="glass-inset mb-5 grid gap-3 p-4">
        <input
          className={fieldClass}
          name="title"
          placeholder="Duty name"
          required
          maxLength={120}
        />
        <textarea
          className={fieldClass}
          name="details"
          placeholder="Description (optional)"
          maxLength={1000}
          rows={2}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            className={fieldClass}
            name="assignee"
            required
            defaultValue=""
            aria-label="Assign to"
          >
            <option value="" disabled>
              Assign to…
            </option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name} · {p.rank_title || "Member"}
              </option>
            ))}
          </select>
          <input className={fieldClass} name="due" type="date" aria-label="Due date" />
          <input className={fieldClass} name="time" type="time" aria-label="Due time" />
          <select className={fieldClass} name="urgency" defaultValue="normal" aria-label="Urgency">
            {urgencies.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label} urgency
              </option>
            ))}
          </select>
        </div>
        <div>
          <Button type="submit" variant="gold" disabled={action.busy || people.length === 0}>
            {action.busy ? "Saving…" : "Assign duty"}
          </Button>
        </div>
      </form>
      {loading ? (
        <Empty>Loading duties…</Empty>
      ) : data.duties.length === 0 ? (
        <Empty>No duties assigned yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {sortDuties(data.duties).map((duty) => {
            const files = data.files.filter((f) => f.duty_id === duty.id);
            const last = data.log.find((l) => l.duty_id === duty.id);
            const person = who(duty.assignee_id);
            return (
              <li key={duty.id} className="glass-inset p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {duty.title} <UrgencyBadge urgency={duty.urgency} />
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {person?.full_name ?? "Assignee unavailable"}
                      {person?.rank_title ? ` · ${person.rank_title}` : ""}
                      {duty.due_date ? ` · Due ${formatDay(duty.due_date)}` : ""}
                      {duty.due_time ? ` at ${formatTime(duty.due_time)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Status for ${duty.title}`}
                      className={`${fieldClass} w-auto`}
                      value={duty.status}
                      disabled={action.busy}
                      onChange={(e) =>
                        void action.run(async () => {
                          await setDutyStatus(duty.id, e.target.value as DutyStatus);
                          await reload();
                        })
                      }
                    >
                      {dutyStatuses.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(editing === duty.id ? null : duty.id)}
                    >
                      {editing === duty.id ? "Close" : "Edit"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setHanding(handing === duty.id ? null : duty.id)}
                    >
                      Reassign
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={action.busy}
                      onClick={() =>
                        void action.run(async () => {
                          await deleteDuty(duty.id);
                          await reload();
                        })
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                {duty.details && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                    {duty.details}
                  </p>
                )}
                {last && (
                  <p className="mt-2 border-l-2 border-gold pl-3 text-xs text-muted-foreground">
                    Handed from {who(last.from_user)?.full_name ?? "a member"} to{" "}
                    {who(last.to_user)?.full_name ?? "a member"} on {formatStamp(last.created_at)}:{" "}
                    {last.reason}
                  </p>
                )}
                {editing === duty.id ? (
                  <>
                    <form
                      key={duty.id}
                      onSubmit={(e) => save(e, duty.id)}
                      className="mt-3 grid gap-2 sm:grid-cols-2"
                    >
                      <input
                        className={fieldClass}
                        name="title"
                        defaultValue={duty.title}
                        required
                        maxLength={120}
                        aria-label="Duty name"
                      />
                      <select
                        className={fieldClass}
                        name="urgency"
                        defaultValue={duty.urgency}
                        aria-label="Urgency"
                      >
                        {urgencies.map((u) => (
                          <option key={u.value} value={u.value}>
                            {u.label} urgency
                          </option>
                        ))}
                      </select>
                      <input
                        className={fieldClass}
                        name="due"
                        type="date"
                        defaultValue={duty.due_date ?? ""}
                        aria-label="Due date"
                      />
                      <input
                        className={fieldClass}
                        name="time"
                        type="time"
                        defaultValue={duty.due_time ? formatTime(duty.due_time) : ""}
                        aria-label="Due time"
                      />
                      <textarea
                        className={`${fieldClass} sm:col-span-2`}
                        name="details"
                        defaultValue={duty.details}
                        rows={2}
                        maxLength={1000}
                        aria-label="Description"
                      />
                      <div className="sm:col-span-2">
                        <Button type="submit" size="sm" variant="gold" disabled={action.busy}>
                          Save changes
                        </Button>
                      </div>
                    </form>
                    <AttachmentEditor dutyId={duty.id} items={files} onChanged={reload} />
                  </>
                ) : (
                  <AttachmentLinks items={files} />
                )}
                {handing === duty.id && (
                  <HandoverForm
                    dutyId={duty.id}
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
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------ announcements */
export function AnnouncementManager() {
  const { data, loading, error, reload } = useLoad<Announcement[]>(listAnnouncements, []);
  const action = useAction();
  const [filter, setFilter] = useState<AnnouncementCategory | "all">("all");
  const [editing, setEditing] = useState<string | null>(null);
  const shown = data.filter((a) => filter === "all" || a.category === filter);
  const fields = (values: FormData) => ({
    title: text(values, "title"),
    body: text(values, "body"),
    category: (text(values, "category") || "general") as AnnouncementCategory,
  });

  const post = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    void action.run(async () => {
      await createAnnouncement(fields(values));
      form.reset();
      await reload();
    });
  };
  const save = (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(async () => {
      await updateAnnouncement(id, fields(values));
      setEditing(null);
      await reload();
    });
  };

  return (
    <Panel
      title="Announcements"
      note="Add, edit or remove posts. Categories: sessions, events, general."
    >
      <ErrorLine message={error || action.error} />
      <form onSubmit={post} className="glass-inset mb-5 grid gap-3 p-4">
        <input className={fieldClass} name="title" placeholder="Title" required maxLength={120} />
        <textarea
          className={fieldClass}
          name="body"
          placeholder="Message"
          required
          maxLength={2000}
          rows={3}
        />
        <div className="flex flex-wrap items-center gap-3">
          <select
            className={`${fieldClass} w-auto`}
            name="category"
            defaultValue="general"
            aria-label="Category"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {categoryLabels[c]}
              </option>
            ))}
          </select>
          <Button type="submit" variant="gold" disabled={action.busy}>
            {action.busy ? "Posting…" : "Post announcement"}
          </Button>
        </div>
      </form>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter announcements">
        {(["all", ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            className="chip"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c === "all" ? "All" : categoryLabels[c]}
          </button>
        ))}
      </div>
      {loading ? (
        <Empty>Loading announcements…</Empty>
      ) : shown.length === 0 ? (
        <Empty>No announcements here yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {shown.map((item) => (
            <li key={item.id} className="glass-inset p-4">
              {editing === item.id ? (
                <form onSubmit={(e) => save(e, item.id)} className="grid gap-2">
                  <input
                    className={fieldClass}
                    name="title"
                    defaultValue={item.title}
                    required
                    maxLength={120}
                    aria-label="Title"
                  />
                  <textarea
                    className={fieldClass}
                    name="body"
                    defaultValue={item.body}
                    required
                    maxLength={2000}
                    rows={3}
                    aria-label="Message"
                  />
                  <select
                    className={`${fieldClass} w-auto`}
                    name="category"
                    defaultValue={item.category}
                    aria-label="Category"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {categoryLabels[c]}
                      </option>
                    ))}
                  </select>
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
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium">{item.title}</h3>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Chip>{categoryLabels[item.category]}</Chip>
                      {formatStamp(item.created_at)}
                      {item.updated_at ? ` · edited ${formatStamp(item.updated_at)}` : ""}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(item.id)}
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
                          await deleteAnnouncement(item.id);
                          await reload();
                        })
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ----------------------------------------------------------------- sessions */
export function SessionManager() {
  const { data, loading, error, reload } = useLoad<ClubSession[]>(listSessions, []);
  const action = useAction();
  const create = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    void action.run(async () => {
      await createSession({
        title: text(values, "title"),
        session_date: text(values, "date"),
        status: (text(values, "status") || "pending") as SessionStatus,
        note: text(values, "note"),
      });
      form.reset();
      await reload();
    });
  };
  const setStatus = (session: ClubSession, status: SessionStatus) =>
    void action.run(async () => {
      await updateSession(session.id, {
        title: session.title,
        session_date: session.session_date,
        status,
        note: session.note,
      });
      await reload();
    });

  return (
    <Panel
      title="Sessions"
      note="Track each club session: pending, ongoing, completed, postponed or cancelled. Members see these in their portal and attendance can be marked against them."
    >
      <ErrorLine message={error || action.error} />
      <form onSubmit={create} className="glass-inset mb-5 grid gap-3 p-4 sm:grid-cols-2">
        <input
          className={fieldClass}
          name="title"
          placeholder="Session title"
          required
          maxLength={120}
        />
        <input className={fieldClass} name="date" type="date" required aria-label="Session date" />
        <select className={fieldClass} name="status" defaultValue="pending" aria-label="Status">
          {sessionStatuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          className={fieldClass}
          name="note"
          placeholder="Note or reason (optional)"
          maxLength={500}
        />
        <div className="sm:col-span-2">
          <Button type="submit" variant="gold" disabled={action.busy}>
            {action.busy ? "Saving…" : "Add session"}
          </Button>
        </div>
      </form>
      {loading ? (
        <Empty>Loading sessions…</Empty>
      ) : data.length === 0 ? (
        <Empty>No sessions yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((s) => (
            <li
              key={s.id}
              className="glass-inset flex flex-wrap items-center justify-between gap-3 p-3"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-medium">{s.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {formatDay(s.session_date)}
                  {s.note ? ` · ${s.note}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Status for ${s.title}`}
                  className={`${fieldClass} w-auto`}
                  value={s.status}
                  disabled={action.busy}
                  onChange={(e) => setStatus(s, e.target.value as SessionStatus)}
                >
                  {sessionStatuses.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() =>
                    void action.run(async () => {
                      await deleteSession(s.id);
                      await reload();
                    })
                  }
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
