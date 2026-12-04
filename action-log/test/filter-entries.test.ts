import { describe, expect, it } from "vitest";
import { filterAndSortEntries } from "../src/filter-entries";
import type { LogEntry } from "../src/types";

function e(
  partial: Pick<LogEntry, "date" | "subject" | "time"> &
    Partial<LogEntry>
): LogEntry {
  return {
    kind: "project",
    preview: "x",
    filePath: "memos/x.md",
    headingLine: 0,
    ...partial,
  };
}

describe("filterAndSortEntries", () => {
  const data = [
    e({ date: "2026-12-04", subject: "A", time: "10:00", preview: "a1" }),
    e({ date: "2026-12-04", subject: "A", time: "12:00", preview: "a2" }),
    e({ date: "2026-12-03", subject: "B", time: "09:00", preview: "b" }),
    e({ date: "2026-12-01", subject: "A", time: "08:00", preview: "old" }),
  ];

  it("filters by subject when not all", () => {
    const rows = filterAndSortEntries(data, {
      project: "A",
      baseDate: "2026-12-04",
      days: null,
    });
    expect(rows.map((r) => r.preview)).toEqual(["a1", "a2", "old"]);
  });

  it("applies days window inclusive of baseDate", () => {
    const rows = filterAndSortEntries(data, {
      project: "all",
      baseDate: "2026-12-04",
      days: 2,
    });
    expect(rows.map((r) => `${r.date}:${r.time}`)).toEqual([
      "2026-12-04:10:00",
      "2026-12-04:12:00",
      "2026-12-03:09:00",
    ]);
  });

  it("sorts newer date first, then heading order within day", () => {
    const rows = filterAndSortEntries(data, {
      project: "all",
      baseDate: "2026-12-04",
      days: null,
    });
    expect(rows.map((r) => `${r.date}:${r.time}`)).toEqual([
      "2026-12-04:10:00",
      "2026-12-04:12:00",
      "2026-12-03:09:00",
      "2026-12-01:08:00",
    ]);
  });
});
