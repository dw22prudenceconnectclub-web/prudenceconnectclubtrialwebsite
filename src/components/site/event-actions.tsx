import { Link } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { upcomingEvents } from "@/data/club";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { downloadIcs } from "@/lib/calendar";
import { sendMessage } from "@/lib/portal-api";

export function AddAllUpcoming({ today = "" }: { today?: string }) {
  const list = upcomingEvents(today);
  if (list.length === 0) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => downloadIcs("prudence-connect-club-events.ics", list)}
    >
      <CalendarPlus /> Add all upcoming to calendar
    </Button>
  );
}

/** Questions about events go to the director portal inbox (no third-party AI). Sign-in keeps the inbox free of spam. */
export function AskDirectors() {
  const { userId, profile } = useAuth();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get("body") ?? "").trim();
    void run(async () => {
      await sendMessage({ topic: "Events", body });
      form.reset();
      setSent(true);
    });
  };
  if (!userId || profile?.status !== "approved") {
    return (
      <p className="text-sm text-muted-foreground">
        Questions about an event?{" "}
        <Link to="/login" className="underline">
          Sign in
        </Link>{" "}
        to message the directors directly.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="text-sm font-medium" htmlFor="ask-directors">
        Ask the directors about an event
      </label>
      <textarea
        id="ask-directors"
        name="body"
        required
        maxLength={2000}
        rows={3}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        placeholder="Your question"
        onChange={() => setSent(false)}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {sent && (
        <p role="status" className="text-sm text-muted-foreground">
          Sent. You will see the reply in your member portal.
        </p>
      )}
      <Button type="submit" variant="gold" disabled={busy}>
        {busy ? "Sending…" : "Send to directors"}
      </Button>
    </form>
  );
}
