import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowDown, Menu, X, Users, HeartHandshake, BriefcaseBusiness, Globe2, Cog, Instagram, Youtube, Play, UserRound, Check, CircleCheck, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ClubGear } from "@/components/club-gear";
import logo from "@/assets/logo.jpeg.asset.json";
import { stats, statItems, categories, filterEvents, collabs, media, board, socialLinks, type Category } from "@/data/club";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Prudence Connect Club — Service Above Self" },
    { name: "description", content: "Meet the student-led Interact Club of Prudence School, Dwarka. Explore our events, community impact, and opportunities to serve." },
    { property: "og:title", content: "Prudence Connect Club — Service Above Self" },
    { property: "og:description", content: "Student-led service. Shared purpose. Explore our impact and join Prudence Connect Club, Rotary District 3011." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Index,
});
const navItems = ["About", "Impact", "Events", "Collabs", "Media", "Join"];
const pillars = [
  { title: "Club Service", icon: Users, text: "Building friendships, growing as leaders, and strengthening our club." },
  { title: "Community Service", icon: HeartHandshake, text: "Listening to local needs and showing up where it matters." },
  { title: "Vocational Service", icon: BriefcaseBusiness, text: "Discovering skills and careers with purpose and integrity." },
  { title: "International Service", icon: Globe2, text: "Connecting across borders for a kinder, more understanding world." },
];
function Brand() { return <a className="brand" href="/" aria-label="Prudence Connect Club home"><img src={logo.url} alt="Prudence Connect Club logo" width="52" height="52" /><div><div className="brand-name">Prudence Connect Club</div><div className="brand-sub">Interact · District 3011</div></div></a>; }
function Counter({ value }: { value: number }) {
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => { const progress = Math.min((now - start) / 1100, 1); setCount(Math.round(value * (1 - Math.pow(1 - progress, 3)))); if (progress < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    }, { threshold: .5 });
    if (ref.current) observer.observe(ref.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span className="stat-number" ref={ref} aria-label={String(value)}><span aria-hidden="true">{count}</span></span>;
}
function MediaTile({ item }: { item: (typeof media)[number] }) {
  const [playing, setPlaying] = useState(false);
  return <div className="media-tile">{playing && item.url ? <iframe src={item.url} title={item.title} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" /> : <>{item.thumbnail && <img className="media-thumbnail" src={item.thumbnail} alt={item.title} loading="lazy" />}<ClubGear className="media-gear" /><img className="media-logo" src={logo.url} alt="" loading="lazy" /><Button variant="heroOutline" size="icon" className="play-button" aria-label={item.url ? `Play ${item.title}` : `${item.title} — video coming soon`} disabled={!item.url} onClick={() => setPlaying(true)}><Play /></Button><div className="media-caption"><h3>{item.title}</h3><small>{item.url ? item.kind : "Video coming soon"}</small></div></>}</div>;
}
function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState<Category>("All events");
  const [mediaTab, setMediaTab] = useState<"Reels" | "YouTube">("Reels");
  const [submitted, setSubmitted] = useState(false);
  return <>
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-gold focus:text-gold-foreground focus:p-4">Skip to content</a>
    <header className="navbar"><div className="site-container nav-inner"><Brand /><nav className="desktop-nav" aria-label="Main navigation">{navItems.map(item => <a className="nav-link" href={`#${item.toLowerCase()}`} key={item}>{item}</a>)}<Button variant="gold" asChild className="text-xs"><Link to="/login">Member Login <ArrowRight /></Link></Button></nav><Button variant="nav" size="icon" className="mobile-menu-button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button></div>{menuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">{navItems.map(item => <a href={`#${item.toLowerCase()}`} key={item} onClick={() => setMenuOpen(false)}>{item}</a>)}<Button variant="gold" asChild><Link to="/login">Member Login <ArrowRight /></Link></Button></nav>}</header>
    <main id="main">
      <section className="hero" aria-labelledby="hero-heading"><ClubGear className="hero-gear" /><ClubGear className="hero-gear-small" /><div className="site-container hero-content reveal"><div className="eyebrow">Young minds. Meaningful change.</div><h1 id="hero-heading">Service Above Self,<br /><em>Run by Students.</em></h1><p className="hero-copy">We’re Prudence Connect Club — young changemakers at Prudence School, Dwarka, turning compassion into action.</p><div className="hero-actions"><Button variant="gold" asChild><a href="#events">See Our Events <ArrowRight /></a></Button><Button variant="heroOutline" asChild><a href="#join">Join the Club <Users /></a></Button></div><div className="hero-affiliation">An Interact Club <span /> Rotary International District 3011 <span /> Prudence School, Dwarka</div></div><a className="hero-bottom" href="#impact">A LITTLE ACTION. A LASTING IMPACT. <ArrowDown size={12} /></a></section>
      <section id="impact" className="stats-band" aria-label="Our impact"><div className="site-container stats-grid">{statItems.map(item => <div className="stat" key={item.key}><Counter value={stats[item.key]} /><div className="stat-label">{item.label}</div><div className="stat-detail">{item.detail}</div></div>)}</div></section>
      <section id="about" className="section"><div className="site-container about-layout reveal"><div className="about-copy"><div className="eyebrow">A shared purpose</div><h2>More than a club.<br /><em>A community that cares.</em></h2><p>We believe that you don’t have to wait to grow up to make a difference. At Prudence Connect Club, students come together to learn, lead, and lend a hand — one meaningful project at a time.</p><p>As part of the global Interact family, we connect the energy of young people with Rotary’s spirit of service. Our journey starts in school, but our purpose reaches far beyond it.</p><div className="rotary-note"><Cog size={32} /><span>Sponsored by <strong>Rotary Club of Delhi Vasant Valley</strong><br />Rotary International District 3011</span></div></div><div className="pillars-grid">{pillars.map(p => <article className="pillar" key={p.title}><p.icon /><h3>{p.title}</h3><p>{p.text}</p></article>)}</div></div></section>
      <section id="events" className="section events-section"><div className="site-container"><div className="section-heading reveal"><div><div className="eyebrow">From ideas to action</div><h2>Our days of making a difference.</h2></div><p className="section-intro">A little learning, a lot of heart. Explore the moments that bring our purpose to life.</p></div><div className="filter-bar" aria-label="Filter events">{categories.map(c => <Button key={c} variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</Button>)}</div><div className="timeline" aria-live="polite">{filterEvents(category).map(event => <article className={`timeline-event ${event.status === "pending" ? "pending-event" : ""}`} key={event.title}><time className="timeline-date" dateTime={event.date}>{new Date(`${event.date}T00:00:00Z`).toLocaleDateString("en-GB", { day:"numeric", month:"short", timeZone:"UTC" })}</time><div><h3>{event.title}</h3><span className="event-category">{event.category}</span></div><span className="event-status">{event.status === "pending" ? <><Clock /> Upcoming · Pending</> : <><Check /> Completed</>}</span></article>)}</div></div></section>
      <section id="collabs" className="section"><div className="site-container"><div className="section-heading reveal"><div><div className="eyebrow">Better, together</div><h2>Good things grow through connection.</h2></div><p className="section-intro">Shared ideas. Combined efforts. We’re always open to building something meaningful together.</p></div><div className="partners-grid">{collabs.map(partner => <article className="partner" key={partner.name}><div className="partner-mark" aria-label="Partner logo placeholder">{partner.initials}</div><h3>{partner.name}</h3><p>{partner.description}</p><span className="placeholder-label">Partner to be announced</span></article>)}</div></div></section>
      <section id="media" className="section media-section"><div className="site-container"><div className="section-heading reveal"><div><div className="eyebrow">The club, in motion</div><h2>Behind the moments.</h2></div><p className="section-intro">Our projects, our people, our purpose — a closer look at life at Connect Club.</p></div><div className="media-tabs" role="tablist" aria-label="Media type">{(["Reels", "YouTube"] as const).map(tab => <Button role="tab" id={`tab-${tab}`} aria-controls={`panel-${tab}`} aria-selected={mediaTab === tab} key={tab} variant="ghost" onClick={() => setMediaTab(tab)}>{tab === "Reels" ? <Instagram /> : <Youtube />}{tab}</Button>)}</div><div role="tabpanel" id={`panel-${mediaTab}`} aria-labelledby={`tab-${mediaTab}`} className={mediaTab === "Reels" ? "reel-grid" : "youtube-grid"}>{media.filter(item => item.kind === mediaTab).map(item => <MediaTile key={item.title} item={item} />)}</div></div></section>
      <section id="board" className="section"><div className="site-container"><div className="section-heading reveal"><div><div className="eyebrow">Student-led. Purpose-driven.</div><h2>Meet the Board.</h2></div><p className="section-intro">The team bringing our club’s vision to life.<br />Board announcements coming soon.</p></div><div className="board-grid">{board.map(person => <article className="board-person" key={person.role}><div className="board-photo">{person.photo ? <img src={person.photo} alt={person.name} loading="lazy" /> : <UserRound aria-label="Board portrait placeholder" />}</div><h3>{person.name}</h3><p>{person.role}</p></article>)}</div></div></section>
      <section id="join" className="section join-section"><ClubGear className="join-gear" /><div className="site-container join-layout"><div className="reveal"><div className="eyebrow">Your next chapter starts here</div><h2>Want to serve<br /><em>with us?</em></h2><p>Bring your ideas, your curiosity, and your willingness to make a difference. There’s a place for you at Prudence Connect Club.</p><div className="rotary-note"><HeartHandshake size={26} /><span>Small steps. Shared purpose. Real change.</span></div></div>{submitted ? <div className="join-success" role="status"><CircleCheck size={42} /><h3>You’re ready to make a difference.</h3><p>Thanks for your interest! This is a preview form — your details haven’t been saved or sent. Contact the club at school to join.</p><Button variant="heroOutline" onClick={() => setSubmitted(false)}>Back to form <ArrowRight /></Button></div> : <form className="join-form" onSubmit={e => { e.preventDefault(); setSubmitted(true); }}><div className="form-row"><label>Your name<Input name="name" autoComplete="name" placeholder="Full name" required maxLength={100} /></label><label>Grade & section<Input name="grade" placeholder="e.g. XI – A" required maxLength={30} /></label></div><label>Why would you like to join?<Textarea name="reason" placeholder="Tell us what inspires you to serve…" required maxLength={1500} /></label><Button variant="gold" type="submit" className="h-11">Count me in <ArrowRight /></Button><span className="form-note">Preview form only. Your details are not saved or shared.</span></form>}</div></section>
    </main>
    <footer><div className="site-container"><div className="footer-top"><Brand /><p className="footer-address">Prudence School, Dwarka Sector 22 · New Delhi</p><div className="footer-socials">{([{ key:"instagram", icon:Instagram, label:"Instagram" }, { key:"youtube", icon:Youtube, label:"YouTube" }] as const).map(s => socialLinks[s.key] ? <Button key={s.key} asChild variant="nav" size="icon"><a href={socialLinks[s.key]} aria-label={s.label} target="_blank" rel="noopener noreferrer"><s.icon /></a></Button> : <Button key={s.key} variant="nav" size="icon" disabled aria-label={`${s.label} link coming soon`} title={`${s.label} link coming soon`}><s.icon /></Button>)}</div></div><div className="footer-bottom"><span>© 2026 Prudence Connect Club. Service Above Self.</span><span>Built by the Director of IT <span aria-hidden="true">↗</span></span></div></div></footer>
  </>;
}
