import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/portal/ui";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { MIN_PASSWORD_LENGTH, passwordProblem } from "@/lib/password";
import { recoveryLinkFailed, setPasswordAfterRecovery, subscribeRecovery } from "@/lib/portal-api";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Prudence Connect Club" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { configured, refresh } = useAuth();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!configured) return;
    setFailed(recoveryLinkFailed());
    return subscribeRecovery(() => setReady(true));
  }, [configured]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = String(form.get("password") ?? "");
    const message = passwordProblem(next, String(form.get("confirm") ?? ""));
    setProblem(message);
    if (message) return;
    void run(async () => {
      await setPasswordAfterRecovery(next);
      await refresh();
      await navigate({ to: "/portal" });
    });
  };

  return (
    <main className="auth-page">
      <div
        className="auth-grid"
        style={{ gridTemplateColumns: "minmax(0, 28rem)", margin: "0 auto" }}
      >
        <section className="auth-card tile tile--glass" aria-labelledby="reset-heading">
          <div className="auth-card-head">
            <h1 id="reset-heading">Choose a new password.</h1>
            <p>You will be signed out of every other device once it is saved.</p>
          </div>

          {!ready ? (
            <p role={failed ? "alert" : "status"} className="auth-notice">
              {failed
                ? "This reset link has expired or was already used. Request a new one."
                : "Checking your reset link…"}
            </p>
          ) : (
            <form onSubmit={submit} className="auth-form">
              <label className="field">
                <span className="tile-label">New password</span>
                <input
                  className={fieldClass}
                  name="password"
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
              {(problem || error) && (
                <p role="alert" className="auth-notice">
                  {problem || error}
                </p>
              )}
              <Button variant="gold" type="submit" disabled={busy}>
                <KeyRound aria-hidden="true" />
                {busy ? "Please wait…" : "Save new password"}
              </Button>
            </form>
          )}

          <Link to="/forgot-password" className="auth-back">
            Need a new link?
          </Link>
        </section>
      </div>
    </main>
  );
}
