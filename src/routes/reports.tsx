import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { MonthlyReportsView } from "@/components/site/reports";
import { useToday } from "@/hooks/use-site-effects";

const description =
  "Month-by-month record of Prudence Connect Club events, generated from the club’s published event list.";

export const Route = createFileRoute("/reports")({
  head: () => siteHead("Monthly reports", description),
  component: ReportsPage,
});

function ReportsPage() {
  const today = useToday();
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Reports"
        title="The month in review."
        intro="A plain record of what the club ran each month. Reports are generated from the published event list, so they change only when the record does."
      />
      <MonthlyReportsView today={today ?? ""} />
    </SiteLayout>
  );
}
