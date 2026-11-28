import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { Events } from "@/components/site/sections";
import { useToday } from "@/hooks/use-site-effects";

const description =
  "Projects, workshops, webinars and competitions run by Prudence Connect Club, with calendar exports and participation.";

export const Route = createFileRoute("/events")({
  head: () => siteHead("Events", description),
  component: EventsPage,
});

function EventsPage() {
  const today = useToday();
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Programme"
        title="Events and initiatives."
        intro="A record of the club’s projects. Upcoming events are open for participation; past events are marked as completed."
      />
      <Events today={today ?? ""} showHeading={false} />
    </SiteLayout>
  );
}
