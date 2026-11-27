import { events } from "./club";

export function completedEvents() {
  return events
    .filter((event) => event.status === "completed")
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function nextEvent(today: string) {
  return (
    events
      .filter((event) => event.status === "pending" && event.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null
  );
}
export function attendanceCsv(rows: { title: string; date: string; status: string }[]) {
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [
    "Event,Date,Attendance",
    ...rows.map((row) => [row.title, row.date, row.status].map(cell).join(",")),
  ].join("\r\n");
}
