import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { AskDirectors } from "@/components/site/event-actions";
import { contact, faqs, hasContact } from "@/data/club";

const description =
  "Answers to common questions about Prudence Connect Club, participation, membership and collaboration.";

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
        intro="How to join, how approval works, what the club keeps and where to find the portal."
      />
      <section className="section help-section" aria-labelledby="faq-heading">
        <div className="site-container help-layout">
          <div>
            <h2 id="faq-heading">Common questions</h2>
            <div className="faq-list">
              {faqs.map((item) => (
                <article key={item.question}>
                  <h3>{item.question}</h3>
                  <p>{item.answer}</p>
                </article>
              ))}
            </div>
          </div>
          <aside className="help-aside" aria-label="Contact and support">
            <h2>Contact</h2>
            {hasContact ? (
              <ul>
                {contact.email && (
                  <li>
                    <strong>Email</strong>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                {contact.phone && (
                  <li>
                    <strong>Phone</strong>
                    <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>
                  </li>
                )}
                {contact.advisor && (
                  <li>
                    <strong>Faculty advisor</strong>
                    <span>{contact.advisor}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p>
                Contact details and the faculty advisor have not been published yet. Please speak to
                a member of the board at Prudence School.
              </p>
            )}
            <div className="help-inbox">
              <h3>Already have an account?</h3>
              <AskDirectors />
            </div>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}
