import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { AccountSecurityPanel } from "@/components/portal/account";
import { PortalOverview } from "@/components/portal/dashboard";
import { ProfileCard } from "@/components/portal/member";
import {
  ApprovalsPanel,
  MembersOverviewPanel,
  OverviewPanel,
  PeoplePanel,
  SiteTextPanel,
} from "@/components/portal/admin";
import { AttendancePanel, InboxPanel } from "@/components/portal/director";
import { AnnouncementManager, DutyManager, SessionManager } from "@/components/portal/staff";
import { BugTriage, HealthPanel, MediaManager } from "@/components/portal/admin-tools";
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
      <PortalShell
        portal="admin"
        title="President / Admin portal"
        sections={[
          "My profile",
          "Overview",
          "Members overview",
          "Sign-up approvals",
          "People and ranks",
          "Announcements",
          "Duties",
          "Sessions",
          "Attendance marking",
          "Message inbox",
          "Videos and reels",
          "Bug reports",
          "Website health",
          "Website text",
          "Account security",
        ]}
      >
        <PortalOverview portal="admin" />
        <ProfileCard />
        <OverviewPanel />
        <MembersOverviewPanel />
        <ApprovalsPanel />
        <PeoplePanel />
        <AnnouncementManager />
        <DutyManager />
        <SessionManager />
        <AttendancePanel />
        <InboxPanel />
        <MediaManager />
        <BugTriage />
        <HealthPanel />
        <SiteTextPanel />
        <AccountSecurityPanel />
      </PortalShell>
    </PortalGate>
  );
}
