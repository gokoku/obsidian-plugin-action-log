import { Notice, setIcon, type App, type TFile } from "obsidian";
import { formatSubjectDisplay } from "../src/format-subject";
import { groupEntriesByDate } from "../src/group-entries";
import type { LogService } from "../src/log-service";
import {
  isDaySubject,
  resolveBaseDate,
  resolveEffectiveProject,
} from "../src/resolve-subject";
import type { ActionLogConfig } from "../src/types";

export interface RenderActionLogBlockArgs {
  el: HTMLElement;
  config: ActionLogConfig;
  hostPath: string;
  hostTitle: string;
  hostFile: TFile | null;
  today: string;
  service: LogService;
  app: App;
}

export async function renderActionLogBlock(
  args: RenderActionLogBlockArgs
): Promise<void> {
  const { el, config, hostPath, hostTitle, hostFile, today, service } = args;

  const listFilter = resolveEffectiveProject(config, hostTitle);
  const baseDate = resolveBaseDate(hostPath, hostTitle, today);

  const block = el.createDiv({ cls: "action-log-block" });
  const header = block.createDiv({ cls: "action-log-header" });
  header.createDiv({ cls: "action-log-title", text: config.title });
  const button = header.createEl("button", {
    cls: "action-log-record",
    attr: { "aria-label": "記録", title: "記録" },
  });
  setIcon(button, "play");

  const entries = await service.listEntries(config, hostPath, hostTitle);

  if (entries.length === 0) {
    block.createDiv({
      cls: "action-log-empty",
      text: "まだログがありません",
    });
  } else {
    const groups = groupEntriesByDate(entries);
    for (const group of groups) {
      const day = block.createDiv({ cls: "action-log-day" });
      day.createDiv({ cls: "action-log-date", text: group.date });
      const list = day.createEl("ul", { cls: "action-log-list" });
      for (const entry of group.entries) {
        const row = list.createEl("li", { cls: "action-log-row" });
        row.createSpan({ cls: "action-log-time", text: entry.time });
        if (listFilter === "all") {
          row.createSpan({
            cls: "action-log-subject",
            text: formatSubjectDisplay(entry.subject),
          });
        }
        row.createSpan({ cls: "action-log-preview", text: entry.preview });
        row.addEventListener("click", () => {
          void service.openAtHeading(entry.filePath, entry.headingLine);
        });
      }
    }
  }

  button.addEventListener("click", () => {
    void onRecordClick({
      listFilter,
      hostTitle,
      baseDate,
      hostFile,
      service,
      el,
      args,
    });
  });
}

async function onRecordClick(opts: {
  listFilter: string | "all";
  hostTitle: string;
  baseDate: string;
  hostFile: TFile | null;
  service: LogService;
  el: HTMLElement;
  args: RenderActionLogBlockArgs;
}): Promise<void> {
  const { listFilter, hostTitle, baseDate, hostFile, service, el, args } =
    opts;

  try {
    // all でも記録先は常に今のノート自身（対象選択ダイアログは出さない）
    const subject = listFilter === "all" ? hostTitle : listFilter;
    const kind = isDaySubject(subject, baseDate) ? "day" : "project";
    await recordAndRefresh({
      service,
      subject,
      kind,
      baseDate,
      hostFile,
      el,
      args,
    });
  } catch (e) {
    notifyRecordError(e);
  }
}

async function recordAndRefresh(opts: {
  service: LogService;
  subject: string;
  kind: "day" | "project";
  baseDate: string;
  hostFile: TFile | null;
  el: HTMLElement;
  args: RenderActionLogBlockArgs;
}): Promise<void> {
  const { service, subject, kind, baseDate, hostFile, el, args } = opts;
  await service.record({
    subject,
    kind,
    baseDate,
    hostFile: hostFile ?? undefined,
  });
  el.empty();
  await renderActionLogBlock(args);
}

function notifyRecordError(e: unknown): void {
  console.error(e);
  new Notice(
    `Action Log: 記録に失敗しました（${e instanceof Error ? e.message : String(e)}）`
  );
}
