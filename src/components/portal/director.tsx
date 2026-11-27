import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { completedEvents } from "@/data/portal";
import { useToday } from "@/hooks/use-site-effects";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  createAnnouncement,
  createDuty,
  deleteAnnouncement,
  deleteDuty,
  listAnnouncements,
  listAttendance,
  listDuties,
  listMessages,
  listProfiles,
  replyToMessage,
  saveAttendance,
  setDutyStatus,
} from "@/lib/portal-api";
import {
  categoryLabels,
  dutyStatuses,
  formatDay,
  formatStamp,
  labelFor,
  type AnnouncementCategory,
  type AttendanceStatus,
  type DutyStatus,
} from "@/lib/portal-types";
import { downloadText, interactSheetCsv } from "@/lib/interact-sheet";
import { eventSlug } from "@/lib/calendar";

const categories: AnnouncementCategory[] = ["session", "event", "general"];
const markOptions: { value: AttendanceStatus | ""; label: string }[] = [
  { value: "", label: "Not marked" },
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "excused", label: "Excused" },
];

export function InboxPanel() {
  const { data, loading, error, reload } = useLoad(listMessages, []);
  const { data: profiles } = useLoad(listProfiles, []);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const action = useAction();
  const nameOf = (id: string) =>
    profiles.find((p) => p.id === id)?.full_name ?? "Member (name unavailable)";

  const submit = (e: FormEvent<HTMLFormElement>, messageId: string) => {
    e.preventDefault();
    const text = (replies[messageId] ?? "").trim();
    if (!text) return;
    void action.run(async () => {
      await replyToMessage(messageId, text);
      setReplies((current) => ({ ...current, [messageId]: "" }));
      await reload();
    });
  };

  return (
    <Panel title="Message inbox" note="Only you and the sender can see a thread.">
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading messages…</Empty>
      ) : data.length === 0 ? (
        <Empty>No messages yet.</Empty>
      ) : (
        <ul className="grid gap-4">
          {data.map((message) => (
            <li key={message.id} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{nameOf(message.sender_id)}</span>
                <span>
                  {message.topic || "General"} · {formatStamp(message.created_at)} ·{" "}
                  {message.status === "answered" ? "Answered" : "Open"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm">{message.body}</p>
              {message.reply && (
                <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
                  <span className="block text-xs">{message.replied_by_name || "Director"}</span>
                  {message.reply}
                </p>
              )}
              <form onSubmit={(e) => submit(e, message.id)} className="mt-3 grid gap-2">
                <label className="text-xs text-muted-foreground" htmlFor={`reply-${message.id}`}>
                  {message.reply ? "Send another reply" : "Reply"}
                </label>
                <textarea
                  id={`reply-${message.id}`}
                  className={fieldClass}
                  required
                  maxLength={2000}
                  rows={2}
                  value={replies[message.id] ?? ""}
                  onChange={(e) =>
                    setReplies((current) => ({ ...current, [message.id]: e.target.value }))
                  }
                />
                <Button type="submit" size="sm" variant="gold" disabled={action.busy}>
                  {action.busy ? "Sending…" : "Send reply"}
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function AttendancePanel() {
  const today = useToday();
  const options = completedEvents(today ?? "");
  const [choice, setChoice] = useState("");
  const selected = options.find((event) => `${event.title}|${event.date}` === choice) ?? null;
  const { data: profiles } = useLoad(listProfiles, []);
  const {
    data: attendance,
    error,
    reload,
  } = useLoad(
    () =>
      selected
        ? listAttendance({ event_title: selected.title, event_date: selected.date })
        : Promise.resolve([]),
    [],
  );
  const [marks, setMarks] = useState<Record<string, AttendanceStatus | "">>({});
  const action = useAction();
  const members = useMemo(
    () => profiles.filter((profile) => profile.status === "approved"),
    [profiles],
  );

  useEffect(() => {
    void reload();
  }, [selected?.title, selected?.date, reload]);

  useEffect(() => {
    const next: Record<string, AttendanceStatus | ""> = {};
    members.forEach((member) => {
      const row = attendance.find(
        (item) => item.event_title === selected?.title && item.member_id === member.id,
      );
      next[member.id] = row?.status ?? "";
    });
    setMarks(next);
  }, [attendance, members, selected?.title]);

  const save = () => {
    if (!selected) return;
    const list = members.flatMap((member) => {
      const status = marks[member.id];
      return status
        ? [
            {
              event_title: selected.title,
              event_date: selected.date,
              member_id: member.id,
              status,
            },
          ]
        : [];
    });
    void action.run(async () => {
      await saveAttendance(list);
      await reload();
    });
  };

  const exportSheet = () => {
    if (!selected) return;
    downloadText(
      `${eventSlug(selected.title)}-attendance.csv`,
      interactSheetCsv(
        { title: selected.title, date: selected.date },
        members.map((member) => ({
          name: member.full_name,
          grade: member.grade,
          rank: member.rank_title,
          status: marks[member.id] || "",
        })),
      ),
    );
  };

  return (
    <Panel
      title="Attendance marking"
      note="The Interact sheet keeps one row per approved member. Export downloads the current marks."
    >
      <ErrorLine message={error || action.error} />
      <label className="mb-4 block text-sm">
        Event
        <select
          className={`${fieldClass} mt-1`}
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
        >
          <option value="">Choose a completed event</option>
          {options.map((event) => (
            <option key={`${event.title}|${event.date}`} value={`${event.title}|${event.date}`}>
              {event.title} · {formatDay(event.date)}
            </option>
          ))}
        </select>
      </label>
      {!selected ? (
        <Empty>Select an event to mark attendance.</Empty>
      ) : members.length === 0 ? (
        <Empty>No approved members to mark.</Empty>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Member</th>
                  <th>Grade</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-t border-border">
                    <td className="py-2">
                      {member.full_name}
                      <span className="block text-xs text-muted-foreground">
                        {member.rank_title}
                      </span>
                    </td>
                    <td>{member.grade || "—"}</td>
                    <td>
                      <select
                        aria-label={`Attendance for ${member.full_name}`}
                        className={`${fieldClass} w-auto`}
                        value={marks[member.id] ?? ""}
                        onChange={(e) =>
                          setMarks((current) => ({
                            ...current,
                            [member.id]: e.target.value as AttendanceStatus | "",
                          }))
                        }
                      >
                        {markOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="gold" size="sm" onClick={save} disabled={action.busy}>
              {action.busy ? "Saving…" : "Save attendance"}
            </Button>
            <Button variant="outline" size="sm" onClick={exportSheet}>
              <Download /> Export for Interact sheet
            </Button>
          </div>
        </>
      )}
    </Panel>
  );
}

export function DutyAssignmentPanel() {
  const { data, loading, error, reload } = useLoad(listDuties, []);
  const { data: profiles } = useLoad(listProfiles, []);
  const action = useAction();
  const assignees = profiles.filter((profile) => profile.status === "approved");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    void action.run(async () => {
      await createDuty({
        title: String(values.get("title") ?? "").trim(),
        details: String(values.get("details") ?? "").trim(),
        assignee_id: String(values.get("assignee") ?? ""),
        due_date: String(values.get("due") ?? "") || null,
      });
      form.reset();
      await reload();
    });
  };
  const change = (id: string, status: DutyStatus) =>
    void action.run(async () => {
      await setDutyStatus(id, status);
      await reload();
    });
  const remove = (id: string) =>
    void action.run(async () => {
      await deleteDuty(id);
      await reload();
    });

  return (
    <Panel title="Duty assignment" note="Assign a duty and follow its status as members update it.">
      <ErrorLine message={error || action.error} />
      <form onSubmit={submit} className="mb-5 grid gap-3 rounded-lg border border-border p-4">
        <input
          className={fieldClass}
          name="title"
          placeholder="Duty title"
          required
          maxLength={120}
        />
        <textarea
          className={fieldClass}
          name="details"
          placeholder="Details (optional)"
          maxLength={1000}
          rows={2}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <select className={fieldClass} name="assignee" required defaultValue="">
            <option value="" disabled>
              Assign to…
            </option>
            {assignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.full_name}
              </option>
            ))}
          </select>
          <input className={fieldClass} name="due" type="date" aria-label="Due date" />
        </div>
        <Button type="submit" variant="gold" disabled={action.busy || assignees.length === 0}>
          {action.busy ? "Assigning…" : "Assign duty"}
        </Button>
      </form>
      {loading ? (
        <Empty>Loading duties…</Empty>
      ) : data.length === 0 ? (
        <Empty>No duties assigned yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((duty) => (
            <li
              key={duty.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <h3 className="text-sm font-medium">{duty.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {assignees.find((person) => person.id === duty.assignee_id)?.full_name ??
                    "Assignee unavailable"}
                  {duty.due_date ? ` · Due ${formatDay(duty.due_date)}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Status for ${duty.title}`}
                  className={`${fieldClass} w-auto`}
                  value={duty.status}
                  disabled={action.busy}
                  onChange={(e) => change(duty.id, e.target.value as DutyStatus)}
                >
                  {dutyStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() => remove(duty.id)}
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

export function AnnouncementComposer() {
  const { data, loading, error, reload } = useLoad(listAnnouncements, []);
  const action = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    void action.run(async () => {
      await createAnnouncement({
        title: String(values.get("title") ?? "").trim(),
        body: String(values.get("body") ?? "").trim(),
        category: String(values.get("category") ?? "general") as AnnouncementCategory,
      });
      form.reset();
      await reload();
    });
  };

  return (
    <Panel title="Announcements" note="Posts appear in every approved member’s portal.">
      <ErrorLine message={error || action.error} />
      <form onSubmit={submit} className="mb-5 grid gap-3 rounded-lg border border-border p-4">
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
          <select className={`${fieldClass} w-auto`} name="category" defaultValue="general">
            {categories.map((category) => (
              <option key={category} value={category}>
                {categoryLabels[category]}
              </option>
            ))}
          </select>
          <Button type="submit" variant="gold" disabled={action.busy}>
            {action.busy ? "Posting…" : "Post announcement"}
          </Button>
        </div>
      </form>
      {loading ? (
        <Empty>Loading announcements…</Empty>
      ) : data.length === 0 ? (
        <Empty>No announcements yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <h3 className="text-sm font-medium">{item.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {labelFor(
                    categories.map((category) => ({
                      value: category,
                      label: categoryLabels[category],
                    })),
                    item.category,
                  )}{" "}
                  · {formatStamp(item.created_at)}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {item.body}
                </p>
              </div>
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
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
