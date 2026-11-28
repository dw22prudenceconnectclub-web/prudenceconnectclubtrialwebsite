import { useState, type FormEvent } from "react";
import { Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, fieldClass } from "./ui";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  addDutyAttachment,
  handOverDuty,
  listHandoverCandidates,
  removeDutyAttachment,
  updateDutyAttachment,
} from "@/lib/portal-api";
import {
  attachmentKinds,
  labelFor,
  safeHttpsUrl,
  urgencies,
  type AttachmentKind,
  type DutyAttachment,
  type Urgency,
} from "@/lib/portal-types";

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const tone =
    urgency === "urgent"
      ? "text-destructive"
      : urgency === "high"
        ? "text-gold"
        : "text-muted-foreground";
  return (
    <span className={`rounded-full border border-current px-2 py-0.5 text-xs ${tone}`}>
      {labelFor(urgencies, urgency)}
    </span>
  );
}

/** Read-only links. External links open in a new tab without leaking the portal URL. */
export function AttachmentLinks({ items }: { items: DutyAttachment[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-2" aria-label="Attachments">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
          >
            <Paperclip className="size-3" aria-hidden="true" />
            {item.label}
            <span className="text-muted-foreground">({labelFor(attachmentKinds, item.kind)})</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Staff: add, edit and remove the https links attached to one duty. */
export function AttachmentEditor({
  dutyId,
  items,
  onChanged,
}: {
  dutyId: string;
  items: DutyAttachment[];
  onChanged: () => void | Promise<void>;
}) {
  const action = useAction();
  const [editing, setEditing] = useState<DutyAttachment | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const url = safeHttpsUrl(String(values.get("url") ?? ""));
    const input = {
      kind: String(values.get("kind") ?? "link") as AttachmentKind,
      label: String(values.get("label") ?? "").trim(),
      url: url ?? "",
    };
    void action.run(async () => {
      if (!url) throw new Error("Attachment links must be https:// addresses.");
      if (editing) await updateDutyAttachment(editing.id, input);
      else await addDutyAttachment({ duty_id: dutyId, ...input });
      form.reset();
      setEditing(null);
      await onChanged();
    });
  };

  return (
    <div className="mt-3 rounded-md border border-dashed border-border p-3">
      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Attachments (links)
      </h4>
      {items.length === 0 ? (
        <p className="mt-1 text-xs text-muted-foreground">None yet.</p>
      ) : (
        <ul className="mt-2 grid gap-1">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                {item.label}
              </a>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {labelFor(attachmentKinds, item.kind)}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() => setEditing(item)}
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
                      await removeDutyAttachment(item.id);
                      if (editing?.id === item.id) setEditing(null);
                      await onChanged();
                    })
                  }
                >
                  Remove
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form
        key={editing?.id ?? "new"}
        onSubmit={submit}
        className="mt-3 grid gap-2 sm:grid-cols-[auto_1fr_2fr_auto]"
      >
        <select
          aria-label="Attachment type"
          className={fieldClass}
          name="kind"
          defaultValue={editing?.kind ?? "link"}
        >
          {attachmentKinds.map((kind) => (
            <option key={kind.value} value={kind.value}>
              {kind.label}
            </option>
          ))}
        </select>
        <input
          aria-label="Attachment label"
          className={fieldClass}
          name="label"
          placeholder="Label"
          required
          maxLength={120}
          defaultValue={editing?.label ?? ""}
        />
        <input
          aria-label="Attachment link"
          className={fieldClass}
          name="url"
          type="url"
          placeholder="https://..."
          required
          maxLength={500}
          defaultValue={editing?.url ?? ""}
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm" variant="gold" disabled={action.busy}>
            {editing ? "Save" : "Add"}
          </Button>
          {editing && (
            <Button type="button" size="sm" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          )}
        </div>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">
        Paste a link to a file hosted elsewhere (Drive, YouTube, SharePoint...). Files are not
        uploaded to the portal.
      </p>
      <ErrorLine message={action.error} />
    </div>
  );
}

/** "Can't do this?": a reason and another member are both required, and the handover is logged. */
export function HandoverForm({
  dutyId,
  onDone,
  onCancel,
}: {
  dutyId: string;
  onDone: () => void | Promise<void>;
  onCancel: () => void;
}) {
  const { data: people, loading, error } = useLoad(listHandoverCandidates, []);
  const action = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(async () => {
      await handOverDuty(
        dutyId,
        String(values.get("member") ?? ""),
        String(values.get("reason") ?? "").trim(),
      );
      await onDone();
    });
  };
  return (
    <form onSubmit={submit} className="mt-3 grid gap-2 rounded-md border border-border p-3">
      <p className="text-xs text-muted-foreground">
        Pass this duty to another member. They will see your reason, and the directors can too.
      </p>
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading members...</Empty>
      ) : (
        <select
          className={fieldClass}
          name="member"
          required
          defaultValue=""
          aria-label="Hand over to"
        >
          <option value="" disabled>
            Hand over to...
          </option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.full_name}
            </option>
          ))}
        </select>
      )}
      <textarea
        className={fieldClass}
        name="reason"
        placeholder="Why can you not do this? (required)"
        required
        minLength={3}
        maxLength={500}
        rows={2}
        aria-label="Reason for handing over"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" variant="gold" disabled={action.busy || loading}>
          {action.busy ? "Handing over..." : "Hand over duty"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
