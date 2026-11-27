export const stats = { events: 46, members: 27, participations: 324, certificates: 34 };
export const statItems = [
  { key: "events", label: "Events completed", detail: "Ideas turned into action" },
  { key: "members", label: "Active members", detail: "One shared purpose" },
  { key: "participations", label: "Total participations", detail: "Every contribution counts" },
  { key: "certificates", label: "Certificates issued", detail: "Celebrating commitment" },
] as const;
export const categories = ["All events", "Quiz", "Webinar", "Service Project", "Festival", "Workshop"] as const;
export type Category = (typeof categories)[number];
export const events: { title: string; date: string; category: Exclude<Category, "All events">; status: "completed" | "pending" }[] = [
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
export const collabs = [
  { name: "Community partner", initials: "CP", description: "Local service initiatives and community outreach." },
  { name: "Learning partner", initials: "LP", description: "Skill-building sessions and inspiring conversations." },
  { name: "Fellow Interact club", initials: "IC", description: "Shared projects, fresh perspectives, greater impact." },
  { name: "Youth organisation", initials: "YO", description: "Empowering young people to lead positive change." },
];
export const media: { title: string; kind: "Reels" | "YouTube"; url: string; thumbnail: string }[] = [
  { title: "Small actions. Real impact.", kind: "Reels", url: "", thumbnail: "" },
  { title: "Together, we make it happen.", kind: "Reels", url: "", thumbnail: "" },
  { title: "A glimpse of club life.", kind: "Reels", url: "", thumbnail: "" },
  { title: "Our service stories", kind: "YouTube", url: "", thumbnail: "" },
  { title: "Conversations that inspire", kind: "YouTube", url: "", thumbnail: "" },
];
export const board = ["President", "Vice President", "Secretary", "Treasurer", "Joint Secretary", "Director of Club Service", "Director of Community Service", "Director of Vocational Service", "Director of International Service", "Director of IT"].map((role) => ({ name: "To be announced", role, photo: "" }));
export const socialLinks = { instagram: "", youtube: "" };