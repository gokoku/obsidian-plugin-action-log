import { describe, expect, it } from "vitest";
import { SUBJECT_WIDTH, formatSubjectDisplay } from "../src/format-subject";

describe("formatSubjectDisplay", () => {
  it("exports width 12", () => {
    expect(SUBJECT_WIDTH).toBe(12);
  });

  it("pads short subject on the right with spaces", () => {
    expect(formatSubjectDisplay("Demo")).toBe("Demo        ");
    expect(formatSubjectDisplay("Demo").length).toBe(12);
  });

  it("leaves exactly 12 characters unchanged", () => {
    const s = "abcdefghijkl";
    expect(s.length).toBe(12);
    expect(formatSubjectDisplay(s)).toBe(s);
  });

  it("truncates longer subject to 11 chars plus ellipsis", () => {
    expect(formatSubjectDisplay("LongerNameHere")).toBe("LongerNameH…");
    expect(formatSubjectDisplay("LongerNameHere").length).toBe(12);
  });

  it("counts Japanese characters as one each", () => {
    expect(formatSubjectDisplay("プロジェクト").length).toBe(12);
    const longJa = "あいうえおかきくけこさしす";
    expect(longJa.length).toBe(13);
    expect(formatSubjectDisplay(longJa)).toBe("あいうえおかきくけこさ…");
    expect(formatSubjectDisplay(longJa).length).toBe(12);
  });
});
