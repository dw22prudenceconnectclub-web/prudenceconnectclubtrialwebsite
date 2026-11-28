import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Award, BadgeCheck, HeartHandshake, Handshake, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SiteLayout } from "@/components/site/chrome";
import { PageHeading, siteHead } from "@/components/site/page";
import { awards, recognition } from "@/data/club";

const description =
  "How Prudence Connect Club recognises participation and service, and the record of published awards and certificates.";

export const Route = createFileRoute("/awards")({
  head: () => siteHead("Awards and certificates", description),
  component: AwardsPage,
});

const icons = [BadgeCheck, Award, Handshake] as const;

function AwardsPage() {
  return (
    <SiteLayout>
      <PageHeading
        eyebrow="Recognition"
        title="Awards and certificates."
        intro="Certificates mark participation; recognition marks service. Recipients are published only after the secretary records them in the portal."
      />

      <section className="section" aria-labelledby="recognition-heading">
        <div className="site-container">
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">How recognition works</div>
              <h2 id="recognition-heading">Three kinds of recognition.</h2>
            </div>
            <p className="section-intro">
              The club keeps its recognition simple and tied to a real event or a completed duty.
            </p>
          </div>
          <div className="award-grid">
            {recognition.map((item, index) => {
              const Icon = icons[index] ?? Award;
              return (
                <Reveal className="tile award-card" key={item.key} delay={index * 80}>
                  <span className="icon-chip icon-chip--lg">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section award-roll" aria-labelledby="roll-heading">
        <div className="site-container">
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Published record</div>
              <h2 id="roll-heading">The awards roll.</h2>
            </div>
          </div>
          {awards.length === 0 ? (
            <Reveal className="tile award-empty">
              <span className="icon-chip icon-chip--lg">
                <Lock aria-hidden="true" />
              </span>
              <div>
                <h3>No awards have been published yet.</h3>
                <p>
                  The secretary records each award with its recipient, event and date. Until that
                  record exists, this page stays empty rather than showing names the club has not
                  confirmed.
                </p>
                <div className="award-actions">
                  <Button variant="outline" asChild>
                    <Link to="/login">
                      Member sign in <ArrowRight />
                    </Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/events">See the event record</Link>
                  </Button>
                </div>
              </div>
            </Reveal>
          ) : (
            <ul className="award-list">
              {awards.map((award) => (
                <li className="tile" key={`${award.title}-${award.recipient}`}>
                  <HeartHandshake aria-hidden="true" />
                  <div>
                    <h3>{award.title}</h3>
                    <p>{award.recipient}</p>
                    <small>
                      {award.event} · {award.date}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
