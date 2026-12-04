import { Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { DocumentUploader } from "@/components/portal/documents";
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
        {profile.status === "pending" && (
          <div className="mt-6 grid justify-items-center gap-2">
            <h2 className="text-sm font-medium text-foreground">
              Add your formal photo and ID card
            </h2>
            <DocumentUploader />
          </div>
        )}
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

const PortalSectionContext = createContext("home");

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
  const [activeSection, setActiveSection] = useState("home");
  const leave = useLeavePortal();
  const demo = useDemoMode();
  const reachable = (Object.keys(portalPaths) as Portal[]).filter(
    (p) => profile && canAccess(profile.role, p),
  );
  const initials = (profile?.full_name || "PCC")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="portal-shell">
      {demo && (
        <div role="status" className="portal-demo">
          <span>Development demo — sample data only, not real club records.</span>
          <button
            type="button"
            onClick={() => {
              void resetDemoData().then(() => window.location.reload());
            }}
          >
            Reset demo data
          </button>
        </div>
      )}
      <div className="portal-layout">
        <aside className="portal-sidebar">
          <Link to="/" className="portal-brand">
            <img src={logo} alt="" width="44" height="44" />
            <span>
              <strong>Connect Club</strong>
              <small>Member portal</small>
            </span>
          </Link>

          <div className="portal-side-group">
            <span className="tile-label">Your portals</span>
            <nav className="portal-nav" aria-label="Portal navigation">
              {reachable.map((p) => (
                <Link key={p} to={portalPaths[p]} aria-current={p === portal ? "page" : undefined}>
                  <span className="portal-nav-dot" aria-hidden="true" />
                  {portalLabels[p]}
                </Link>
              ))}
            </nav>
          </div>

          {sections.length > 0 && (
            <div className="portal-side-group">
              <span className="tile-label">Workspace</span>
              <nav className="portal-jump" aria-label="Jump to a section">
                <Button variant={activeSection === "home" ? "secondary" : "ghost"} aria-pressed={activeSection === "home"} onClick={() => setActiveSection("home")}>Home</Button>
                {sections.map((name) => (
                  <Button key={name} variant={activeSection === slug(name) ? "secondary" : "ghost"} aria-pressed={activeSection === slug(name)} onClick={() => setActiveSection(slug(name))}>
                    {name}
                  </Button>
                ))}
              </nav>
            </div>
          )}

          <div className="portal-side-foot">
            <div className="portal-avatar" aria-hidden="true">
              {initials}
            </div>
            <div>
              <strong>{profile?.full_name || "Club member"}</strong>
              <small>{profile ? profile.rank_title || roleLabels[profile.role] : ""}</small>
            </div>
          </div>
        </aside>

        <div className="portal-main">
          <header className="portal-topbar">
            <div>
              <span className="tile-label">Club portal</span>
              <h1>{title}</h1>
            </div>
            <Button variant="outline" size="sm" onClick={() => void leave()}>
              <LogOut /> Sign out
            </Button>
          </header>
          <main className="portal-content">
            <PortalSectionContext.Provider value={activeSection}>
              <div className={`dash ${activeSection === "home" ? "portal-home-view" : "portal-section-view"}`}>{children}</div>
            </PortalSectionContext.Provider>
          </main>
        </div>
      </div>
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
  const activeSection = useContext(PortalSectionContext);
  if (activeSection !== slug(title)) return null;
  return (
    <section id={slug(title)} className="tile panel scroll-mt-24">
      <div className="tile-head">
        <div>
          <h2 className="tile-title">{title}</h2>
          {note && <p className="tile-sub">{note}</p>}
        </div>
      </div>
      {children}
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
