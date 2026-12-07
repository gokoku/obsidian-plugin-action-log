var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ActionLogPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian5 = require("obsidian");

// src/log-service.ts
var import_obsidian = require("obsidian");

// src/append-heading.ts
function appendActionHeading(body, time) {
  let prefix = body.endsWith("\n") ? body : body + "\n";
  if (!prefix.endsWith("\n\n")) {
    prefix += "\n";
  }
  const block = `
---
## ${time}

`;
  const next = prefix + block;
  const hrLine = prefix.split("\n").length - 1;
  const headingLine = hrLine + 2;
  return { body: next, headingLine };
}

// src/ensure-embed.ts
var PROJECT_EMBED_BLOCK = "```action-log\ntitle: \u8ECC\u8DE1\n```";
function ensureProjectActionLogEmbed(markdown) {
  if (/```action-log\b/.test(markdown)) {
    return { markdown, changed: false };
  }
  const block = `

${PROJECT_EMBED_BLOCK}

`;
  const taskMatch = markdown.search(/^#\s+タスク/m);
  if (taskMatch >= 0) {
    return {
      markdown: markdown.slice(0, taskMatch) + block + markdown.slice(taskMatch),
      changed: true
    };
  }
  return { markdown: markdown.trimEnd() + block, changed: true };
}

// src/extract-entries.ts
var TIME_H2 = /^##\s+(\d{1,2}:\d{2})\s*$/;
var IMAGE_ONLY = /^!\[\[.+\]\]\s*$/;
function isImageOnlyLine(line) {
  return IMAGE_ONLY.test(line.trim());
}
function extractEntriesFromMarkdown(args) {
  const lines = args.markdown.split("\n");
  const entries = [];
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
      headingLine: i
    });
  }
  return entries;
}

// src/filter-entries.ts
function parseYmd(s) {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}
function dateInRange(date, baseDate, days) {
  if (days == null) return true;
  const base = parseYmd(baseDate);
  const cur = parseYmd(date);
  const min = base - (days - 1) * 864e5;
  return cur >= min && cur <= base;
}
function filterAndSortEntries(entries, opts) {
  const filtered = entries.filter((e) => {
    if (opts.project !== "all" && e.subject !== opts.project) return false;
    return dateInRange(e.date, opts.baseDate, opts.days);
  });
  return filtered.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.filePath !== b.filePath) return a.filePath.localeCompare(b.filePath);
    return a.headingLine - b.headingLine;
  });
}

// src/fm-value.ts
var YMD_RE = /^\d{4}-\d{2}-\d{2}$/;
function localYmdFromDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function fromMomentLike(value) {
  const format = value.format;
  if (typeof format !== "function") return null;
  try {
    const formatted = format.call(value, "YYYY-MM-DD");
    return typeof formatted === "string" ? formatted : null;
  } catch {
    return null;
  }
}
function toLogDateString(value) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return YMD_RE.test(trimmed) ? trimmed : null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return localYmdFromDate(value);
  }
  if (value != null && typeof value === "object") {
    const formatted = fromMomentLike(value);
    if (formatted && YMD_RE.test(formatted)) return formatted;
  }
  return null;
}
function toLogSubjectString(value) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return localYmdFromDate(value);
  }
  if (value != null && typeof value === "object") {
    const formatted = fromMomentLike(value);
    if (formatted && formatted.trim().length > 0) return formatted;
  }
  return null;
}

// src/frontmatter.ts
function quoteYamlString(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
function buildLogFrontmatter(subject, date, kind) {
  const lines = [
    "---",
    // Quote dates so Obsidian does not parse bare YYYY-MM-DD as Date/Moment.
    `log-date: ${quoteYamlString(date)}`,
    `log-subject: ${quoteYamlString(subject)}`
  ];
  if (kind === "project") {
    lines.push(`log-project: "[[${subject}]]"`);
  }
  lines.push("---", "");
  return lines.join("\n");
}

// src/sanitize.ts
var ILLEGAL = /[\\/:*?"<>|#^[\]]+/g;
function sanitizeSubject(name) {
  return name.trim().replace(ILLEGAL, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

// src/log-path.ts
var DEFAULT_LOG_FOLDER = "";
function normalizeLogFolder(folder) {
  return folder.trim().replace(/^\/+|\/+$/g, "");
}
function buildLogFileName(subject, date, kind) {
  if (kind === "day") {
    return `LOG-${date}.md`;
  }
  return `LOG-${sanitizeSubject(subject)}-${date}.md`;
}
function buildLogPath(subject, date, kind, folder = DEFAULT_LOG_FOLDER) {
  const root = normalizeLogFolder(folder);
  const name = buildLogFileName(subject, date, kind);
  return root ? `${root}/${name}` : name;
}

// src/local-ymd.ts
function localYmd(d = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// src/resolve-subject.ts
var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function resolveEffectiveProject(config, hostNoteTitle) {
  if (config.project === "all") return "all";
  if (config.project && config.project.length > 0) return config.project;
  return hostNoteTitle;
}
function resolveBaseDate(hostPath, hostTitle, today) {
  const base = hostPath.split("/").pop() ?? "";
  const fromFile = base.replace(/\.md$/i, "");
  if (DATE_RE.test(fromFile)) return fromFile;
  if (DATE_RE.test(hostTitle)) return hostTitle;
  return today;
}
function isDaySubject(subject, date) {
  return subject === date && DATE_RE.test(subject);
}

// src/log-service.ts
function localHm(d = /* @__PURE__ */ new Date()) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}
var LogService = class {
  constructor(app, getLogFolder) {
    this.app = app;
    this.getLogFolder = getLogFolder;
  }
  folder() {
    return normalizeLogFolder(this.getLogFolder());
  }
  async ensureLogFolder() {
    const folder = this.folder();
    const parts = folder.split("/").filter((p) => p.length > 0);
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      const existing = this.app.vault.getAbstractFileByPath(acc);
      if (existing instanceof import_obsidian.TFolder) continue;
      if (existing) {
        throw new Error(`Action Log: "${acc}" exists but is not a folder`);
      }
      await this.app.vault.createFolder(acc);
    }
    return folder;
  }
  async listEntries(config, hostPath, hostTitle) {
    const project = resolveEffectiveProject(config, hostTitle);
    const baseDate = resolveBaseDate(hostPath, hostTitle, localYmd());
    const collected = [];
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
      const kind = isDaySubject(subject, date) ? "day" : "project";
      const markdown = await this.app.vault.read(file);
      collected.push(
        ...extractEntriesFromMarkdown({
          markdown,
          filePath: file.path,
          date,
          subject,
          kind
        })
      );
    }
    return filterAndSortEntries(collected, {
      project,
      baseDate,
      days: config.days
    });
  }
  async record(opts) {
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
    let headingLine;
    if (existing instanceof import_obsidian.TFile) {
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
  listKnownSubjects(hostTitle) {
    const folder = this.folder();
    const subjects = /* @__PURE__ */ new Set();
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
  findNoteByTitle(title, hostFile) {
    if (hostFile && hostFile.basename === title) return hostFile;
    const matches = this.app.vault.getMarkdownFiles().filter((f) => f.basename === title && !f.basename.startsWith("LOG-"));
    return matches[0] ?? null;
  }
  async openAtHeading(filePath, headingLine) {
    const file = this.app.vault.getAbstractFileByPath(filePath);
    if (!(file instanceof import_obsidian.TFile)) return;
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file, { active: true });
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    view?.editor.setCursor({ line: headingLine + 1, ch: 0 });
  }
};

// src/parse-config.ts
function parseActionLogConfig(source) {
  const result = {
    title: "\u30ED\u30B0",
    project: null,
    days: null
  };
  for (const rawLine of source.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === "title" && value) {
      result.title = value;
    } else if (key === "project" && value) {
      result.project = value;
    } else if (key === "days") {
      const n = Number(value);
      result.days = Number.isInteger(n) && n > 0 ? n : null;
    }
  }
  return result;
}

// src/settings.ts
var DEFAULT_SETTINGS = {
  logFolder: ""
};

// ui/render-block.ts
var import_obsidian3 = require("obsidian");

// src/format-subject.ts
var SUBJECT_WIDTH = 12;
function formatSubjectDisplay(subject) {
  if (subject.length > SUBJECT_WIDTH) {
    return subject.slice(0, SUBJECT_WIDTH - 1) + "\u2026";
  }
  return subject.padEnd(SUBJECT_WIDTH, " ");
}

// src/group-entries.ts
function groupEntriesByDate(entries) {
  const groups = [];
  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (last && last.date === entry.date) {
      last.entries.push(entry);
    } else {
      groups.push({ date: entry.date, entries: [entry] });
    }
  }
  return groups;
}

// ui/subject-suggest.ts
var import_obsidian2 = require("obsidian");
var SubjectSuggestModal = class extends import_obsidian2.FuzzySuggestModal {
  constructor(app, subjects, onPick) {
    super(app);
    this.subjects = subjects;
    this.onPick = onPick;
    this.setPlaceholder("\u8A18\u9332\u3059\u308B\u5BFE\u8C61\u3092\u9078\u3076");
  }
  getItems() {
    return this.subjects;
  }
  getItemText(item) {
    return item;
  }
  onChooseItem(item) {
    this.onPick(item);
  }
};

// ui/render-block.ts
async function renderActionLogBlock(args) {
  const { el, config, hostPath, hostTitle, hostFile, today, service, app } = args;
  const listFilter = resolveEffectiveProject(config, hostTitle);
  const baseDate = resolveBaseDate(hostPath, hostTitle, today);
  const block = el.createDiv({ cls: "action-log-block" });
  const header = block.createDiv({ cls: "action-log-header" });
  header.createDiv({ cls: "action-log-title", text: config.title });
  const button = header.createEl("button", {
    cls: "action-log-record",
    attr: { "aria-label": "\u8A18\u9332", title: "\u8A18\u9332" }
  });
  (0, import_obsidian3.setIcon)(button, "play");
  const entries = await service.listEntries(config, hostPath, hostTitle);
  if (entries.length === 0) {
    block.createDiv({
      cls: "action-log-empty",
      text: "\u307E\u3060\u30ED\u30B0\u304C\u3042\u308A\u307E\u305B\u3093"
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
            text: formatSubjectDisplay(entry.subject)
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
      app,
      el,
      args
    });
  });
}
async function onRecordClick(opts) {
  const {
    listFilter,
    hostTitle,
    baseDate,
    hostFile,
    service,
    app,
    el,
    args
  } = opts;
  try {
    if (listFilter !== "all") {
      const subject = listFilter;
      const kind = isDaySubject(subject, baseDate) ? "day" : "project";
      await recordAndRefresh({
        service,
        subject,
        kind,
        baseDate,
        hostFile,
        el,
        args
      });
      return;
    }
    const subjects = service.listKnownSubjects(hostTitle);
    if (subjects.length === 1) {
      const subject = subjects[0];
      const kind = isDaySubject(subject, baseDate) ? "day" : "project";
      await recordAndRefresh({
        service,
        subject,
        kind,
        baseDate,
        hostFile,
        el,
        args
      });
      return;
    }
    new SubjectSuggestModal(app, subjects, (picked) => {
      void (async () => {
        try {
          const kind = isDaySubject(picked, baseDate) ? "day" : "project";
          await recordAndRefresh({
            service,
            subject: picked,
            kind,
            baseDate,
            hostFile,
            el,
            args
          });
        } catch (e) {
          notifyRecordError(e);
        }
      })();
    }).open();
  } catch (e) {
    notifyRecordError(e);
  }
}
async function recordAndRefresh(opts) {
  const { service, subject, kind, baseDate, hostFile, el, args } = opts;
  await service.record({
    subject,
    kind,
    baseDate,
    hostFile: hostFile ?? void 0
  });
  el.empty();
  await renderActionLogBlock(args);
}
function notifyRecordError(e) {
  console.error(e);
  new import_obsidian3.Notice(
    `Action Log: \u8A18\u9332\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF08${e instanceof Error ? e.message : String(e)}\uFF09`
  );
}

// ui/settings-tab.ts
var import_obsidian4 = require("obsidian");
var ActionLogSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Action Log" });
    new import_obsidian4.Setting(containerEl).setName("\u30ED\u30B0\u30D5\u30A9\u30EB\u30C0").setDesc(
      "\u30ED\u30B0\u30CE\u30FC\u30C8\u3092\u7F6E\u304F Vault \u5185\u30D5\u30A9\u30EB\u30C0\uFF08\u76F8\u5BFE\u30D1\u30B9\uFF09\u3002\u7A7A\u306B\u3059\u308B\u3068 Vault \u76F4\u4E0B\u3002"
    ).addText(
      (text) => text.setPlaceholder("\uFF08Vault \u76F4\u4E0B\uFF09").setValue(this.plugin.settings.logFolder).onChange(async (value) => {
        this.plugin.settings.logFolder = value;
        await this.plugin.saveSettings();
      })
    );
  }
};

// main.ts
var ActionLogPlugin = class extends import_obsidian5.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
  }
  async onload() {
    await this.loadSettings();
    this.service = new LogService(this.app, () => this.settings.logFolder);
    this.addSettingTab(new ActionLogSettingTab(this.app, this));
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
        const hostTitle = file instanceof import_obsidian5.TFile ? file.basename : ctx.sourcePath.split("/").pop()?.replace(/\.md$/, "") ?? "";
        await renderActionLogBlock({
          el,
          config,
          hostPath: ctx.sourcePath,
          hostTitle,
          hostFile: file instanceof import_obsidian5.TFile ? file : null,
          today: localYmd(),
          service: this.service,
          app: this.app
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
};
