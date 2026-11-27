import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, CalendarDays, Check, ClipboardList, Download, HelpCircle, LayoutDashboard, LogOut, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { completedEvents, nextEvent, attendanceCsv } from "@/data/portal";
import logo from "@/assets/prudence-connect-club-logo.jpeg";

export interface PortalAttendance { event_title: string; created_at: string }
export interface PortalHelpRequest { id: string; subject: string; message: string; status: string; reply: string | null; created_at: string }
interface MemberPortalProps {
  email: string;
  today: string;
  attendance: PortalAttendance[];
  helpRequests: PortalHelpRequest[];
  busy: boolean;
  error: string;
  onSignOut: () => Promise<void>;
  onAttendance: (title: string, attended: boolean) => Promise<void>;
  onHelp: (subject: string, message: string) => Promise<boolean>;
}
const sections = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Events", icon: CalendarDays },
  { label: "Attendance", icon: ClipboardList },
  { label: "Help box", icon: HelpCircle },
] as const;

export function MemberPortal(props: MemberPortalProps) {
  const [section, setSection] = useState<(typeof sections)[number]["label"]>("Overview");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const history = completedEvents();
  const upcoming = nextEvent(props.today);
  const attended = new Set(props.attendance.map(row => row.event_title));
  const dateLabel = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  function download() {
    const csv = attendanceCsv(history.map(event => ({ title: event.title, date: event.date, status: attended.has(event.title) ? "Self-reported attendance" : "Not recorded" })));
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-club-attendance.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  const alert = <div className="portal-alert"><Bell aria-hidden="true" /><div><span className="eyebrow">Next event</span><h3>{upcoming?.title ?? "New events coming soon"}</h3><p>{upcoming ? `${dateLabel(upcoming.date)} · ${upcoming.category} · Pending` : "No upcoming event has been announced."}</p></div></div>;
  return <div className="portal-shell">
    <aside className="portal-sidebar"><Link to="/" className="brand"><img src={logo} alt="Prudence Connect Club logo" /><div><div className="brand-name">Prudence Connect Club</div><div className="brand-sub">Member portal · RID 3011</div></div></Link><nav aria-label="Member portal">{sections.map(item => <Button key={item.label} variant="nav" aria-current={section === item.label ? "page" : undefined} onClick={() => setSection(item.label)}><item.icon />{item.label}</Button>)}</nav><div className="portal-account"><span>{props.email}</span><Button variant="heroOutline" disabled={props.busy} onClick={() => void props.onSignOut()}><LogOut /> Sign out</Button></div></aside>
    <main className="portal-main"><header className="portal-heading"><div><div className="eyebrow">Service above self</div><h1>{section === "Overview" ? "Your members’ corner." : section === "Attendance" ? "My attendance sheet" : section === "Help box" ? "Help box" : "Our events"}</h1></div><span className="portal-member-badge">Member portal</span></header>
      {props.error && <p className="portal-error" role="alert">{props.error}</p>}
      {section === "Overview" && <>{alert}<div className="portal-stats"><div><strong>{history.length}</strong><span>Events in the archive</span></div><div><strong>{props.attendance.length}</strong><span>My recorded participations</span></div><div><strong>{props.helpRequests.filter(request => request.status === "open").length}</strong><span>Open help requests</span></div></div><div className="portal-section-title"><h2>Recent events</h2><Button variant="ghost" onClick={() => setSection("Events")}>All events <CalendarDays /></Button></div><div className="portal-events">{history.slice(0, 4).map(event => <article key={event.title}><time dateTime={event.date}>{dateLabel(event.date)}</time><h3>{event.title}</h3><p>{event.category}</p><span><Check size={14} /> Completed</span></article>)}</div></>}
      {section === "Events" && <>{alert}<h2 className="portal-subheading">Completed events · {history.length}</h2><div className="portal-events">{history.map(event => <article key={event.title}><time dateTime={event.date}>{dateLabel(event.date)}</time><h3>{event.title}</h3><p>{event.category}</p><span><Check size={14} /> Completed</span></article>)}</div></>}
      {section === "Attendance" && <><div className="portal-section-title"><p className="text-muted-foreground">Personal, self-reported attendance · not an official club register.</p><Button variant="outline" onClick={download}><Download /> Export sheet</Button></div><div className="portal-table-wrap"><table className="portal-table"><thead><tr><th>Event</th><th>Date</th><th>My attendance</th></tr></thead><tbody>{history.map(event => <tr key={event.title}><td>{event.title}<small>{event.category}</small></td><td>{dateLabel(event.date)}</td><td><label className="portal-attendance-check"><input type="checkbox" checked={attended.has(event.title)} disabled={props.busy} onChange={e => void props.onAttendance(event.title, e.target.checked)} />{attended.has(event.title) ? "Self-reported" : "Not recorded"}</label></td></tr>)}</tbody></table></div></>}
      {section === "Help box" && <div className="portal-help-layout"><section><h2>Send a request</h2><form className="portal-help-form" onSubmit={async e => { e.preventDefault(); setSent(false); if (await props.onHelp(subject.trim(), message.trim())) { setSubject(""); setMessage(""); setSent(true); } }}><label>Subject<Input value={subject} onChange={e => setSubject(e.target.value)} required maxLength={120} placeholder="What do you need help with?" /></label><label>Your message<Textarea value={message} onChange={e => setMessage(e.target.value)} required maxLength={2000} placeholder="Share your question with the club…" /></label><Button type="submit" disabled={props.busy || !subject.trim() || !message.trim()}><Send />{props.busy ? "Sending…" : "Send request"}</Button>{sent && <p role="status">Your request has been saved.</p>}</form></section><section><h2>My requests</h2>{props.helpRequests.length === 0 ? <div className="portal-empty"><HelpCircle /><p>No help requests yet.</p></div> : <div className="portal-requests">{props.helpRequests.map(request => <article key={request.id}><div className="portal-request-heading"><h3>{request.subject}</h3><span>{request.status}</span></div><p>{request.message}</p>{request.reply && <div className="portal-reply"><strong>Club reply</strong><p>{request.reply}</p></div>}<small>{new Date(request.created_at).toLocaleDateString("en-GB", { timeZone: "UTC" })}</small></article>)}</div>}</section></div>}
    </main>
  </div>;
}