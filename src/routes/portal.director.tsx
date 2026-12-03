import { createFileRoute } from "@tanstack/react-router";
import { PortalGate, PortalShell } from "@/components/portal/ui";
import { AccountSecurityPanel } from "@/components/portal/account";
import { PortalOverview } from "@/components/portal/dashboard";
import { BugReportPanel, ProfileCard } from "@/components/portal/member";
import { siteHead } from "@/components/site/page";
import { AttendancePanel, InboxPanel } from "@/components/portal/director";
import { AnnouncementManager, DutyManager, SessionManager } from "@/components/portal/staff";

export const Route = createFileRoute("/portal/director")({
  head: () => ({
    meta: [
      ...siteHead(
        "Director Portal",
        "Manage club attendance, announcements, assigned duties and the directors’ inbox.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DirectorPortal,
});

function DirectorPortal() {
  return (
    <PortalGate portal="director">
      <PortalShell
        portal="director"
        title="Director portal"
        sections={[
          "My profile",
          "Message inbox",
          "Sessions",
          "Attendance marking",
          "Duties",
          "Announcements",
          "Report a problem",
          "Account security",
        ]}
      >
        <PortalOverview portal="director" />
        <ProfileCard />
        <InboxPanel />
        <SessionManager />
        <AttendancePanel />
        <DutyManager />
        <AnnouncementManager />
        <BugReportPanel />
        <AccountSecurityPanel />
      </PortalShell>
    </PortalGate>
  );
}
