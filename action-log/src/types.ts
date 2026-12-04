export type ActionLogKind = "project" | "day";

export interface ActionLogConfig {
  title: string;
  /** 省略時はホストノートタイトル。`"all"` は全対象 */
  project: string | null;
  /** null = 制限なし */
  days: number | null;
}

export interface LogEntry {
  date: string;
  subject: string;
  kind: ActionLogKind;
  time: string;
  preview: string;
  /** vault-relative path */
  filePath: string;
  /** 0-based line of the ## heading */
  headingLine: number;
}
