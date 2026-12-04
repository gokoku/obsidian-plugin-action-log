import type { ActionLogKind } from "./types";

function quoteYamlString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

export function buildLogFrontmatter(
  subject: string,
  date: string,
  kind: ActionLogKind
): string {
  const lines = [
    "---",
    // Quote dates so Obsidian does not parse bare YYYY-MM-DD as Date/Moment.
    `log-date: ${quoteYamlString(date)}`,
    `log-subject: ${quoteYamlString(subject)}`,
  ];
  if (kind === "project") {
    lines.push(`log-project: "[[${subject}]]"`);
  }
  lines.push("---", "");
  return lines.join("\n");
}
