import { describe, expect, it } from "vitest";
import { toLogDateString, toLogSubjectString } from "../src/fm-value";

describe("toLogDateString", () => {
  it("trims a YYYY-MM-DD string", () => {
    expect(toLogDateString(" 2026-12-04 ")).toBe("2026-12-04");
  });

  it("converts Date to local YMD", () => {
    expect(toLogDateString(new Date(2026, 11, 4))).toBe("2026-12-04");
  });

  it("formats moment-like objects", () => {
    const momentLike = {
      format(pattern: string) {
        expect(pattern).toBe("YYYY-MM-DD");
        return "2026-12-04";
      },
    };
    expect(toLogDateString(momentLike)).toBe("2026-12-04");
  });

  it("returns null for unusable values", () => {
    expect(toLogDateString("not-a-date")).toBeNull();
    expect(toLogDateString(null)).toBeNull();
    expect(toLogDateString(42)).toBeNull();
    expect(toLogDateString({})).toBeNull();
  });
});

describe("toLogSubjectString", () => {
  it("trims non-empty strings", () => {
    expect(toLogSubjectString(" MIDIコントローラの作成 ")).toBe(
      "MIDIコントローラの作成"
    );
  });

  it("converts Date subjects (day logs) to local YMD", () => {
    expect(toLogSubjectString(new Date(2026, 11, 4))).toBe("2026-12-04");
  });

  it("formats moment-like subjects", () => {
    const momentLike = {
      format() {
        return "2026-12-04";
      },
    };
    expect(toLogSubjectString(momentLike)).toBe("2026-12-04");
  });

  it("returns null for empty or unusable values", () => {
    expect(toLogSubjectString("   ")).toBeNull();
    expect(toLogSubjectString(null)).toBeNull();
    expect(toLogSubjectString(undefined)).toBeNull();
  });
});
