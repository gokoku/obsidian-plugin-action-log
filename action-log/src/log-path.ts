import { sanitizeSubject } from "./sanitize";
import type { ActionLogKind } from "./types";

/** 設定未指定時の既定フォルダ。空文字 = Vault 直下 */
export const DEFAULT_LOG_FOLDER = "";

export function normalizeLogFolder(folder: string): string {
  return folder.trim().replace(/^\/+|\/+$/g, "");
}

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
  kind: ActionLogKind,
  folder: string = DEFAULT_LOG_FOLDER
): string {
  const root = normalizeLogFolder(folder);
  const name = buildLogFileName(subject, date, kind);
  return root ? `${root}/${name}` : name;
}
