import { Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { resetDemoData, signOutUser } from "@/lib/portal-api";
import { useDemoMode } from "@/hooks/use-demo-mode";
import {
  canAccess,
  homePath,
  portalLabels,
  portalPaths,
  roleLabels,
  type Portal,
} from "@/lib/portal-types";
import logo from "@/assets/prudence-connect-club-logo.jpeg";

export function Centered({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">{children}</div>
    </main>
  );
}

export function useLeavePortal() {
  const { refresh } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOutUser();
    await refresh();
    await navigate({ to: "/login", replace: true });
  };
}

/** Access gate: signed in, approved by an admin, and allowed into this portal. The database enforces the same rules. */
export function PortalGate({ portal, children }: { portal: Portal; children: ReactNode }) {
  const { loading, configured, userId, profile, error } = useAuth();
  const leave = useLeavePortal();
  if (!configured)
    return (
      <Centered>
        <h1 className="font-display text-2xl text-foreground">Portal not connected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The club portal is temporarily unavailable. Please try again later.
        </p>
      </Centered>
    );
  if (loading)
    return (
      <Centered>
        <p className="text-sm text-muted-foreground">Loading your portal…</p>
      </Centered>
    );
  if (!userId) return <Navigate to="/login" />;
  if (!profile)
    return (
      <Centered>
        <h1 className="font-display text-2xl text-foreground">Profile not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "Your account has no club profile yet. Please contact a director."}
        </p>
        <Button className="mt-5" variant="outline" onClick={() => void leave()}>
          Sign out
        </Button>
      </Centered>
    );
  if (profile.status !== "approved") {
    return (
      <Centered>
        <h1 className="font-display text-2xl text-foreground">
          {profile.status === "pending" ? "Awaiting approval" : "Request declined"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {profile.status === "pending"
            ? "An admin must approve your account before you can enter the portal."
            : "An admin has declined this account. Please speak to a director."}
        </p>
        <Button className="mt-5" variant="outline" onClick={() => void leave()}>
          Sign out
        </Button>
      </Centered>
    );
  }
  if (!canAccess(profile.role, portal)) return <Navigate to={homePath(profile.role)} />;
  return <>{children}</>;
}

export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function PortalShell({
  portal,
  title,
  sections = [],
  children,
}: {
  portal: Portal;
  title: string;
  /** Panel titles to list as in-page shortcuts. */
  sections?: string[];
  children: ReactNode;
}) {
  const { profile } = useAuth();
  const leave = useLeavePortal();
  const demo = useDemoMode();
  const reachable = (Object.keys(portalPaths) as Portal[]).filter(
    (p) => profile && canAccess(profile.role, p),
  );
  return (
    <div className="portal-bg min-h-screen text-foreground">
      {demo && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-center gap-3 bg-primary px-4 py-2 text-center text-xs text-primary-foreground"
        >
          <span>Development demo — sample data only, not real club records.</span>
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => {
              void resetDemoData().then(() => window.location.reload());
            }}
          >
            Reset demo data
          </button>
        </div>
      )}
      <header className="glass-bar sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo}
              alt="Prudence Connect Club"
              width="36"
              height="36"
              className="rounded-full"
            />
            <span className="font-display text-sm tracking-wide">Connect Club</span>
          </Link>
          <nav aria-label="Portal navigation" className="flex flex-wrap gap-1">
            {reachable.map((p) => (
              <Link
                key={p}
                to={portalPaths[p]}
                className={`rounded-md px-3 py-1.5 text-sm ${p === portal ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {portalLabels[p]}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-right text-xs">
            <div>
              <div className="font-medium">{profile?.full_name}</div>
              <div className="text-muted-foreground">
                {profile ? profile.rank_title || roleLabels[profile.role] : ""}
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={() => void leave()}>
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl">{title}</h1>
        {sections.length > 0 && (
          <nav aria-label="Jump to a section" className="mt-4 flex flex-wrap gap-2">
            {sections.map((name) => (
              <a key={name} href={`#${slug(name)}`} className="chip-glass">
                {name}
              </a>
            ))}
          </nav>
        )}
        <div className="mt-6 grid gap-5">{children}</div>
      </main>
    </div>
  );
}

export function Panel({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section id={slug(title)} className="glass-card scroll-mt-24 p-5 sm:p-6">
      <h2 className="font-display text-lg">{title}</h2>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ErrorLine({ message }: { message: string }) {
  return message ? (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  ) : null;
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
export const fieldClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";
