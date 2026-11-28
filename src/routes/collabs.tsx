import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { Collaborate } from "@/components/site/sections";

const description =
  "Community organisations, learning partners, fellow Interact clubs and youth organisations can propose a collaboration with Prudence Connect Club.";

export const Route = createFileRoute("/collabs")({
  head: () => siteHead("Collaborate", description),
  component: CollabsPage,
});

function CollabsPage() {
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Partnerships"
        title="Open to collaboration."
        intro="The club welcomes partnerships that create genuine value for students and the community. No partner is listed unless it has been confirmed."
      />
      <Collaborate showHeading={false} />
    </SiteLayout>
  );
}
