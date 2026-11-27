import { createFileRoute } from "@tanstack/react-router";
import { Panel, PortalGate, PortalShell } from "@/components/portal/ui";
import { ProfileCard } from "@/components/portal/member";

export const Route = createFileRoute("/portal/director")({
  head: () => ({
    meta: [
      { title: "Director Portal — Prudence Connect Club" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DirectorPortal,
});

function DirectorPortal() {
  return (
    <PortalGate portal="director">
      <PortalShell portal="director" title="Director portal">
        <ProfileCard />
        <Panel
          title="Coming next"
          note="Inbox for member messages, announcements, duty assignment and attendance marking are built in the API layer and are the next screens."
        >
          <p className="text-sm text-muted-foreground">
            Access control is already live: only approved directors, secretaries and admins can open
            this page.
          </p>
        </Panel>
      </PortalShell>
    </PortalGate>
  );
}
