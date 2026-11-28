import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorLine, Panel, fieldClass } from "./ui";
import { useAction, useLoad } from "@/hooks/use-load";
import {
  createMedia,
  deleteBugReport,
  deleteMedia,
  getWebsiteHealth,
  listAllMedia,
  listBugReports,
  listProfiles,
  setBugStatus,
  updateMedia,
} from "@/lib/portal-api";
import {
  bugStatuses,
  formatStamp,
  mediaKinds,
  safeHttpsUrl,
  type BugReport,
  type BugStatus,
  type HealthCheck,
  type MediaItem,
  type MediaKind,
} from "@/lib/portal-types";

const field = (values: FormData, name: string) => String(values.get(name) ?? "").trim();

/** Videos and reels shown on the public Media page. Items stay hidden until published. */
export function MediaManager() {
  const { data, loading, error, reload } = useLoad<MediaItem[]>(listAllMedia, []);
  const action = useAction();

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const url = safeHttpsUrl(field(values, "url"));
    const rawThumb = field(values, "thumb");
    const thumb = rawThumb ? safeHttpsUrl(rawThumb) : null;
    void action.run(async () => {
      if (!url) throw new Error("The video link must be an https:// address.");
      if (rawThumb && !thumb) throw new Error("The thumbnail link must be an https:// address.");
      await createMedia({
        title: field(values, "title"),
        kind: (field(values, "kind") || "reel") as MediaKind,
        url,
        thumbnail_url: thumb,
        published: values.get("published") === "on",
      });
      form.reset();
      await reload();
    });
  };
  const toggle = (item: MediaItem) =>
    void action.run(async () => {
      await updateMedia(item.id, {
        title: item.title,
        kind: item.kind,
        url: item.url,
        thumbnail_url: item.thumbnail_url,
        published: !item.published,
      });
      await reload();
    });

  return (
    <Panel
      title="Videos and reels"
      note="Paste official embed links (Instagram /embed, YouTube nocookie). Nothing appears on the public site until you publish it."
    >
      <ErrorLine message={error || action.error} />
      <form onSubmit={add} className="glass-inset mb-5 grid gap-3 p-4 sm:grid-cols-2">
        <input className={fieldClass} name="title" placeholder="Title" required maxLength={120} />
        <select className={fieldClass} name="kind" defaultValue="reel" aria-label="Type">
          {mediaKinds.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
        <input
          className={fieldClass}
          name="url"
          type="url"
          placeholder="https:// embed link"
          required
          maxLength={500}
        />
        <input
          className={fieldClass}
          name="thumb"
          type="url"
          placeholder="https:// thumbnail (optional)"
          maxLength={500}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" /> Publish on the public site
        </label>
        <div>
          <Button type="submit" variant="gold" disabled={action.busy}>
            {action.busy ? "Saving…" : "Add media"}
          </Button>
        </div>
      </form>
      {loading ? (
        <Empty>Loading media…</Empty>
      ) : data.length === 0 ? (
        <Empty>No videos or reels yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((item) => (
            <li
              key={item.id}
              className="glass-inset flex flex-wrap items-center justify-between gap-3 p-3"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-medium">{item.title}</h3>
                <p className="break-all text-xs text-muted-foreground">
                  {item.kind === "reel" ? "Reel" : "Video"} ·{" "}
                  {item.published ? "Published" : "Hidden"} · {item.url}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() => toggle(item)}
                >
                  {item.published ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={action.busy}
                  onClick={() =>
                    void action.run(async () => {
                      await deleteMedia(item.id);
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

/** Bug reports filed from any portal; admins triage them here. */
export function BugTriage() {
  const { data, loading, error, reload } = useLoad<BugReport[]>(listBugReports, []);
  const { data: profiles } = useLoad(listProfiles, []);
  const action = useAction();
  const nameOf = (id: string) => profiles.find((p) => p.id === id)?.full_name ?? "A member";
  return (
    <Panel title="Bug reports" note="Reports from members and directors about the website.">
      <ErrorLine message={error || action.error} />
      {loading ? (
        <Empty>Loading reports…</Empty>
      ) : data.length === 0 ? (
        <Empty>No bug reports.</Empty>
      ) : (
        <ul className="grid gap-3">
          {data.map((bug) => (
            <li key={bug.id} className="glass-inset p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-medium">{bug.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {nameOf(bug.reporter_id)} · {formatStamp(bug.created_at)}
                    {bug.page ? ` · ${bug.page}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for ${bug.title}`}
                    className={`${fieldClass} w-auto`}
                    value={bug.status}
                    disabled={action.busy}
                    onChange={(e) =>
                      void action.run(async () => {
                        await setBugStatus(bug.id, e.target.value as BugStatus);
                        await reload();
                      })
                    }
                  >
                    {bugStatuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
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
                        await deleteBugReport(bug.id);
                        await reload();
                      })
                    }
                  >
                    Delete
                  </Button>
                </div>
              </div>
              {bug.details && (
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {bug.details}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** One lightweight read per table, timed from this browser. Not uptime monitoring. */
export function HealthPanel() {
  const [checks, setChecks] = useState<HealthCheck[]>([]);
  const action = useAction();
  const run = () =>
    void action.run(async () => {
      setChecks(await getWebsiteHealth());
    });
  return (
    <Panel
      title="Website health"
      note="Checks that the backend is reachable and your role can read each table. It does not monitor the public hosting."
    >
      <ErrorLine message={action.error} />
      <Button type="button" variant="gold" size="sm" onClick={run} disabled={action.busy}>
        {action.busy ? "Checking…" : "Run check"}
      </Button>
      {checks.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {checks.map((c) => (
            <li
              key={c.name}
              className="glass-inset flex items-center justify-between gap-3 p-3 text-sm"
            >
              <span>{c.name}</span>
              <span className={c.ok ? "text-muted-foreground" : "text-destructive"}>
                {c.ok ? `OK · ${c.ms} ms` : c.error || "Failed"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
