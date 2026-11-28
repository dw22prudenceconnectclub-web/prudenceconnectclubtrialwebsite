import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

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
    <main className="login-page">
      <div className="w-full max-w-sm text-left">
        <img
          src={logo}
          alt="Prudence Connect Club logo"
          width="72"
          height="72"
          className="mx-auto"
        />
        <h1 className="mt-4 text-center font-display text-3xl">
          {mode === "in" ? "Portal sign in" : "Request access"}
        </h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          {mode === "in"
            ? "Members, directors and admins sign in here."
            : "For Prudence School students. Every request is approved by an admin."}
        </p>
        {!configured && (
          <p role="alert" className="mt-4 rounded-md border border-border p-3 text-sm">
            The club portal is temporarily unavailable. Please try again later.
          </p>
        )}
        {notice && <p className="mt-4 rounded-md border border-border p-3 text-sm">{notice}</p>}
        {demo && import.meta.env.DEV && (
          <div className="mt-4 rounded-md border border-border p-3 text-sm">
            <p className="font-medium">Development demo accounts</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sample data only. Pick a role to see the matching portal.
            </p>
            <div className="mt-3 grid gap-2">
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
                  disabled={busy}
                  onClick={() => enterDemo(email)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        )}
        <form onSubmit={submit} className="mt-5 grid gap-3">
          {mode === "up" && (
            <>
              <input
                className={fieldClass}
                name="name"
                aria-label="Full name"
                placeholder="Full name"
                required
                maxLength={80}
                autoComplete="name"
              />
              <input
                className={fieldClass}
                name="grade"
                aria-label="Grade"
                placeholder="Grade (e.g. 11 Commerce)"
                required
                maxLength={20}
              />
            </>
          )}
          <input
            className={fieldClass}
            name="email"
            aria-label="Email"
            type="email"
            placeholder="Email"
            required
            autoComplete="email"
          />
          <input
            className={fieldClass}
            name="password"
            aria-label="Password"
            type="password"
            placeholder="Password (8+ characters)"
            required
            minLength={8}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button variant="gold" type="submit" disabled={busy || !configured}>
            {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Send request"}
          </Button>
        </form>
        <Button
          type="button"
          variant="link"
          className="mt-4 w-full text-center text-sm text-muted-foreground underline"
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setNotice("");
          }}
        >
          {mode === "in" ? "No account? Request access" : "Already approved? Sign in"}
        </Button>
        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft size={14} /> Back to the club
        </Link>
      </div>
    </main>
  );
}
