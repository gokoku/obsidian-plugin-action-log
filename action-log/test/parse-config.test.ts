import { describe, expect, it } from "vitest";
import { parseActionLogConfig } from "../src/parse-config";

describe("parseActionLogConfig", () => {
  it("parses title, project, days", () => {
    expect(
      parseActionLogConfig("title: 今日のログ\nproject: all\ndays: 1\n")
    ).toEqual({ title: "今日のログ", project: "all", days: 1 });
  });

  it("defaults title and leaves project/days null when omitted", () => {
    expect(parseActionLogConfig("")).toEqual({
      title: "ログ",
      project: null,
      days: null,
    });
  });

  it("ignores unknown keys and blank lines", () => {
    expect(
      parseActionLogConfig("title: 軌跡\nfoo: bar\n\ndays: 3")
    ).toEqual({ title: "軌跡", project: null, days: 3 });
  });

  it("rejects non-positive days as null", () => {
    expect(parseActionLogConfig("days: 0").days).toBeNull();
    expect(parseActionLogConfig("days: -2").days).toBeNull();
    expect(parseActionLogConfig("days: x").days).toBeNull();
  });
});
