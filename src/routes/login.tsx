import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ClipboardList,
  Crown,
  LockKeyhole,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/portal/ui";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { signIn, signUp } from "@/lib/portal-api";
import { homePath } from "@/lib/portal-types";
import logo from "@/assets/prudence-connect-club-logo.jpeg";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Member Login — Prudence Connect Club" },
      {
        name: "description",
        content: "Sign in to the Prudence Connect Club member, director and admin portals.",
      },
      { property: "og:title", content: "Member Login — Prudence Connect Club" },
      {
        property: "og:description",
        content: "Sign in or request approval for the club’s member, director and admin portals.",
      },
    ],
  }),
  component: Login,
});

const roles: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Users,
    title: "Member",
    text: "Announcements, duties, sessions and your own attendance record.",
  },
  {
    icon: ClipboardList,
    title: "Director / Secretary",
    text: "Mark attendance, assign duties and reply to messages.",
  },
  {
    icon: Crown,
    title: "President / Admin",
    text: "Approve accounts, set ranks and manage what the site publishes.",
  },
];

function Login() {
  const { configured, demo, profile, userId, refresh } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [notice, setNotice] = useState("");
  const { busy, error, run } = useAction();

  if (userId && profile) return <Navigate to={homePath(profile.role)} />;

  const enterDemo = (email: string) => {
    void run(async () => {
      await signIn(email, "demo1234");
      await refresh();
      await navigate({ to: "/portal" });
      setNotice("");
    });
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    void run(async () => {
      if (mode === "in") {
        await signIn(email, password);
        await refresh();
        await navigate({ to: "/portal" });
      } else {
        const result = await signUp({
          email,
          password,
          fullName: String(form.get("name") ?? "").trim(),
          grade: String(form.get("grade") ?? "").trim(),
          isExternal: true,
        });
        setNotice(
          result.needsEmailConfirmation
            ? "Check your email to confirm your address. An admin will then review your request."
            : "Request sent. An admin will review it shortly.",
        );
        setMode("in");
      }
    });
  };

  return (
    <main className="auth-page">
      <div className="auth-grid">
        <section className="auth-story tile tile--navy" aria-labelledby="auth-heading">
          <img src={logo} alt="Prudence Connect Club" width="76" height="76" />
          <div>
            <span className="tile-label">Club portal</span>
            <h1 id="auth-heading">One place for the club’s work.</h1>
            <p className="tile-sub">
              Prudence Connect Club · Interact Club of Prudence School, Dwarka. Sign in to see the
              record for your role.
            </p>
          </div>
          <div className="auth-roles">
            {roles.map(({ icon: Icon, title, text }) => (
              <div className="auth-role" key={title}>
                <span className="icon-chip">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="auth-foot">
            <ShieldCheck aria-hidden="true" /> Access is approved by the club admin.
          </div>
        </section>

        <section className="auth-card tile tile--glass" aria-label="Sign in or request access">
          <div className="seg auth-switch" role="tablist" aria-label="Account action">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "in"}
              onClick={() => {
                setMode("in");
                setNotice("");
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "up"}
              onClick={() => {
                setMode("up");
                setNotice("");
              }}
            >
              Request access
            </button>
          </div>

          <div className="auth-card-head">
            <h2>{mode === "in" ? "Welcome back." : "Join the portal."}</h2>
            <p>
              {mode === "in"
                ? "Use the email approved by the club admin."
                : "For students of Prudence School. Every request is reviewed before access is given."}
            </p>
          </div>

          {!configured && (
            <p role="alert" className="auth-notice">
              The club portal is not connected in this build. Please try again later.
            </p>
          )}
          {notice && (
            <p role="status" className="auth-notice auth-notice--ok">
              {notice}
            </p>
          )}

          <form onSubmit={submit} className="auth-form">
            {mode === "up" && (
              <>
                <label className="field">
                  <span className="tile-label">Full name</span>
                  <input
                    className={fieldClass}
                    name="name"
                    aria-label="Full name"
                    placeholder="Full name"
                    required
                    maxLength={80}
                    autoComplete="name"
                  />
                </label>
                <label className="field">
                  <span className="tile-label">Grade</span>
                  <input
                    className={fieldClass}
                    name="grade"
                    aria-label="Grade"
                    placeholder="Grade (e.g. 11 Commerce)"
                    required
                    maxLength={20}
                  />
                </label>
              </>
            )}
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
            <label className="field">
              <span className="tile-label">Password</span>
              <input
                className={fieldClass}
                name="password"
                aria-label="Password"
                type="password"
                placeholder="8 or more characters"
                required
                minLength={8}
                autoComplete={mode === "in" ? "current-password" : "new-password"}
              />
            </label>
            {error && (
              <p role="alert" className="auth-notice">
                {error}
              </p>
            )}
            <Button variant="gold" type="submit" disabled={busy || !configured}>
              <LockKeyhole aria-hidden="true" />
              {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Send request"}
            </Button>
          </form>

          {mode === "in" && (
            <Link to="/forgot-password" className="auth-back">
              Forgot your password?
            </Link>
          )}

          {demo && import.meta.env.DEV && (
            <div className="auth-demo">
              <p className="tile-label">Development demo</p>
              <p className="tile-sub">Sample accounts only — not real club records.</p>
              <div className="auth-demo-buttons">
                {(
                  [
                    ["admin@demo.local", "President / Admin"],
                    ["director@demo.local", "Director"],
                    ["member@demo.local", "Member"],
                    ["pending@demo.local", "Awaiting approval"],
                  ] as const
                ).map(([email, label]) => (
                  <Button
                    key={email}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => enterDemo(email)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <Link to="/" className="auth-back">
            <ArrowLeft size={14} /> Back to the club
          </Link>
        </section>
      </div>
    </main>
  );
}
