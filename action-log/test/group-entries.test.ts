import { describe, expect, it } from "vitest";
import { groupEntriesByDate } from "../src/group-entries";
import type { LogEntry } from "../src/types";

function e(
  partial: Pick<LogEntry, "date" | "subject" | "time"> & Partial<LogEntry>
): LogEntry {
  return {
    kind: "project",
    preview: "x",
    filePath: "logs/x.md",
    headingLine: 0,
    ...partial,
  };
}

describe("groupEntriesByDate", () => {
  it("returns empty array for no entries", () => {
    expect(groupEntriesByDate([])).toEqual([]);
  });

  it("groups consecutive same dates preserving order", () => {
    const entries = [
      e({ date: "2026-12-07", subject: "A", time: "10:16", preview: "n" }),
      e({ date: "2026-12-04", subject: "A", time: "12:00", preview: "a2" }),
      e({ date: "2026-12-04", subject: "B", time: "09:00", preview: "b" }),
      e({ date: "2026-12-01", subject: "A", time: "08:00", preview: "old" }),
    ];
    const groups = groupEntriesByDate(entries);
    expect(groups.map((g) => g.date)).toEqual([
      "2026-12-07",
      "2026-12-04",
      "2026-12-01",
    ]);
    expect(groups[1].entries.map((r) => r.preview)).toEqual(["a2", "b"]);
  });

  it("keeps a single-day list as one group", () => {
    const entries = [
      e({ date: "2026-12-04", subject: "A", time: "10:00" }),
      e({ date: "2026-12-04", subject: "A", time: "11:00" }),
    ];
    const groups = groupEntriesByDate(entries);
    expect(groups).toHaveLength(1);
    expect(groups[0].date).toBe("2026-12-04");
    expect(groups[0].entries).toHaveLength(2);
  });
});
