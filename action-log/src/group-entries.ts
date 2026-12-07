import type { LogEntry } from "./types";

export interface DateGroup {
  date: string;
  entries: LogEntry[];
}

/** Group already date-sorted entries into consecutive same-date buckets. */
export function groupEntriesByDate(entries: LogEntry[]): DateGroup[] {
  const groups: DateGroup[] = [];
  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (last && last.date === entry.date) {
      last.entries.push(entry);
    } else {
      groups.push({ date: entry.date, entries: [entry] });
    }
  }
  return groups;
}
