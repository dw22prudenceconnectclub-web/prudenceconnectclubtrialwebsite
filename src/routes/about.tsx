import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { AboutStory } from "@/components/site/about-story";
import { Stats } from "@/components/site/sections";

const description =
  "Learn about Prudence Connect Club, the Interact Club of Prudence School, Dwarka, its four Avenues of Service and how a project runs.";

export const Route = createFileRoute("/about")({
  head: () => siteHead("About", description),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="About the club"
        title="Young people committed to service."
        intro="Prudence Connect Club links the energy of students with Rotary’s tradition of service, through four Avenues of Service."
      />
      <Stats />
      <AboutStory />
    </SiteLayout>
  );
}
