import type { ActionLogConfig } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function resolveEffectiveProject(
  config: ActionLogConfig,
  hostNoteTitle: string
): string | "all" {
  if (config.project === "all") return "all";
  if (config.project && config.project.length > 0) return config.project;
  return hostNoteTitle;
}

export function resolveBaseDate(
  hostPath: string,
  hostTitle: string,
  today: string
): string {
  const base = hostPath.split("/").pop() ?? "";
  const fromFile = base.replace(/\.md$/i, "");
  if (DATE_RE.test(fromFile)) return fromFile;
  if (DATE_RE.test(hostTitle)) return hostTitle;
  return today;
}

export function isDaySubject(subject: string, date: string): boolean {
  return subject === date && DATE_RE.test(subject);
}
