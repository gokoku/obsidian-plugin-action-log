import type { ActionLogConfig } from "./types";

export function parseActionLogConfig(source: string): ActionLogConfig {
  const result: ActionLogConfig = {
    title: "ログ",
    project: null,
    days: null,
  };

  for (const rawLine of source.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === "title" && value) {
      result.title = value;
    } else if (key === "project" && value) {
      result.project = value;
    } else if (key === "days") {
      const n = Number(value);
      result.days = Number.isInteger(n) && n > 0 ? n : null;
    }
  }

  return result;
}
