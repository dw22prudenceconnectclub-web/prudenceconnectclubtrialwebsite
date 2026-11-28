import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  ClipboardList,
  FileCheck2,
  Inbox,
  TrendingUp,
  UserRoundCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { BarChart, Donut } from "@/components/ui/charts";
import { Reveal } from "@/components/ui/reveal";
import { useAuth } from "@/hooks/use-auth";
import { useLoad } from "@/hooks/use-load";
import {
  listAnnouncements,
  listAttendance,
  listDuties,
  listMessages,
  listProfiles,
  listSessions,
} from "@/lib/portal-api";
import { homePath, type Portal } from "@/lib/portal-types";
import { formatStamp } from "@/lib/portal-types";
import { monthlyReports } from "@/data/club";
import { ErrorLine, Empty } from "./ui";

type Snapshot = Awaited<ReturnType<typeof load>>;

async function load(elevated: boolean) {
  const [announcements, duties, sessions, attendance, messages, profiles] = await Promise.all([
    listAnnouncements(),
    listDuties(),
    listSessions(),
    listAttendance(),
    listMessages(),
    elevated ? listProfiles() : Promise.resolve([]),
  ]);
  return { announcements, duties, sessions, attendance, messages, profiles };
}

function Kpi({
  label,
  value,
  icon: Icon,
  note,
  featured = false,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  note: string;
  featured?: boolean;
}) {
  return (
    <Reveal className={`tile kpi ${featured ? "tile--navy" : ""}`}>
      <div className="tile-row">
        <div>
          <span className="tile-label">{label}</span>
          <p className="tile-value">{value}</p>
        </div>
        <span className="icon-chip">
          <Icon aria-hidden="true" />
        </span>
      </div>
      <p className="tile-sub">{note}</p>
    </Reveal>
  );
}

/**
 * Role-aware overview. Every number is derived from a record shown elsewhere in the portal; if
 * the backend is not connected the tiles load empty and the error is shown, never fabricated.
 */
export function PortalOverview({ portal }: { portal: Portal }) {
  const { profile } = useAuth();
  const elevated = portal !== "member";
  const { data, loading, error } = useLoad<Snapshot>(() => load(elevated), {
    announcements: [],
    duties: [],
    sessions: [],
    attendance: [],
    messages: [],
    profiles: [],
  });

  const reports = useMemo(() => monthlyReports(), []);
  const statusSegments = useMemo(() => {
    const counts = new Map<string, number>();
    for (const duty of data.duties) counts.set(duty.status, (counts.get(duty.status) ?? 0) + 1);
    return [...counts.entries()].map(([label, value]) => ({ label, value }));
  }, [data.duties]);

  const openDuties = data.duties.filter((duty) => duty.status !== "completed").length;
  const plannedSessions = data.sessions.filter((session) => session.status !== "completed").length;
  const openMessages = data.messages.filter((message) => message.status === "open").length;
  const pendingPeople = data.profiles.filter((person) => person.status === "pending").length;
  const approvedPeople = data.profiles.filter((person) => person.status === "approved").length;

  const kpis: { label: string; value: number; icon: LucideIcon; note: string }[] =
    portal === "admin"
      ? [
          {
            label: "Pending approvals",
            value: pendingPeople,
            icon: UserRoundCheck,
            note: "Requests waiting for a decision",
          },
          {
            label: "Approved people",
            value: approvedPeople,
            icon: UsersRound,
            note: "Accounts cleared for the portal",
          },
          { label: "Open messages", value: openMessages, icon: Inbox, note: "Waiting for a reply" },
          {
            label: "Active duties",
            value: openDuties,
            icon: ClipboardList,
            note: "Not yet marked complete",
          },
        ]
      : portal === "director"
        ? [
            {
              label: "Open messages",
              value: openMessages,
              icon: Inbox,
              note: "Waiting for a reply",
            },
            {
              label: "Active duties",
              value: openDuties,
              icon: ClipboardList,
              note: "Not yet marked complete",
            },
            {
              label: "Planned sessions",
              value: plannedSessions,
              icon: CalendarCheck,
              note: "Not yet marked complete",
            },
            {
              label: "Attendance records",
              value: data.attendance.length,
              icon: FileCheck2,
              note: "Marked by the directors",
            },
          ]
        : [
            {
              label: "My open duties",
              value: openDuties,
              icon: ClipboardList,
              note: "Across all club duties",
            },
            {
              label: "Announcements",
              value: data.announcements.length,
              icon: BellRing,
              note: "Published by the directors",
            },
            {
              label: "Upcoming sessions",
              value: plannedSessions,
              icon: CalendarCheck,
              note: "Not yet marked complete",
            },
            {
              label: "Attendance records",
              value: data.attendance.length,
              icon: FileCheck2,
              note: "Marked by the directors",
            },
          ];

  const shortcuts = [homePath("member"), homePath("director"), homePath("admin")].filter(
    (path, index) => [true, elevated, portal === "admin"][index],
  );

  return (
    <div className="dash portal-overview">
      <ErrorLine message={error} />
      {kpis.map((kpi, index) => (
        <div className="c3" key={kpi.label}>
          <Kpi {...kpi} featured={index === 0} />
        </div>
      ))}

      <Reveal className="tile c8">
        <div className="tile-head">
          <div>
            <span className="tile-label">Published record</span>
            <h2 className="tile-title">Events by month</h2>
          </div>
          <span className="pill">
            <TrendingUp aria-hidden="true" /> {reports.reduce((sum, r) => sum + r.events.length, 0)}{" "}
            total
          </span>
        </div>
        <BarChart
          data={reports.map((report) => ({
            label: report.month.slice(0, 3),
            value: report.events.length,
          }))}
          unit=" events"
        />
        <p className="tile-sub">
          Counted from the events published on the public site. Attendance lives in the portal.
        </p>
      </Reveal>

      <Reveal className="tile c4" delay={70}>
        <div className="tile-head">
          <div>
            <span className="tile-label">Duties</span>
            <h2 className="tile-title">Where work stands</h2>
          </div>
        </div>
        {loading ? (
          <Empty>Loading…</Empty>
        ) : statusSegments.length === 0 ? (
          <Empty>No duties recorded yet.</Empty>
        ) : (
          <Donut segments={statusSegments} centerLabel="duties" size={132} />
        )}
      </Reveal>

      <Reveal className="tile c7" delay={40}>
        <div className="tile-head">
          <div>
            <span className="tile-label">Latest</span>
            <h2 className="tile-title">Announcements</h2>
          </div>
        </div>
        {loading ? (
          <Empty>Loading…</Empty>
        ) : data.announcements.length === 0 ? (
          <Empty>No announcements have been published.</Empty>
        ) : (
          <ul className="dash-feed">
            {data.announcements.slice(0, 4).map((item) => (
              <li key={item.id}>
                <span className="feed-dot" aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.body}</small>
                </div>
                <time>{formatStamp(item.created_at)}</time>
              </li>
            ))}
          </ul>
        )}
      </Reveal>

      <Reveal className="tile c5" delay={80}>
        <div className="tile-head">
          <div>
            <span className="tile-label">Signed in as</span>
            <h2 className="tile-title">{profile?.full_name || "Club member"}</h2>
          </div>
        </div>
        <p className="tile-sub">
          {profile?.rank_title || "Member"} · access set by an admin. Your view shows only the
          records your role can open.
        </p>
        <nav className="dash-shortcuts" aria-label="Your portals">
          {shortcuts.map((path) => (
            <Link key={path} to={path}>
              {path.includes("admin")
                ? "President / Admin"
                : path.includes("director")
                  ? "Director"
                  : "Member"}
              <ArrowRight aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </Reveal>
    </div>
  );
}
