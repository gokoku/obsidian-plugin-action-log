import { App, MarkdownView, TFile, TFolder } from "obsidian";
import { appendActionHeading } from "./append-heading";
import { ensureProjectActionLogEmbed } from "./ensure-embed";
import { extractEntriesFromMarkdown } from "./extract-entries";
import { filterAndSortEntries } from "./filter-entries";
import { toLogDateString, toLogSubjectString } from "./fm-value";
import { buildLogFrontmatter } from "./frontmatter";
import { buildLogPath, normalizeLogFolder } from "./log-path";
import { localYmd } from "./local-ymd";
import {
  isDaySubject,
  resolveBaseDate,
  resolveEffectiveProject,
} from "./resolve-subject";
import type { ActionLogConfig, ActionLogKind, LogEntry } from "./types";

function localHm(d = new Date()): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

export class LogService {
  constructor(
    private app: App,
    private getLogFolder: () => string
  ) {}

  private folder(): string {
    return normalizeLogFolder(this.getLogFolder());
  }

  async ensureLogFolder(): Promise<string> {
    const folder = this.folder();
    const parts = folder.split("/").filter((p) => p.length > 0);
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      const existing = this.app.vault.getAbstractFileByPath(acc);
      if (existing instanceof TFolder) continue;
      if (existing) {
        throw new Error(`Action Log: "${acc}" exists but is not a folder`);
      }
      await this.app.vault.createFolder(acc);
    }
    return folder;
  }

  async listEntries(
    config: ActionLogConfig,
    hostPath: string,
    hostTitle: string
  ): Promise<LogEntry[]> {
    const project = resolveEffectiveProject(config, hostTitle);
    const baseDate = resolveBaseDate(hostPath, hostTitle, localYmd());
    const collected: LogEntry[] = [];
    const folder = this.folder();

    const files = this.app.vault.getMarkdownFiles().filter((f) => {
      if (!f.basename.startsWith("LOG-")) return false;
      if (!folder) return !f.path.includes("/");
      return f.path.startsWith(`${folder}/`);
    });

    for (const file of files) {
      const cache = this.app.metadataCache.getFileCache(file);
      const fm = cache?.frontmatter;
      const date = toLogDateString(fm?.["log-date"]);
      const subject = toLogSubjectString(fm?.["log-subject"]);
      if (date == null || subject == null) continue;

      const kind: ActionLogKind = isDaySubject(subject, date)
        ? "day"
        : "project";
      const markdown = await this.app.vault.read(file);
      collected.push(
        ...extractEntriesFromMarkdown({
          markdown,
          filePath: file.path,
          date,
          subject,
          kind,
        })
      );
    }

    return filterAndSortEntries(collected, {
      project,
      baseDate,
      days: config.days,
    });
  }

  async record(opts: {
    subject: string;
    kind: ActionLogKind;
    baseDate: string;
    hostFile?: TFile;
  }): Promise<{ filePath: string; headingLine: number }> {
    const { subject, kind, baseDate, hostFile } = opts;

    if (kind === "project") {
      const subjectNote = this.findNoteByTitle(subject, hostFile);
      if (subjectNote) {
        const hostContent = await this.app.vault.read(subjectNote);
        const { markdown, changed } = ensureProjectActionLogEmbed(hostContent);
        if (changed) {
          await this.app.vault.modify(subjectNote, markdown);
        }
      }
    }

    await this.ensureLogFolder();
    const path = buildLogPath(subject, baseDate, kind, this.folder());
    const time = localHm();
    const existing = this.app.vault.getAbstractFileByPath(path);

    let headingLine: number;
    if (existing instanceof TFile) {
      const content = await this.app.vault.read(existing);
      const appended = appendActionHeading(content, time);
      await this.app.vault.modify(existing, appended.body);
      headingLine = appended.headingLine;
    } else {
      const frontmatter = buildLogFrontmatter(subject, baseDate, kind);
      const appended = appendActionHeading(frontmatter, time);
      await this.app.vault.create(path, appended.body);
      headingLine = appended.headingLine;
    }

    await this.openAtHeading(path, headingLine);
    return { filePath: path, headingLine };
  }

  /**
   * project: all の候補。既存ログの対象名＋今のノート名。
   * 特別ラベルは使わず、日付ノートならノート名（YYYY-MM-DD）が候補になる。
   */
  listKnownSubjects(hostTitle?: string): string[] {
    const folder = this.folder();
    const subjects = new Set<string>();

    for (const file of this.app.vault.getMarkdownFiles()) {
      if (!file.basename.startsWith("LOG-")) continue;
      if (folder) {
        if (!file.path.startsWith(`${folder}/`)) continue;
      } else if (file.path.includes("/")) {
        continue;
      }

      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
      const date = toLogDateString(fm?.["log-date"]);
      const subject = toLogSubjectString(fm?.["log-subject"]);
      if (date == null || subject == null) continue;
      subjects.add(subject);
    }

    if (hostTitle) {
      subjects.add(hostTitle);
    }

    return [...subjects].sort((a, b) => a.localeCompare(b));
  }

  findNoteByTitle(title: string, hostFile?: TFile): TFile | null {
    if (hostFile && hostFile.basename === title) return hostFile;
    const matches = this.app.vault
      .getMarkdownFiles()
      .filter((f) => f.basename === title && !f.basename.startsWith("LOG-"));
    return matches[0] ?? null;
  }

  async openAtHeading(filePath: string, headingLine: number): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(filePath);
    if (!(file instanceof TFile)) return;

    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file, { active: true });
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    view?.editor.setCursor({ line: headingLine + 1, ch: 0 });
  }
}
