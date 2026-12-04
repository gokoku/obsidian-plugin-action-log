import { describe, expect, it } from "vitest";
import {
  isDaySubject,
  resolveBaseDate,
  resolveEffectiveProject,
} from "../src/resolve-subject";

describe("resolveEffectiveProject", () => {
  it("uses host title when project omitted", () => {
    expect(
      resolveEffectiveProject(
        { title: "軌跡", project: null, days: null },
        "MIDIコントローラの作成"
      )
    ).toBe("MIDIコントローラの作成");
  });

  it("keeps all", () => {
    expect(
      resolveEffectiveProject(
        { title: "今日のログ", project: "all", days: 1 },
        "2026-12-04"
      )
    ).toBe("all");
  });

  it("keeps explicit project name", () => {
    expect(
      resolveEffectiveProject(
        { title: "軌跡", project: "Other", days: null },
        "Host"
      )
    ).toBe("Other");
  });
});

describe("resolveBaseDate", () => {
  it("uses YYYY-MM-DD from daily-journal path", () => {
    expect(
      resolveBaseDate("daily-journal/2026-12-04.md", "Journaling", "2026-12-05")
    ).toBe("2026-12-04");
  });

  it("falls back to today when not a dated journal path", () => {
    expect(
      resolveBaseDate("Projects/Foo.md", "Foo", "2026-12-05")
    ).toBe("2026-12-05");
  });

  it("uses title if title is YYYY-MM-DD", () => {
    expect(
      resolveBaseDate("memos/note.md", "2026-11-01", "2026-12-05")
    ).toBe("2026-11-01");
  });
});

describe("isDaySubject", () => {
  it("is true when subject equals the date", () => {
    expect(isDaySubject("2026-12-04", "2026-12-04")).toBe(true);
    expect(isDaySubject("MIDI", "2026-12-04")).toBe(false);
  });
});
