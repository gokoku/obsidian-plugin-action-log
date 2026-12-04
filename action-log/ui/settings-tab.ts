import { App, PluginSettingTab, Setting } from "obsidian";
import type ActionLogPlugin from "../main";
import { DEFAULT_SETTINGS } from "../src/settings";

export class ActionLogSettingTab extends PluginSettingTab {
  plugin: ActionLogPlugin;

  constructor(app: App, plugin: ActionLogPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Action Log" });

    new Setting(containerEl)
      .setName("ログフォルダ")
      .setDesc(
        "ログノートを置く Vault 内フォルダ（相対パス）。空にすると memos。"
      )
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.logFolder)
          .setValue(this.plugin.settings.logFolder)
          .onChange(async (value) => {
            this.plugin.settings.logFolder = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
