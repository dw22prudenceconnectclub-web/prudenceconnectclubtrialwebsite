import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/chrome";
import { IntroSplash } from "@/components/site/intro";
import { siteHead } from "@/components/site/page";
import { Hero, Stats } from "@/components/site/sections";
import { useToday } from "@/hooks/use-site-effects";

const title = "Service Above Self";
const description =
  "The student-led Interact Club of Prudence School, Dwarka. Explore our events, learn about our Avenues of Service and register to participate.";

export const Route = createFileRoute("/")({
  head: () => siteHead(title, description),
  component: Index,
});

const links = [
  { to: "/about", title: "About the club", text: "Our Avenues of Service and Rotary partnership." },
  { to: "/events", title: "Events", text: "Projects, workshops, webinars and competitions." },
  { to: "/collabs", title: "Collaborate", text: "The partners we welcome and how to reach us." },
  { to: "/join", title: "Participate", text: "Register your interest in an upcoming event." },
  { to: "/help", title: "Help", text: "Answers to common questions and contact details." },
] as const;

function Index() {
  const today = useToday();
  return (
    <SiteLayout>
      <IntroSplash />
      <div id="home-content" className="intro-after">
        <Hero today={today} />
        <Stats />
        <section className="section" aria-labelledby="explore-heading">
          <div className="site-container">
            <div className="section-heading reveal">
              <div>
                <div className="eyebrow">Explore</div>
                <h2 id="explore-heading">Find your way around.</h2>
              </div>
              <p className="section-intro">
                Each part of the club has its own page, so you can get straight to what you need.
              </p>
            </div>
            <div className="home-links">
              {links.map((link) => (
                <Link className="home-link" to={link.to} key={link.to}>
                  <h2>{link.title}</h2>
                  <p>{link.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
