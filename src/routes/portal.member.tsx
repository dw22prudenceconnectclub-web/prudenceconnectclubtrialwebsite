import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { MemberEvents } from "@/components/portal/events";
import { siteHead } from "@/components/site/page";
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
      ...siteHead(
        "Member Portal",
        "Club events, announcements, duties, personal attendance and messages to directors.",
      ).meta,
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
        <MemberEvents />
        <AnnouncementsPanel />
        <DutiesPanel />
        <AttendancePanel />
        <ContactDirectorsPanel />
      </PortalShell>
    </PortalGate>
  );
}
