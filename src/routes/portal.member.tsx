import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import {
  AnnouncementsPanel,
  AttendancePanel,
  ContactDirectorsPanel,
  DutiesPanel,
  ProfileCard,
} from "@/components/portal/member";

export const Route = createFileRoute("/portal/member")({
  head: () => ({
    meta: [
      { title: "Member Portal — Prudence Connect Club" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MemberPortal,
});

function MemberPortal() {
  return (
    <PortalGate portal="member">
      <PortalShell portal="member" title="Member portal">
        <ProfileCard />
        <AnnouncementsPanel />
        <DutiesPanel />
        <AttendancePanel />
        <ContactDirectorsPanel />
      </PortalShell>
    </PortalGate>
  );
}
