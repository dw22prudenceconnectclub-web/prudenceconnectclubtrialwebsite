import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { ProfileCard } from "@/components/portal/member";
import { ApprovalsPanel, OverviewPanel, PeoplePanel } from "@/components/portal/admin";

export const Route = createFileRoute("/portal/admin")({
  head: () => ({
    meta: [
      { title: "President / Admin Portal — Prudence Connect Club" },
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
        <OverviewPanel />
        <ApprovalsPanel />
        <PeoplePanel />
      </PortalShell>
    </PortalGate>
  );
}
