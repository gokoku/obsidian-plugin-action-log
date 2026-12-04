export const PROJECT_EMBED_BLOCK = "```action-log\ntitle: 軌跡\n```";
export const JOURNAL_EMBED_BLOCK =
  "```action-log\ntitle: 今日のログ\nproject: all\ndays: 1\n```";

export function ensureProjectActionLogEmbed(markdown: string): {
  markdown: string;
  changed: boolean;
} {
  if (/```action-log\b/.test(markdown)) {
    return { markdown, changed: false };
  }

  const block = `\n\n${PROJECT_EMBED_BLOCK}\n\n`;
  const taskMatch = markdown.search(/^#\s+タスク/m);
  if (taskMatch >= 0) {
    return {
      markdown: markdown.slice(0, taskMatch) + block + markdown.slice(taskMatch),
      changed: true,
    };
  }

  return { markdown: markdown.trimEnd() + block, changed: true };
}
