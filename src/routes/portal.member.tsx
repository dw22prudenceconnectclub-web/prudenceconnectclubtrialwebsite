import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { PortalOverview } from "@/components/portal/dashboard";
import { MemberEvents } from "@/components/portal/events";
import { siteHead } from "@/components/site/page";
import {
  AnnouncementsPanel,
  AttendancePanel,
  ContactDirectorsPanel,
  BugReportPanel,
  DutiesPanel,
  ProfileCard,
  SessionsPanel,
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
      <PortalShell
        portal="member"
        title="Member portal"
        sections={[
          "My profile",
          "Announcements",
          "My duties",
          "Sessions",
          "My attendance",
          "Message the directors",
          "Report a problem",
        ]}
      >
        <PortalOverview portal="member" />
        <ProfileCard />
        <MemberEvents />
        <AnnouncementsPanel />
        <DutiesPanel />
        <SessionsPanel />
        <AttendancePanel />
        <ContactDirectorsPanel />
        <BugReportPanel />
      </PortalShell>
    </PortalGate>
  );
}
