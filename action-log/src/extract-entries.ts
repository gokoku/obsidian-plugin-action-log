import type { ActionLogKind, LogEntry } from "./types";

const TIME_H2 = /^##\s+(\d{1,2}:\d{2})\s*$/;
const IMAGE_ONLY = /^!\[\[.+\]\]\s*$/;

export function isImageOnlyLine(line: string): boolean {
  return IMAGE_ONLY.test(line.trim());
}

export function extractEntriesFromMarkdown(args: {
  markdown: string;
  filePath: string;
  date: string;
  subject: string;
  kind: ActionLogKind;
}): LogEntry[] {
  const lines = args.markdown.split("\n");
  const entries: LogEntry[] = [];

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(TIME_H2);
    if (!match) continue;

    let preview = "";
    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j];
      if (/^##\s+/.test(line)) break;
      if (/^#\s+/.test(line)) break;
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (isImageOnlyLine(trimmed)) continue;
      preview = trimmed;
      break;
    }

    entries.push({
      date: args.date,
      subject: args.subject,
      kind: args.kind,
      time: match[1],
      preview,
      filePath: args.filePath,
      headingLine: i,
    });
  }

  return entries;
}
