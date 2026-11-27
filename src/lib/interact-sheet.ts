import type { AttendanceStatus } from "./portal-types";

export type SheetRow = { name: string; grade: string; rank: string; status: AttendanceStatus | "" };

// Spreadsheet apps run text starting with = + - @ as a formula, so such cells are neutralised.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

const statusLabel: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
  excused: "Excused",
};

/** The attendance sheet for one event, one row per approved member. */
export function interactSheetCsv(event: { title: string; date: string }, list: SheetRow[]) {
  const header = ["Event", "Date", "Name", "Grade", "Rank", "Attendance"].map(cell).join(",");
  const lines = list.map((r) =>
    [
      event.title,
      event.date,
      r.name,
      r.grade,
      r.rank,
      r.status ? statusLabel[r.status] : "Not marked",
    ]
      .map(cell)
      .join(","),
  );
  return [header, ...lines].join("\r\n");
}

/** Browser only: downloads text as a file. */
export function downloadText(filename: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
