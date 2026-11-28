import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageEmpty, PageHeading, siteHead } from "@/components/site/page";
import { hasMedia, Media } from "@/components/site/sections";

const description = "Reels and videos published by Prudence Connect Club.";

export const Route = createFileRoute("/media")({
  head: () => siteHead("Media", description),
  component: MediaPage,
});

function MediaPage() {
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Gallery"
        title="The club in motion."
        intro="Highlights from projects and events. Media loads only when you press play."
      />
      {hasMedia ? (
        <Media showHeading={false} />
      ) : (
        <PageEmpty>
          No reels or videos have been published yet. Official links will appear here once they are
          approved.
        </PageEmpty>
      )}
    </SiteLayout>
  );
}
