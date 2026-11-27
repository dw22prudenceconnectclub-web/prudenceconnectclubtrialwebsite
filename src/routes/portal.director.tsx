import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { ProfileCard } from "@/components/portal/member";
import {
  AnnouncementComposer,
  AttendancePanel,
  DutyAssignmentPanel,
  InboxPanel,
} from "@/components/portal/director";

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
        <InboxPanel />
        <AttendancePanel />
        <DutyAssignmentPanel />
        <AnnouncementComposer />
      </PortalShell>
    </PortalGate>
  );
}
