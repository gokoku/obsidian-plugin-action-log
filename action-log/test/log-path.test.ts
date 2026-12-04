import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOG_FOLDER,
  buildLogFileName,
  buildLogPath,
  normalizeLogFolder,
} from "../src/log-path";

describe("buildLogFileName", () => {
  it("builds project log name", () => {
    expect(
      buildLogFileName("MIDIコントローラの作成", "2026-12-04", "project")
    ).toBe("LOG-MIDIコントローラの作成-2026-12-04.md");
  });

  it("builds day log name without doubling the date", () => {
    expect(buildLogFileName("2026-12-04", "2026-12-04", "day")).toBe(
      "LOG-2026-12-04.md"
    );
  });

  it("sanitizes subject inside project filename", () => {
    expect(buildLogFileName("a/b", "2026-12-04", "project")).toBe(
      "LOG-a-b-2026-12-04.md"
    );
  });
});

describe("DEFAULT_LOG_FOLDER", () => {
  it("is vault root (empty string)", () => {
    expect(DEFAULT_LOG_FOLDER).toBe("");
  });
});

describe("normalizeLogFolder", () => {
  it("trims slashes and whitespace", () => {
    expect(normalizeLogFolder("  logs/daily/  ")).toBe("logs/daily");
  });

  it("keeps empty as vault root", () => {
    expect(normalizeLogFolder("   ")).toBe("");
  });
});

describe("buildLogPath", () => {
  it("uses vault root when folder omitted or empty", () => {
    expect(buildLogPath("X", "2026-12-04", "project")).toBe(
      "LOG-X-2026-12-04.md"
    );
    expect(buildLogPath("X", "2026-12-04", "project", "")).toBe(
      "LOG-X-2026-12-04.md"
    );
  });

  it("uses the given folder", () => {
    expect(buildLogPath("X", "2026-12-04", "project", "action-logs")).toBe(
      "action-logs/LOG-X-2026-12-04.md"
    );
  });
});
