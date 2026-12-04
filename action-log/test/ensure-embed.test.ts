import { describe, expect, it } from "vitest";
import {
  JOURNAL_EMBED_BLOCK,
  PROJECT_EMBED_BLOCK,
  ensureProjectActionLogEmbed,
} from "../src/ensure-embed";

describe("ensureProjectActionLogEmbed", () => {
  it("inserts before 次の一手 section", () => {
    const input = `---
tags:
  - project
---
---
# 始まりと終わり

始まり
- x

# タスク(次の一手)
- [ ] y
`;
    const { markdown, changed } = ensureProjectActionLogEmbed(input);
    expect(changed).toBe(true);
    expect(markdown).toContain(PROJECT_EMBED_BLOCK);
    const start = markdown.indexOf("# 始まりと終わり");
    const embed = markdown.indexOf("```action-log");
    const tasks = markdown.indexOf("# タスク");
    expect(start).toBeGreaterThanOrEqual(0);
    expect(embed).toBeGreaterThan(start);
    expect(tasks).toBeGreaterThan(embed);
  });

  it("is idempotent when embed already exists", () => {
    const input = `# 始まりと終わり\n\n${PROJECT_EMBED_BLOCK}\n\n# タスク(次の一手)\n`;
    const once = ensureProjectActionLogEmbed(input);
    expect(once.changed).toBe(false);
    expect(once.markdown).toBe(input);
  });
});

describe("embed constants", () => {
  it("match the design", () => {
    expect(PROJECT_EMBED_BLOCK).toBe(
      "```action-log\ntitle: 軌跡\n```"
    );
    expect(JOURNAL_EMBED_BLOCK).toBe(
      "```action-log\ntitle: 今日のログ\nproject: all\ndays: 1\n```"
    );
  });
});
