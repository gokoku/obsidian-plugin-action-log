import { sanitizeSubject } from "./sanitize";
import type { ActionLogKind } from "./types";

export const LOG_FOLDER = "memos";

export function buildLogFileName(
  subject: string,
  date: string,
  kind: ActionLogKind
): string {
  if (kind === "day") {
    return `LOG-${date}.md`;
  }
  return `LOG-${sanitizeSubject(subject)}-${date}.md`;
}

export function buildLogPath(
  subject: string,
  date: string,
  kind: ActionLogKind
): string {
  return `${LOG_FOLDER}/${buildLogFileName(subject, date, kind)}`;
}
