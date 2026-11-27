export const stats = { events: 46, members: 27, participations: 324, certificates: 34 };
export const statItems = [
  { key: "events", label: "Events completed", detail: "Ideas turned into action" },
  { key: "members", label: "Active members", detail: "One shared purpose" },
  { key: "participations", label: "Total participations", detail: "Every contribution counts" },
  { key: "certificates", label: "Certificates issued", detail: "Celebrating commitment" },
] as const;
export const categories = ["All events", "Quiz", "Webinar", "Service Project", "Festival", "Workshop"] as const;
export type Category = (typeof categories)[number];
export type EventStatus = "completed" | "pending";
export type ClubEvent = {
  title: string;
  date: string;
  category: Exclude<Category, "All events">;
  status: EventStatus;
};
export const events: ClubEvent[] = [
  { title: "Project Unmute", date: "2026-10-02", category: "Service Project", status: "completed" },
  { title: "Orientation Session", date: "2026-10-04", category: "Workshop", status: "completed" },
  { title: "Cyber Shield", date: "2026-10-08", category: "Webinar", status: "completed" },
  { title: "Naivedyam 5.0", date: "2026-10-16", category: "Festival", status: "completed" },
  { title: "Digital Marketing Unlocked", date: "2026-10-18", category: "Webinar", status: "completed" },
  { title: "From Classroom To Industry: Building Your Future in AI/ML", date: "2026-10-24", category: "Webinar", status: "completed" },
  { title: "Project Chetna", date: "2026-10-30", category: "Service Project", status: "completed" },
  { title: "Project Alpana", date: "2026-11-09", category: "Service Project", status: "completed" },
  { title: "Root Skills 2.0 Phase 3", date: "2026-11-13", category: "Workshop", status: "completed" },
  { title: "AI Unlocked Webinar", date: "2026-11-21", category: "Webinar", status: "completed" },
  { title: "Eat Smart Live Better", date: "2026-11-25", category: "Webinar", status: "completed" },
  { title: "CyberQuest", date: "2026-11-26", category: "Quiz", status: "completed" },
  { title: "Quiz O Mania", date: "2026-11-27", category: "Quiz", status: "pending" },
];
export function filterEvents(category: Category) {
  return events.filter((event) => category === "All events" || event.category === category).reverse();
}
export function upcomingEvents() {
  return events.filter((event) => event.status === "pending");
}
export function formatEventDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

// Rotary's four Avenues of Service, as the club frames its work.
export const avenues = [
  {
    key: "club",
    title: "Club Service",
    summary: "Strengthening the club itself.",
    text: "Club Service is about building a capable, welcoming and well-run club. It develops leadership, teamwork and lasting fellowship among members so that every project is carried out with confidence.",
  },
  {
    key: "community",
    title: "Community Service",
    summary: "Serving the people around us.",
    text: "Community Service starts with listening. The club identifies genuine local needs and responds with projects that give young people a direct, responsible way to improve the lives of others.",
  },
  {
    key: "vocational",
    title: "Vocational Service",
    summary: "Skills, careers and integrity.",
    text: "Vocational Service introduces members to professions and practical skills, and encourages high ethical standards in whatever field they choose to enter.",
  },
  {
    key: "international",
    title: "International Service",
    summary: "Understanding beyond borders.",
    text: "International Service connects members with the wider Rotary and Interact family, promoting goodwill, cultural understanding and a global outlook.",
  },
] as const;

// Collaboration categories the club is open to. These are invitations, not announced partners.
export const collabs = [
  { name: "Community organisations", initials: "CO", description: "Local service initiatives, outreach drives and awareness campaigns." },
  { name: "Learning partners", initials: "LP", description: "Skill-building sessions, expert talks and structured learning programmes." },
  { name: "Fellow Interact clubs", initials: "IC", description: "Joint projects, shared resources and exchange of good practice." },
  { name: "Youth organisations", initials: "YO", description: "Initiatives that empower young people to lead positive change." },
];

// Add a reel or video by filling in `url` (and optionally `thumbnail`). The Media section stays
// hidden until at least one entry has a URL. Use official embed URLs: Instagram `/embed`, and
// `https://www.youtube-nocookie.com/embed/VIDEO_ID` for YouTube.
export const media: { title: string; kind: "Reels" | "YouTube"; url: string; thumbnail: string }[] = [
  { title: "Small actions. Real impact.", kind: "Reels", url: "", thumbnail: "" },
  { title: "Together, we make it happen.", kind: "Reels", url: "", thumbnail: "" },
  { title: "A glimpse of club life.", kind: "Reels", url: "", thumbnail: "" },
  { title: "Our service stories", kind: "YouTube", url: "", thumbnail: "" },
  { title: "Conversations that inspire", kind: "YouTube", url: "", thumbnail: "" },
];

// Fill in `name` (and optionally `photo`) once the board is approved for publication. The Board
// section stays hidden until at least one name is provided.
export const board: { name: string; role: string; photo: string }[] = [
  "President", "Vice President", "Secretary", "Treasurer", "Joint Secretary",
  "Director of Club Service", "Director of Community Service", "Director of Vocational Service",
  "Director of International Service", "Director of IT",
].map((role) => ({ name: "", role, photo: "" }));

export const socialLinks: Record<"instagram" | "youtube", string> = { instagram: "", youtube: "" };

// Set `endpoint` to a form-collection URL (for example a Formspree or Google Apps Script web app
// URL that accepts a JSON POST). While it is empty the form runs as a clearly labelled preview
// and nothing is sent anywhere.
export const participation = { endpoint: "" };
