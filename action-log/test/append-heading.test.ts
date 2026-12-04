import { describe, expect, it } from "vitest";
import { appendActionHeading } from "../src/append-heading";

describe("appendActionHeading", () => {
  it("puts a blank line before --- then ## time", () => {
    const body = `---
log-date: 2026-12-04
log-subject: 2026-12-04
---
`;
    const result = appendActionHeading(body, "11:21");
    expect(result.body).toBe(`${body}\n\n---\n## 11:21\n\n`);
    const lines = result.body.split("\n");
    expect(lines[result.headingLine]).toBe("## 11:21");
    expect(lines[result.headingLine - 1]).toBe("---");
  });

  it("does not let previous text sit on the same line as ---", () => {
    const body = "hello";
    const result = appendActionHeading(body, "09:00");
    expect(result.body).toBe("hello\n\n\n---\n## 09:00\n\n");
    expect(result.body.split("\n")[result.headingLine]).toBe("## 09:00");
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
    expect(result.body.endsWith("\n---\n## 11:00\n\n")).toBe(true);
    expect(result.body).toContain("## 10:00\nhello");
    expect(result.body.split("\n")[result.headingLine]).toBe("## 11:00");
  });
});
