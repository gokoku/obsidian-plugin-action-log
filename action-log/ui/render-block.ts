import { Notice, type App, type TFile } from "obsidian";
import type { LogService } from "../src/log-service";
import {
  isDaySubject,
  resolveBaseDate,
  resolveEffectiveProject,
} from "../src/resolve-subject";
import type { ActionLogConfig } from "../src/types";
import { DAY_ACTION_LABEL, SubjectSuggestModal } from "./subject-suggest";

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
  const { el, config, hostPath, hostTitle, hostFile, today, service, app } =
    args;

  const effective = resolveEffectiveProject(config, hostTitle);
  const baseDate = resolveBaseDate(hostPath, hostTitle, today);

  const block = el.createDiv({ cls: "action-log-block" });
  const header = block.createDiv({ cls: "action-log-header" });
  header.createDiv({ cls: "action-log-title", text: config.title });
  const button = header.createEl("button", { text: "記録" });

  const entries = await service.listEntries(config, hostPath, hostTitle);

  if (entries.length === 0) {
    block.createDiv({
      cls: "action-log-empty",
      text: "まだログがありません",
    });
  } else {
    const list = block.createEl("ul", { cls: "action-log-list" });
    for (const entry of entries) {
      const row = list.createEl("li", { cls: "action-log-row" });
      row.createSpan({ cls: "action-log-time", text: entry.time });
      if (effective === "all") {
        row.createSpan({ cls: "action-log-subject", text: entry.subject });
      }
      row.createSpan({ cls: "action-log-preview", text: entry.preview });
      row.addEventListener("click", () => {
        void service.openAtHeading(entry.filePath, entry.headingLine);
      });
    }
  }

  button.addEventListener("click", () => {
    void onRecordClick({
      effective,
      baseDate,
      hostFile,
      service,
      app,
      el,
      args,
    });
  });
}

async function onRecordClick(opts: {
  effective: string | "all";
  baseDate: string;
  hostFile: TFile | null;
  service: LogService;
  app: App;
  el: HTMLElement;
  args: RenderActionLogBlockArgs;
}): Promise<void> {
  const { effective, baseDate, hostFile, service, app, el, args } = opts;

  try {
    if (effective === "all") {
      const subjects = service.listProjectSubjects();
      new SubjectSuggestModal(app, subjects, (picked) => {
        void (async () => {
          try {
            if (picked === DAY_ACTION_LABEL) {
              await service.record({
                subject: baseDate,
                kind: "day",
                baseDate,
                hostFile: hostFile ?? undefined,
              });
            } else {
              await service.record({
                subject: picked,
                kind: "project",
                baseDate,
                hostFile: hostFile ?? undefined,
              });
            }
            el.empty();
            await renderActionLogBlock(args);
          } catch (e) {
            console.error(e);
            new Notice(
              `Action Log: 記録に失敗しました（${e instanceof Error ? e.message : String(e)}）`
            );
          }
        })();
      }).open();
      return;
    }

    const subject = effective;
    const kind = isDaySubject(subject, baseDate) ? "day" : "project";
    await service.record({
      subject,
      kind,
      baseDate,
      hostFile: hostFile ?? undefined,
    });
    el.empty();
    await renderActionLogBlock(args);
  } catch (e) {
    console.error(e);
    new Notice(
      `Action Log: 記録に失敗しました（${e instanceof Error ? e.message : String(e)}）`
    );
  }
}
