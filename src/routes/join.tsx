import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { Participate } from "@/components/site/participate";
import { useToday } from "@/hooks/use-site-effects";

const description =
  "Register your interest in an upcoming Prudence Connect Club event. For Prudence School students; every registration is reviewed.";

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>) => ({
    event: typeof search["event"] === "string" ? search["event"] : "",
  }),
  head: () => siteHead("Participate", description),
  component: JoinPage,
});

function JoinPage() {
  const { event } = Route.useSearch();
  const navigate = useNavigate();
  const today = useToday();
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Participation"
        title="Take part."
        intro="Register your interest in an upcoming event. Every registration is reviewed and confirmed by the club; nothing is claimed as sent until the form is connected."
      />
      <Participate
        selected={event}
        onSelectEvent={(title) => {
          void navigate({ to: "/join", search: { event: title }, replace: true });
        }}
        today={today ?? ""}
        showHeading={false}
      />
    </SiteLayout>
  );
}
