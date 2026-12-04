import { describe, expect, it } from "vitest";
import { buildLogFrontmatter } from "../src/frontmatter";

describe("buildLogFrontmatter", () => {
  it("includes project wikilink for project kind", () => {
    expect(
      buildLogFrontmatter("MIDIコントローラの作成", "2026-12-04", "project")
    ).toBe(`---
log-date: "2026-12-04"
log-subject: "MIDIコントローラの作成"
log-project: "[[MIDIコントローラの作成]]"
---
`);
  });

  it("omits log-project for day kind", () => {
    expect(buildLogFrontmatter("2026-12-04", "2026-12-04", "day")).toBe(`---
log-date: "2026-12-04"
log-subject: "2026-12-04"
---
`);
  });
});

