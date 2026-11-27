import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageEmpty, PageHeading, siteHead } from "@/components/site/page";
import { PublicBoardView } from "@/components/site/sections";
import { board } from "@/data/club";
import { useAuth } from "@/hooks/use-auth";
import { useLoad } from "@/hooks/use-load";
import { listPublicBoard } from "@/lib/portal-api";

const description =
  "The Prudence Connect Club board, published by an administrator. Names and ranks only.";

export const Route = createFileRoute("/board")({
  head: () => siteHead("Board", description),
  component: BoardPage,
});

// Offline fallback: the static board from club.ts, which stays empty until names are approved.
const staticPeople = board
  .filter((person) => person.name)
  .map((person) => ({ full_name: person.name, rank_title: person.role }));

function BoardPage() {
  const { configured } = useAuth();
  const { data, loading, error } = useLoad(
    () => (configured ? listPublicBoard() : Promise.resolve([])),
    [],
  );
  const people = configured ? data : staticPeople;
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Leadership"
        title="Meet the Board."
        intro="The student team responsible for the club’s direction and programmes. Only people an administrator has approved are listed."
      />
      {error && (
        <PageEmpty>
          The live board could not be loaded ({error}). Nothing is shown in its place.
        </PageEmpty>
      )}
      {!error && configured && loading && people.length === 0 ? (
        <PageEmpty>Loading the board…</PageEmpty>
      ) : people.length > 0 ? (
        <PublicBoardView people={people} />
      ) : (
        !error && (
          <PageEmpty>
            The board has not been published yet. Names appear here only after an administrator
            approves them.
          </PageEmpty>
        )
      )}
    </SiteLayout>
  );
}
