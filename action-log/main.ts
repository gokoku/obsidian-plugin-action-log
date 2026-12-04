import { Plugin, TFile } from "obsidian";
import { LogService } from "./src/log-service";
import { localYmd } from "./src/local-ymd";
import { parseActionLogConfig } from "./src/parse-config";
import {
  DEFAULT_SETTINGS,
  type ActionLogSettings,
} from "./src/settings";
import { renderActionLogBlock } from "./ui/render-block";
import { ActionLogSettingTab } from "./ui/settings-tab";

export default class ActionLogPlugin extends Plugin {
  settings: ActionLogSettings = { ...DEFAULT_SETTINGS };
  service!: LogService;

  async onload() {
    await this.loadSettings();
    this.service = new LogService(this.app, () => this.settings.logFolder);
    this.addSettingTab(new ActionLogSettingTab(this.app, this));
    // 設定でフォルダを指定している場合のみ、無ければ起動時に用意する
    try {
      await this.service.ensureLogFolder();
    } catch (e) {
      console.error("Action Log: failed to ensure log folder", e);
    }

    this.registerMarkdownCodeBlockProcessor(
      "action-log",
      async (source, el, ctx) => {
        const config = parseActionLogConfig(source);
        const file = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
        const hostTitle =
          file instanceof TFile
            ? file.basename
            : ctx.sourcePath.split("/").pop()?.replace(/\.md$/, "") ?? "";
        await renderActionLogBlock({
          el,
          config,
          hostPath: ctx.sourcePath,
          hostTitle,
          hostFile: file instanceof TFile ? file : null,
          today: localYmd(),
          service: this.service,
          app: this.app,
        });
      }
    );
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
