import { useMemo, useState } from "react";
import { CalendarDays, Download, FileText, Layers } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Meter } from "@/components/ui/charts";
import { formatEventDate, monthlyReports } from "@/data/club";

function toCsv(rows: { title: string; date: string; category: string }[]) {
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [
    "Event,Date,Category",
    ...rows.map((row) => [row.title, row.date, row.category].map(cell).join(",")),
  ].join("\r\n");
}

/**
 * Monthly reports built from the event record. Nothing is invented: each month lists exactly the
 * events whose date has passed, and the page says where attendance totals actually live.
 */
export function MonthlyReportsView({ today = "" }: { today?: string }) {
  const reports = useMemo(() => monthlyReports(today), [today]);
  const [picked, setPicked] = useState(0);
  const current = reports[picked] ?? reports[0];
  const totalEvents = reports.reduce((sum, report) => sum + report.events.length, 0);
  const categories = [...new Set(reports.flatMap((report) => report.categories))];

  if (!reports.length) {
    return (
      <section className="section">
        <div className="site-container">
          <p className="empty-state">
            No completed events have been recorded yet, so there are no monthly reports to show.
          </p>
        </div>
      </section>
    );
  }

  const busiest = Math.max(...reports.map((report) => report.events.length), 1);

  const download = () => {
    if (!current) return;
    const blob = new Blob([toCsv(current.events)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prudence-connect-club-${current.key}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section reports-section">
      <div className="site-container">
        <div className="report-stats">
          <Reveal className="tile report-stat">
            <span className="icon-chip">
              <CalendarDays aria-hidden="true" />
            </span>
            <div>
              <span className="tile-label">Months recorded</span>
              <p className="tile-value">{reports.length}</p>
            </div>
          </Reveal>
          <Reveal className="tile report-stat" delay={70}>
            <span className="icon-chip">
              <FileText aria-hidden="true" />
            </span>
            <div>
              <span className="tile-label">Events completed</span>
              <p className="tile-value">{totalEvents}</p>
            </div>
          </Reveal>
          <Reveal className="tile report-stat" delay={140}>
            <span className="icon-chip">
              <Layers aria-hidden="true" />
            </span>
            <div>
              <span className="tile-label">Categories covered</span>
              <p className="tile-value">{categories.length}</p>
            </div>
          </Reveal>
        </div>

        <div className="report-layout">
          <Reveal className="tile report-index">
            <div className="tile-head">
              <h2 className="tile-title">Months</h2>
            </div>
            <div className="report-months" role="tablist" aria-label="Choose a month">
              {reports.map((report, index) => (
                <button
                  key={report.key}
                  type="button"
                  role="tab"
                  aria-selected={index === picked}
                  className="report-month"
                  onClick={() => setPicked(index)}
                >
                  <span>
                    <strong>{report.month}</strong>
                    <small>{report.year}</small>
                  </span>
                  <b>{report.events.length}</b>
                </button>
              ))}
            </div>
            <div className="report-volume">
              <Meter
                label={`${current?.month ?? "Selected month"} volume`}
                value={current?.events.length ?? 0}
                max={busiest}
                suffix=" events"
              />
            </div>
          </Reveal>

          {current && (
            <Reveal className="tile report-detail" key={current.key} scale>
              <div className="tile-head">
                <div>
                  <span className="tile-label">Monthly report</span>
                  <h2 className="tile-title report-title">{current.label}</h2>
                </div>
                <button type="button" className="ev-reset" onClick={download}>
                  <Download aria-hidden="true" /> CSV
                </button>
              </div>
              <div className="report-chips">
                {current.categories.map((category) => (
                  <span className="pill" key={category}>
                    {category}
                  </span>
                ))}
              </div>
              <ol className="report-events">
                {current.events.map((event) => (
                  <li key={event.title}>
                    <time dateTime={event.date}>
                      {formatEventDate(event.date, { day: "2-digit", month: "short" })}
                    </time>
                    <span>{event.title}</span>
                    <small>{event.category}</small>
                  </li>
                ))}
              </ol>
              <p className="report-note">
                Generated from the club’s event record. Attendance and participation totals stay in
                the member portal and are not published on this page.
              </p>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
