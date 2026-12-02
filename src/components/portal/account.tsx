import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorLine, Panel, fieldClass } from "@/components/portal/ui";
import { DocumentUploader } from "@/components/portal/documents";
import { useAction } from "@/hooks/use-load";
import { MIN_PASSWORD_LENGTH, passwordProblem } from "@/lib/password";
import { changePassword } from "@/lib/portal-api";

/** Shared by the member, director and admin portals. */
export function DocumentsPanel() {
  return (
    <Panel
      title="My documents"
      note="Your formal photo and ID card. Private: only you and the club admins can open them."
    >
      <DocumentUploader />
    </Panel>
  );
}

/** Shared by the member, director and admin portals. */
export function AccountSecurityPanel() {
  const { busy, error, run } = useAction();
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const current = String(form.get("current") ?? "");
    const next = String(form.get("next") ?? "");
    const message = passwordProblem(next, String(form.get("confirm") ?? ""), current);
    setProblem(message);
    setSaved(false);
    if (message) return;
    void run(async () => {
      await changePassword(current, next);
      formElement.reset();
      setSaved(true);
    });
  };

  return (
    <Panel
      title="Account security"
      note="Change your password. Every other device you are signed in on is signed out."
    >
      <form onSubmit={submit} className="grid max-w-md gap-3">
        <label className="field">
          <span className="tile-label">Current password</span>
          <input
            className={fieldClass}
            name="current"
            aria-label="Current password"
            type="password"
            required
            autoComplete="current-password"
          />
        </label>
        <label className="field">
          <span className="tile-label">New password</span>
          <input
            className={fieldClass}
            name="next"
            aria-label="New password"
            type="password"
            placeholder={`${MIN_PASSWORD_LENGTH} or more characters`}
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
          />
        </label>
        <label className="field">
          <span className="tile-label">Confirm new password</span>
          <input
            className={fieldClass}
            name="confirm"
            aria-label="Confirm new password"
            type="password"
            required
            autoComplete="new-password"
          />
        </label>
        <ErrorLine message={problem || error} />
        {saved && (
          <p role="status" className="text-sm text-foreground">
            Password changed. Other devices have been signed out.
          </p>
        )}
        <div>
          <Button variant="gold" type="submit" disabled={busy}>
            <ShieldCheck aria-hidden="true" />
            {busy ? "Saving…" : "Change password"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
