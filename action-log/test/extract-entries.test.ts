import { describe, expect, it } from "vitest";
import { extractEntriesFromMarkdown } from "../src/extract-entries";

const sample = `---
log-date: 2026-12-04
log-subject: MIDIコントローラの作成
log-project: "[[MIDIコントローラの作成]]"
---

## 11:21
ESP32 から音が出た。配線はこの写真。

![[img.png]]

## 15:02
![[only.png]]

## 16:00

`;

describe("extractEntriesFromMarkdown", () => {
  it("reads time and first non-empty non-image-only line", () => {
    const entries = extractEntriesFromMarkdown({
      markdown: sample,
      filePath: "memos/LOG-MIDIコントローラの作成-2026-12-04.md",
      date: "2026-12-04",
      subject: "MIDIコントローラの作成",
      kind: "project",
    });
    expect(entries).toEqual([
      {
        date: "2026-12-04",
        subject: "MIDIコントローラの作成",
        kind: "project",
        time: "11:21",
        preview: "ESP32 から音が出た。配線はこの写真。",
        filePath: "memos/LOG-MIDIコントローラの作成-2026-12-04.md",
        headingLine: 6,
      },
      {
        date: "2026-12-04",
        subject: "MIDIコントローラの作成",
        kind: "project",
        time: "15:02",
        preview: "",
        filePath: "memos/LOG-MIDIコントローラの作成-2026-12-04.md",
        headingLine: 11,
      },
      {
        date: "2026-12-04",
        subject: "MIDIコントローラの作成",
        kind: "project",
        time: "16:00",
        preview: "",
        filePath: "memos/LOG-MIDIコントローラの作成-2026-12-04.md",
        headingLine: 14,
      },
    ]);
  });

  it("ignores H1 and non-time H2", () => {
    const md = "# Title\n\n## Notes\nhello\n\n## 09:00\nok\n";
    const entries = extractEntriesFromMarkdown({
      markdown: md,
      filePath: "memos/LOG-2026-12-04.md",
      date: "2026-12-04",
      subject: "2026-12-04",
      kind: "day",
    });
    expect(entries).toHaveLength(1);
    expect(entries[0].time).toBe("09:00");
    expect(entries[0].preview).toBe("ok");
  });
});
