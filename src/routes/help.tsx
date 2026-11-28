import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { FaqList, HelpDesk } from "@/components/site/help-desk";

const description =
  "Ask the club a question or find answers about participation, approval, membership and the portal.";

export const Route = createFileRoute("/help")({
  head: () => siteHead("Help", description),
  component: HelpPage,
});

function HelpPage() {
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Help"
        title="Questions, answered."
        intro="Send a message to the directors, or search the answers below about joining, approval, the club record and the portal."
      />
      <section className="section help-section" aria-labelledby="help-desk-heading">
        <div className="site-container">
          <h2 id="help-desk-heading" className="sr-only">
            Contact the club
          </h2>
          <HelpDesk />
        </div>
      </section>
      <section className="section faq-section" aria-labelledby="faq-heading">
        <div className="site-container faq-layout">
          <div className="faq-intro">
            <div className="eyebrow">FAQ</div>
            <h2 id="faq-heading">Common questions.</h2>
            <p>
              The short answers to the things people ask most. If your question is not here, use the
              message box above.
            </p>
          </div>
          <FaqList />
        </div>
      </section>
    </SiteLayout>
  );
}
