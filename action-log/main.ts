import { Plugin, TFile } from "obsidian";
import { LogService } from "./src/log-service";
import { localYmd } from "./src/local-ymd";
import { parseActionLogConfig } from "./src/parse-config";
import { renderActionLogBlock } from "./ui/render-block";

export default class ActionLogPlugin extends Plugin {
  service!: LogService;

  async onload() {
    this.service = new LogService(this.app);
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
}
