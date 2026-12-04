import { describe, expect, it } from "vitest";
import { sanitizeSubject } from "../src/sanitize";

describe("sanitizeSubject", () => {
  it("replaces filesystem-illegal and wiki-hostile characters", () => {
    expect(sanitizeSubject('a/b:c*d?e"f<g>h|i#j[k]l^m')).toBe(
      "a-b-c-d-e-f-g-h-i-j-k-l-m"
    );
  });

  it("collapses repeated dashes and trims edges", () => {
    expect(sanitizeSubject("  foo---bar  ")).toBe("foo-bar");
  });

  it("keeps Japanese and spaces as-is (spaces stay)", () => {
    expect(sanitizeSubject("MIDIコントローラの作成")).toBe(
      "MIDIコントローラの作成"
    );
  });
});
