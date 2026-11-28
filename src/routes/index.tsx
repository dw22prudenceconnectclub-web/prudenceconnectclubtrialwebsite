import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HomePage } from "@/components/site/home-page";
import { SiteLayout } from "@/components/site/chrome";
import { IntroSplash } from "@/components/site/intro";
import { siteHead } from "@/components/site/page";
import { useToday } from "@/hooks/use-site-effects";

const title = "Service Above Self";
const description =
  "The student-led Interact Club of Prudence School, Dwarka. Explore our events, Avenues of Service, reports and ways to take part — all on one page.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const event = typeof search["event"] === "string" ? search["event"] : "";
    // Omit the key when empty so links to "/" stay valid without a query string.
    return event ? { event } : {};
  },
  head: () => siteHead(title, description),
  component: Index,
});

function Index() {
  const today = useToday();
  const event = Route.useSearch().event ?? "";
  const navigate = useNavigate();
  return (
    <SiteLayout>
      <IntroSplash />
      <div id="home-content" className="intro-after">
        <HomePage
          today={today ?? ""}
          selectedEvent={event}
          onSelectEvent={(selected) => {
            void navigate({ to: "/", search: { event: selected }, replace: true });
          }}
        />
      </div>
    </SiteLayout>
  );
}
