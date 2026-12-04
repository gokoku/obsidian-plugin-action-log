import { sanitizeSubject } from "./sanitize";
import type { ActionLogKind } from "./types";

/** 設定未指定時の既定フォルダ */
export const DEFAULT_LOG_FOLDER = "memos";

/** @deprecated 互換用。新規コードは DEFAULT_LOG_FOLDER / 設定値を使う */
export const LOG_FOLDER = DEFAULT_LOG_FOLDER;

export function normalizeLogFolder(folder: string): string {
  return folder.trim().replace(/^\/+|\/+$/g, "") || DEFAULT_LOG_FOLDER;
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
  return `${root}/${buildLogFileName(subject, date, kind)}`;
}
