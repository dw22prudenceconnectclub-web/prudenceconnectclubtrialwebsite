import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/portal/ui";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { requestPasswordReset } from "@/lib/portal-api";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — Prudence Connect Club" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const { configured } = useAuth();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    void run(async () => {
      await requestPasswordReset(email);
      setSent(true);
    });
  };

  return (
    <main className="auth-page">
      <div
        className="auth-grid"
        style={{ gridTemplateColumns: "minmax(0, 28rem)", margin: "0 auto" }}
      >
        <section className="auth-card tile tile--glass" aria-labelledby="forgot-heading">
          <div className="auth-card-head">
            <h1 id="forgot-heading">Reset your password.</h1>
            <p>Enter the email you registered with and we will send you a reset link.</p>
          </div>

          {!configured && (
            <p role="alert" className="auth-notice">
              The club portal is not connected in this build. Please try again later.
            </p>
          )}

          {sent ? (
            <p role="status" className="auth-notice auth-notice--ok">
              If that address has an account, a reset link is on its way. It expires after a short
              time and works once. Check your spam folder too.
            </p>
          ) : (
            <form onSubmit={submit} className="auth-form">
              <label className="field">
                <span className="tile-label">Email</span>
                <input
                  className={fieldClass}
                  name="email"
                  aria-label="Email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </label>
              {error && (
                <p role="alert" className="auth-notice">
                  {error}
                </p>
              )}
              <Button variant="gold" type="submit" disabled={busy || !configured}>
                <Mail aria-hidden="true" />
                {busy ? "Please wait…" : "Send reset link"}
              </Button>
            </form>
          )}

          <Link to="/login" className="auth-back">
            <ArrowLeft size={14} /> Back to sign in
          </Link>
        </section>
      </div>
    </main>
  );
}
