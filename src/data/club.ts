export const stats = { events: 46, members: 27, participations: 324, certificates: 34 };
export const statItems = [
  { key: "events", label: "Events completed", detail: "Ideas turned into action" },
  { key: "members", label: "Active members", detail: "One shared purpose" },
  { key: "participations", label: "Total participations", detail: "Every contribution counts" },
  { key: "certificates", label: "Certificates issued", detail: "Celebrating commitment" },
] as const;
export const categories = [
  "All events",
  "Quiz",
  "Webinar",
  "Service Project",
  "Festival",
  "Workshop",
] as const;
export type Category = (typeof categories)[number];
export type EventStatus = "completed" | "pending";
/** What the public events page groups by. `postponed` and `pending` are explicit, never inferred. */
export type EventDisplayStatus = "upcoming" | "pending" | "postponed" | "completed";
export type EventLink = { label: string; url: string };
export type ClubEvent = {
  title: string;
  date: string;
  category: Exclude<Category, "All events">;
  status: EventStatus;
  /** Set when the club has announced a new date or is still deciding one. */
  postponed?: boolean;
  /** Set when the date is not confirmed yet; shows under Pending rather than Upcoming. */
  tentative?: boolean;
  /** Published-only preview details. Nothing here is guessed or filled with placeholder facts. */
  summary?: string;
  startTime?: string;
  endTime?: string;
  /** End date for a published multi-day event, in YYYY-MM-DD form. */
  endDate?: string;
  venue?: string;
  registrationFrom?: string;
  registrationTo?: string;
  deadline?: string;
  coverImage?: string;
  links?: EventLink[];
};
export const events: ClubEvent[] = [
  { title: "Project Unmute", date: "2026-10-02", category: "Service Project", status: "completed" },
  { title: "Orientation Session", date: "2026-10-04", category: "Workshop", status: "completed" },
  { title: "Cyber Shield", date: "2026-10-08", category: "Webinar", status: "completed" },
  { title: "Naivedyam 5.0", date: "2026-10-16", category: "Festival", status: "completed" },
  {
    title: "Digital Marketing Unlocked",
    date: "2026-10-18",
    category: "Webinar",
    status: "completed",
  },
  {
    title: "From Classroom To Industry: Building Your Future in AI/ML",
    date: "2026-10-24",
    category: "Webinar",
    status: "completed",
  },
  { title: "Project Chetna", date: "2026-10-30", category: "Service Project", status: "completed" },
  { title: "Project Alpana", date: "2026-11-09", category: "Service Project", status: "completed" },
  {
    title: "Root Skills 2.0 Phase 3",
    date: "2026-11-13",
    category: "Workshop",
    status: "completed",
  },
  { title: "AI Unlocked Webinar", date: "2026-11-21", category: "Webinar", status: "completed" },
  { title: "Eat Smart Live Better", date: "2026-11-25", category: "Webinar", status: "completed" },
  { title: "CyberQuest", date: "2026-11-26", category: "Quiz", status: "completed" },
  { title: "Quiz O Mania", date: "2026-11-27", category: "Quiz", status: "pending" },
];
/**
 * A planned event becomes completed once its date has passed. `today` is supplied by the
 * page after mount (YYYY-MM-DD); the empty default keeps server and first client render equal.
 */
export function eventStatus(event: ClubEvent, today = ""): EventStatus {
  if (event.status === "completed" || (today !== "" && event.date < today)) return "completed";
  return "pending";
}
export function filterEvents(category: Category, today = "") {
  return events
    .filter((event) => category === "All events" || event.category === category)
    .map((event) => ({ ...event, status: eventStatus(event, today) }))
    .reverse();
}
export function upcomingEvents(today = "") {
  return events.filter((event) => eventStatus(event, today) === "pending");
}
export function formatEventDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

/** Show a date nicely when it is a date, otherwise leave published text untouched. */
export function displayPublishedDate(value: string) {
  return isoDate.test(value)
    ? formatEventDate(value, { day: "numeric", month: "long", year: "numeric" })
    : value;
}

/** Reject javascript:, data: and protocol-relative links before they reach the DOM. */
export function safeEventUrl(value: string | undefined, allowRelative = false) {
  const raw = value?.trim();
  if (!raw) return "";
  if (allowRelative && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}

export function eventSafeLinks(event: ClubEvent) {
  return (event.links ?? [])
    .map((link) => ({
      label: link.label.trim() || "Open link",
      url: safeEventUrl(link.url),
    }))
    .filter((link) => link.url !== "");
}

export function eventSafeCover(event: ClubEvent) {
  return safeEventUrl(event.coverImage, true);
}

/** Only facts present in the published record become rows in the event preview. */
export function eventDetailRows(event: ClubEvent) {
  const rows: { label: string; value: string }[] = [
    { label: "Date", value: displayPublishedDate(event.date) },
    { label: "Day", value: formatEventDate(event.date, { weekday: "long" }) },
  ];

  if (event.endDate?.trim()) {
    rows.push({ label: "Until", value: displayPublishedDate(event.endDate.trim()) });
  }

  const time = [event.startTime?.trim(), event.endTime?.trim()].filter(Boolean).join(" – ");
  if (time) rows.push({ label: "Time", value: time });

  if (event.venue?.trim()) rows.push({ label: "Venue", value: event.venue.trim() });

  const window = [
    event.registrationFrom?.trim()
      ? `From ${displayPublishedDate(event.registrationFrom.trim())}`
      : "",
    event.registrationTo?.trim() ? `To ${displayPublishedDate(event.registrationTo.trim())}` : "",
  ].filter(Boolean);
  if (window.length > 0) rows.push({ label: "Registration", value: window.join(" · ") });

  if (event.deadline?.trim()) {
    rows.push({ label: "Deadline", value: displayPublishedDate(event.deadline.trim()) });
  }

  return rows;
}

/**
 * The status a visitor sees. `postponed` and `tentative` are only ever set by hand in the data
 * above, so a date that has passed can never be shown as upcoming and nothing is guessed.
 */
export function eventDisplayStatus(event: ClubEvent, today = ""): EventDisplayStatus {
  if (event.status === "completed" || (today !== "" && event.date < today)) return "completed";
  if (event.postponed) return "postponed";
  if (event.tentative) return "pending";
  return "upcoming";
}

export const eventDisplayOrder: EventDisplayStatus[] = [
  "upcoming",
  "pending",
  "postponed",
  "completed",
];

export const eventDisplayLabels: Record<EventDisplayStatus, string> = {
  upcoming: "Upcoming",
  pending: "Pending",
  postponed: "Postponed",
  completed: "Completed",
};

/** Free-text search over published titles and dates. Categories are not shown on the events page. */
export function searchEvents(query: string, category: Category = "All events", today = "") {
  const needle = query.trim().toLowerCase();
  return filterEvents(category, today).filter((event) => {
    if (!needle) return true;
    const date = formatEventDate(event.date, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return event.title.toLowerCase().includes(needle) || date.toLowerCase().includes(needle);
  });
}

/**
 * Calendar helpers. All dates are handled as UTC calendar dates so the grid never shifts with the
 * visitor's timezone or daylight saving. No event is invented to fill a cell.
 */
export type CalendarDay = { date: string; day: number; inMonth: boolean };

export function monthKeyOf(date: string) {
  return date.slice(0, 7);
}

function monthNumbers(month: string) {
  return { year: Number(month.slice(0, 4)), value: Number(month.slice(5, 7)) };
}

export function shiftMonth(month: string, delta: number) {
  const { year, value } = monthNumbers(month);
  return new Date(Date.UTC(year, value - 1 + delta, 1)).toISOString().slice(0, 7);
}

export function monthHeading(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whole Monday-to-Sunday weeks covering the month, padded with neighbouring days. */
export function calendarDays(month: string): CalendarDay[] {
  const { year, value } = monthNumbers(month);
  const first = new Date(Date.UTC(year, value - 1, 1));
  const leading = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, value, 0)).getUTCDate();
  const cells = Math.ceil((leading + daysInMonth) / 7) * 7;
  const start = first.getTime() - leading * 86_400_000;
  return Array.from({ length: cells }, (_, index) => {
    const date = new Date(start + index * 86_400_000).toISOString().slice(0, 10);
    return { date, day: Number(date.slice(8)), inMonth: monthKeyOf(date) === month };
  });
}

/** Events grouped by the month they were held, newest month first. Derived only from `events`. */
export type MonthlyReport = {
  key: string;
  month: string;
  year: string;
  label: string;
  events: ClubEvent[];
  categories: string[];
};

export function monthlyReports(today = ""): MonthlyReport[] {
  const held = events.filter((event) => eventStatus(event, today) === "completed");
  const groups = new Map<string, ClubEvent[]>();
  for (const event of held) {
    const key = event.date.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, list]) => {
      const date = new Date(`${key}-01T00:00:00Z`);
      return {
        key,
        month: date.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" }),
        year: date.toLocaleDateString("en-GB", { year: "numeric", timeZone: "UTC" }),
        label: date.toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }),
        events: [...list].sort((a, b) => a.date.localeCompare(b.date)),
        categories: [...new Set(list.map((event) => event.category))],
      };
    });
}

/**
 * How recognition works at the club. These are descriptions of the certificate programme, not a
 * list of recipients: no student name is published until the secretary records it in the portal.
 */
export const recognition = [
  {
    key: "participation",
    title: "Certificates of participation",
    text: "Every student who takes part in a club event can be issued a certificate recording the event and the date. Certificates are prepared by the secretary after attendance is confirmed.",
  },
  {
    key: "service",
    title: "Service recognition",
    text: "Members who carry a project through to completion are recognised for their service at the end of the term, alongside the duties recorded in the member portal.",
  },
  {
    key: "partners",
    title: "Recognition for partners",
    text: "Organisations that host a session or support a project may be acknowledged on the relevant event record, with their permission.",
  },
] as const;

/**
 * Published awards. Empty until the secretary records real recipients: the page shows an honest
 * empty state rather than inventing names, events or dates.
 */
export const awards: {
  title: string;
  recipient: string;
  event: string;
  date: string;
}[] = [];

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
  {
    name: "Community organisations",
    initials: "CO",
    description: "Local service initiatives, outreach drives and awareness campaigns.",
  },
  {
    name: "Learning partners",
    initials: "LP",
    description: "Skill-building sessions, expert talks and structured learning programmes.",
  },
  {
    name: "Fellow Interact clubs",
    initials: "IC",
    description: "Joint projects, shared resources and exchange of good practice.",
  },
  {
    name: "Youth organisations",
    initials: "YO",
    description: "Initiatives that empower young people to lead positive change.",
  },
];

// Add a reel or video by filling in `url` (and optionally `thumbnail`). The Media section stays
// hidden until at least one entry has a URL. Use official embed URLs: Instagram `/embed`, and
// `https://www.youtube-nocookie.com/embed/VIDEO_ID` for YouTube.
export const media: { title: string; kind: "Reels" | "YouTube"; url: string; thumbnail: string }[] =
  [
    { title: "Small actions. Real impact.", kind: "Reels", url: "", thumbnail: "" },
    { title: "Together, we make it happen.", kind: "Reels", url: "", thumbnail: "" },
    { title: "A glimpse of club life.", kind: "Reels", url: "", thumbnail: "" },
    { title: "Our service stories", kind: "YouTube", url: "", thumbnail: "" },
    { title: "Conversations that inspire", kind: "YouTube", url: "", thumbnail: "" },
  ];

// Fill in `name` (and optionally `photo`) once the board is approved for publication. The Board
// section stays hidden until at least one name is provided.
export const board: { name: string; role: string; photo: string }[] = [
  "President",
  "Vice President",
  "Secretary",
  "Treasurer",
  "Joint Secretary",
  "Director of Club Service",
  "Director of Community Service",
  "Director of Vocational Service",
  "Director of International Service",
  "Director of IT",
].map((role) => ({ name: "", role, photo: "" }));

export const socialLinks: Record<"instagram" | "youtube", string> = { instagram: "", youtube: "" };

// Set `endpoint` to a form-collection URL (for example a Formspree or Google Apps Script web app
// URL that accepts a JSON POST). While it is empty the form runs as a clearly labelled preview
// and nothing is sent anywhere.
export const participation = { endpoint: "" };

// Board ranks, top down. The public Board section groups people under these headings.
export const boardTiers = [
  { key: "presidency", label: "Presidency", roles: ["President", "Vice President"] },
  {
    key: "secretariat",
    label: "Secretaries and Treasurer",
    roles: ["Secretary", "Joint Secretary", "Treasurer"],
  },
  { key: "directors", label: "Directors", roles: [] as string[] },
] as const;
export function groupBoard<T extends { role: string }>(people: T[]) {
  const tierOf = (role: string) =>
    boardTiers.find((tier) => (tier.roles as readonly string[]).includes(role))?.key ?? "directors";
  return boardTiers
    .map((tier) => ({
      ...tier,
      people: people.filter((person) => tierOf(person.role) === tier.key),
    }))
    .filter((tier) => tier.people.length > 0);
}

/**
 * The live `public_board` view exposes only name and rank. Group it by the same rank
 * ladder used for the static board; anything unrecognised sits with the directors.
 */
export type PublicBoardPerson = { full_name: string; rank_title: string };
export function groupPublicBoard<T extends PublicBoardPerson>(people: T[]) {
  const tierOf = (rank: string) =>
    boardTiers.find((tier) => (tier.roles as readonly string[]).includes(rank))?.key ?? "directors";
  const order = boardTiers.map((tier) => tier.key);
  return boardTiers
    .map((tier) => ({
      ...tier,
      people: people
        .filter((person) => tierOf(person.rank_title) === tier.key)
        .sort((a, b) => a.rank_title.localeCompare(b.rank_title)),
    }))
    .filter((tier) => tier.people.length > 0)
    .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

// Contact details for the Help section. Empty values stay hidden until you fill them in.
export const contact = { email: "", phone: "", advisor: "" };
export const hasContact =
  Object.values(contact).some(Boolean) || Object.values(socialLinks).some(Boolean);

export const faqs = [
  {
    question: "Who can register to participate?",
    answer:
      "Registration is for students of Prudence School, Dwarka. Every registration is reviewed and approved by the club admin before a place is confirmed.",
  },
  {
    question: "How do I get approved?",
    answer:
      "Send your registration with your name and grade. The admin checks it against the school list and confirms your place.",
  },
  {
    question: "What information does the club keep?",
    answer:
      "Only what the form asks for: your name, grade and the event you chose. Nothing is stored by this website until online registration is connected.",
  },
  {
    question: "Where do I find the member portal?",
    answer:
      "Use Member Login in the menu. Once sign-in is connected, your portal holds announcements, duties, attendance and a way to message the directors.",
  },
  {
    question: "How can my organisation collaborate with the club?",
    answer:
      "Speak with a member of the board at Prudence School, or use the contact details on this page once they are published.",
  },
];
