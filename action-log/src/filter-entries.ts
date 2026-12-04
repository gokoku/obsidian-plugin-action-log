import type { LogEntry } from "./types";

function parseYmd(s: string): number {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function dateInRange(
  date: string,
  baseDate: string,
  days: number | null
): boolean {
  if (days == null) return true;
  const base = parseYmd(baseDate);
  const cur = parseYmd(date);
  const min = base - (days - 1) * 86_400_000;
  return cur >= min && cur <= base;
}

export function filterAndSortEntries(
  entries: LogEntry[],
  opts: {
    project: string | "all";
    baseDate: string;
    days: number | null;
  }
): LogEntry[] {
  const filtered = entries.filter((e) => {
    if (opts.project !== "all" && e.subject !== opts.project) return false;
    return dateInRange(e.date, opts.baseDate, opts.days);
  });

  return filtered.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.filePath !== b.filePath) return a.filePath.localeCompare(b.filePath);
    return a.headingLine - b.headingLine;
  });
}
