import { createFileRoute } from "@tanstack/react-router";
import { Panel, PortalGate, PortalShell } from "@/components/portal/ui";
import { ProfileCard } from "@/components/portal/member";

export const Route = createFileRoute("/portal/admin")({
  head: () => ({
    meta: [
      { title: "Admin Portal — Prudence Connect Club" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPortal,
});

function AdminPortal() {
  return (
    <PortalGate portal="admin">
      <PortalShell portal="admin" title="President / Admin portal">
        <ProfileCard />
        <Panel
          title="Coming next"
          note="Approving sign-ups, assigning roles and ranks, and choosing who appears on the public board are the next screens."
        >
          <p className="text-sm text-muted-foreground">
            Access control is already live: only approved admins can open this page.
          </p>
        </Panel>
      </PortalShell>
    </PortalGate>
  );
}
