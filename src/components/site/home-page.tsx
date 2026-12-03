import { Fragment } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, BadgeCheck, Handshake, HeartHandshake, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { AboutStory } from "@/components/site/about-story";
import { EventsExplorer } from "@/components/site/events-explorer";
import { FaqList, HelpDesk } from "@/components/site/help-desk";
import { PageEmpty } from "@/components/site/page";
import { Participate } from "@/components/site/participate";
import { MonthlyReportsView } from "@/components/site/reports";
import { Collaborate, Hero, Media, PublicBoardView, Stats } from "@/components/site/sections";
import {
  BoardPlaceholder,
  Marquee,
  MediaPlaceholder,
  PhotoFrame,
  SectionRail,
} from "@/components/site/showcase";
import { awards, board, media, recognition } from "@/data/club";
import { useAuth } from "@/hooks/use-auth";
import { useLoad } from "@/hooks/use-load";
import { useActiveSection } from "@/hooks/use-site-effects";
import { useSiteText } from "@/hooks/use-site-text";
import { publicSectionIds, type PublicSectionId } from "@/lib/site-navigation";
import { listPublicBoard } from "@/lib/portal-api";

const recognitionIcons = [BadgeCheck, Award, Handshake] as const;

const exploreCards: { id: PublicSectionId; label: string; title: string; text: string }[] = [
  {
    id: "about",
    label: "The club",
    title: "About the club",
    text: "Our Avenues of Service and the Rotary partnership behind the club.",
  },
  {
    id: "events",
    label: "Programme",
    title: "Events",
    text: "Every published project, workshop and initiative.",
  },
  {
    id: "collaborate",
    label: "Partners",
    title: "Collaborate",
    text: "The partners we welcome and how to reach us.",
  },
  {
    id: "participate",
    label: "Take action",
    title: "Participate",
    text: "Register your interest in an upcoming event.",
  },
  {
    id: "help",
    label: "Support",
    title: "Help",
    text: "Answers to common questions and how to ask us more.",
  },
];

function ExploreSection() {
  const t = useSiteText();
  return (
    <section id="explore" className="section" aria-labelledby="explore-heading">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Explore</div>
            <h2 id="explore-heading">{t("home.explore.title")}</h2>
          </div>
          <p className="section-intro">{t("home.explore.intro")}</p>
        </div>
        <div className="home-links">
          {exploreCards.map((card, index) => (
            <Fragment key={card.id}>
              <a className="home-link" href={`#${card.id}`}>
                <span className="home-link-label">{card.label}</span>
                <h2>{card.title}</h2>
                <p>{card.text}</p>
              </a>
              {index === 0 && (
                <Reveal className="photo-tile" delay={80}>
                  <PhotoFrame />
                </Reveal>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <div id="about" className="anchor-section">
      <AboutStory />
    </div>
  );
}

function EventsSection({ today }: { today: string }) {
  return (
    <div id="events" className="anchor-section">
      <EventsExplorer today={today} />
    </div>
  );
}

function ReportsSection({ today }: { today: string }) {
  return (
    <div id="reports" className="anchor-section">
      <MonthlyReportsView today={today} />
    </div>
  );
}

function AwardsSection() {
  return (
    <section id="awards" className="section award-section" aria-labelledby="awards-heading">
      <div className="site-container">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow">Recognition</div>
            <h2 id="awards-heading">Awards and certificates.</h2>
          </div>
          <p className="section-intro">
            Certificates mark participation; recognition marks service. Recipients are published
            only after the secretary records them in the portal.
          </p>
        </div>

        <div className="award-grid">
          {recognition.map((item, index) => {
            const Icon = recognitionIcons[index] ?? Award;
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

        <div className="award-roll">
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
                  record exists, this section stays empty rather than showing names the club has not
                  confirmed.
                </p>
                <div className="award-actions">
                  <Button variant="outline" asChild>
                    <Link to="/login">
                      Member sign in <ArrowRight />
                    </Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <a href="#events">See the event record</a>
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
      </div>
    </section>
  );
}

function CollaborateSection() {
  return (
    <div id="collaborate" className="anchor-section">
      <Collaborate />
    </div>
  );
}

function MediaSection() {
  return (
    <div id="media" className="anchor-section">
      <Media
        emptyNote={<MediaPlaceholder items={media.map(({ title, kind }) => ({ title, kind }))} />}
      />
    </div>
  );
}

const staticPeople = board
  .filter((person) => person.name)
  .map((person) => ({ full_name: person.name, rank_title: person.role }));

function BoardSection() {
  const { configured } = useAuth();
  const { data, loading, error } = useLoad(
    () => (configured ? listPublicBoard() : Promise.resolve([])),
    [],
  );
  const people = configured ? data : staticPeople;

  return (
    <div id="board" className="anchor-section">
      {error ? (
        <BoardPlaceholder
          roles={board.map((person) => person.role)}
          note="The live board could not be loaded. Names stay hidden until an administrator publishes them."
        />
      ) : configured && loading && people.length === 0 ? (
        <PageEmpty>Loading the board…</PageEmpty>
      ) : people.length > 0 ? (
        <PublicBoardView people={people} />
      ) : (
        <BoardPlaceholder roles={board.map((person) => person.role)} />
      )}
    </div>
  );
}

function ParticipateSection({
  selected,
  onSelectEvent,
  today,
}: {
  selected: string;
  onSelectEvent: (title: string) => void;
  today: string;
}) {
  return (
    <div id="participate" className="anchor-section">
      <Participate selected={selected} onSelectEvent={onSelectEvent} today={today} showHeading />
    </div>
  );
}

function HelpSection() {
  const t = useSiteText();
  return (
    <div id="help" className="anchor-section">
      <section className="section help-section" aria-labelledby="help-desk-heading">
        <div className="site-container">
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow">Help</div>
              <h2 id="help-desk-heading">{t("help.title")}</h2>
            </div>
            <p className="section-intro">
              Send a message to the directors, or search the answers below about joining, approval,
              the club record and the portal.
            </p>
          </div>
          <HelpDesk />
        </div>
      </section>
      <section className="section faq-section" aria-labelledby="faq-heading">
        <div className="site-container faq-layout">
          <div className="faq-intro">
            <div className="eyebrow">FAQ</div>
            <h2 id="faq-heading">{t("help.faq")}</h2>
            <p>
              The short answers to the things people ask most. If your question is not here, use the
              message box above.
            </p>
          </div>
          <FaqList />
        </div>
      </section>
    </div>
  );
}

/** The whole public site: one document, anchored sections, no page-to-page jumps. */
export function HomePage({
  today,
  selectedEvent,
  onSelectEvent,
}: {
  today: string;
  selectedEvent: string;
  onSelectEvent: (title: string) => void;
}) {
  const active = useActiveSection(publicSectionIds);
  return (
    <>
      <SectionRail active={active} />
      <Hero today={today} />
      <Stats />
      <Marquee />
      <ExploreSection />
      <AboutSection />
      <EventsSection today={today} />
      <ReportsSection today={today} />
      <AwardsSection />
      <CollaborateSection />
      <MediaSection />
      <BoardSection />
      <ParticipateSection selected={selectedEvent} onSelectEvent={onSelectEvent} today={today} />
      <HelpSection />
    </>
  );
}
