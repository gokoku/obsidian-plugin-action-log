import { describe, expect, it } from "vitest";
import { appendActionHeading } from "../src/append-heading";

describe("appendActionHeading", () => {
  it("appends heading and blank line to empty-ish body", () => {
    const body = `---
log-date: 2026-12-04
log-subject: 2026-12-04
---
`;
    const result = appendActionHeading(body, "11:21");
    expect(result.body).toBe(`${body}\n## 11:21\n\n`);
    // body 末尾が単一 \n のとき実装は空行を1つ足してから見出しを付けるため、
    // 0-based headingLine は 5（当初の期待 4 から実測に合わせて修正）
    expect(result.headingLine).toBe(5);
  });

  it("does not strip existing content", () => {
    const body = `---
log-date: 2026-12-04
log-subject: X
log-project: "[[X]]"
---

## 10:00
hello
`;
    const result = appendActionHeading(body, "11:00");
    expect(result.body.endsWith("## 11:00\n\n")).toBe(true);
    expect(result.body).toContain("## 10:00\nhello");
  });
});
