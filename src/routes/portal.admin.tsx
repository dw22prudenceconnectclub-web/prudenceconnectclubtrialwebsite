import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { ProfileCard } from "@/components/portal/member";
import { ApprovalsPanel, OverviewPanel, PeoplePanel } from "@/components/portal/admin";
import { siteHead } from "@/components/site/page";

export const Route = createFileRoute("/portal/admin")({
  head: () => ({
    meta: [
      ...siteHead(
        "President / Admin Portal",
        "Review club membership requests and manage approved roles, ranks and board visibility.",
      ).meta,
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
