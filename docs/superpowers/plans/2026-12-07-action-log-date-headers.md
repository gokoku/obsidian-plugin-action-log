# Action Log Date Headers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ログ一覧を日付見出しでグループ表示し、`project: all` 時は subject を12文字固定幅（不足は右空白、超過は先頭11＋`…`）に揃える。

**Architecture:** 純関数で subject 整形と日付グループ化を行い単体テストで固定する。`render-block.ts` はグループを描画するだけにし、保存・抽出ロジックは触らない。見た目の揃えは空白パディング＋ CSS（`white-space: pre` と等幅フォント）で担保する。

**Tech Stack:** TypeScript、Vitest、Obsidian plugin DOM API（`createEl` / `createDiv`）、既存 `styles.css`

## Global Constraints

- ログ Markdown の保存形式・抽出ロジックは変更しない
- 日付ラベルは `YYYY-MM-DD` のみ（「今日」等は出さない）
- subject 幅は定数 12（設定 UI なし）
- 文字数は JS の文字列長（Unicode code unit / UTF-16 ではなく、既存コード同様に通常の `string.length`。日本語1文字＝1）
- 省略記号は `…`（U+2026）1文字
- エントリ入力は既に `filterAndSortEntries` 済み（日付降順）を前提とする
- クリックで `openAtHeading` する行クリック挙動は維持
- 作業ディレクトリは `action-log/`（テスト・ビルドはここから）

## File Structure

| File | Responsibility |
|------|----------------|
| Create: `action-log/src/format-subject.ts` | `SUBJECT_WIDTH` と `formatSubjectDisplay(subject)` |
| Create: `action-log/test/format-subject.test.ts` | 整形の単体テスト |
| Create: `action-log/src/group-entries.ts` | `DateGroup` と `groupEntriesByDate(entries)` |
| Create: `action-log/test/group-entries.test.ts` | グループ化の単体テスト |
| Modify: `action-log/ui/render-block.ts` | グループ描画＋ subject に `formatSubjectDisplay` |
| Modify: `action-log/styles.css` | 日付見出し・subject 固定幅のスタイル |
| Spec (参考・変更不要): `docs/superpowers/specs/2026-12-07-action-log-date-headers-design.md` |

---

### Task 1: `formatSubjectDisplay`

**Files:**
- Create: `action-log/src/format-subject.ts`
- Test: `action-log/test/format-subject.test.ts`

**Interfaces:**
- Consumes: なし
- Produces:
  - `export const SUBJECT_WIDTH = 12`
  - `export function formatSubjectDisplay(subject: string): string`  
    戻り値の `.length` は常に 12。12超 → 先頭11＋`…`。12未満 → `padEnd(12, " ")`。ちょうど12 → そのまま。

- [ ] **Step 1: Write the failing test**

Create `action-log/test/format-subject.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { SUBJECT_WIDTH, formatSubjectDisplay } from "../src/format-subject";

describe("formatSubjectDisplay", () => {
  it("exports width 12", () => {
    expect(SUBJECT_WIDTH).toBe(12);
  });

  it("pads short subject on the right with spaces", () => {
    expect(formatSubjectDisplay("Demo")).toBe("Demo        ");
    expect(formatSubjectDisplay("Demo").length).toBe(12);
  });

  it("leaves exactly 12 characters unchanged", () => {
    const s = "abcdefghijkl";
    expect(s.length).toBe(12);
    expect(formatSubjectDisplay(s)).toBe(s);
  });

  it("truncates longer subject to 11 chars plus ellipsis", () => {
    expect(formatSubjectDisplay("LongerNameHere")).toBe("LongerNameH…");
    expect(formatSubjectDisplay("LongerNameHere").length).toBe(12);
  });

  it("counts Japanese characters as one each", () => {
    expect(formatSubjectDisplay("プロジェクト").length).toBe(12);
    expect(formatSubjectDisplay("あいうえおかきくけこさし")).toBe(
      "あいうえおかきくけこさ…"
    );
    expect(formatSubjectDisplay("あいうえおかきくけこさし").length).toBe(12);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd action-log && npx vitest run test/format-subject.test.ts`

Expected: FAIL（モジュール未作成 / 関数未定義）

- [ ] **Step 3: Write minimal implementation**

Create `action-log/src/format-subject.ts`:

```ts
export const SUBJECT_WIDTH = 12;

/** Display subject as fixed SUBJECT_WIDTH chars (pad right / truncate with …). */
export function formatSubjectDisplay(subject: string): string {
  if (subject.length > SUBJECT_WIDTH) {
    return subject.slice(0, SUBJECT_WIDTH - 1) + "…";
  }
  return subject.padEnd(SUBJECT_WIDTH, " ");
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd action-log && npx vitest run test/format-subject.test.ts`

Expected: PASS（全件）

- [ ] **Step 5: Commit**

```bash
cd /Volumes/SSD-PGC/my_repository/obsidian-plugin-action-log
git add action-log/src/format-subject.ts action-log/test/format-subject.test.ts
git commit -m "$(cat <<'EOF'
feat: subject 表示を12文字固定に整形する

EOF
)"
```

---

### Task 2: `groupEntriesByDate`

**Files:**
- Create: `action-log/src/group-entries.ts`
- Test: `action-log/test/group-entries.test.ts`

**Interfaces:**
- Consumes: `LogEntry` from `action-log/src/types.ts`
- Produces:
  - `export interface DateGroup { date: string; entries: LogEntry[] }`
  - `export function groupEntriesByDate(entries: LogEntry[]): DateGroup[]`  
    前提: `entries` は日付降順でソート済み。同じ `date` が連続する区間を1グループにする。空配列 → `[]`。空グループは作らない。

- [ ] **Step 1: Write the failing test**

Create `action-log/test/group-entries.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { groupEntriesByDate } from "../src/group-entries";
import type { LogEntry } from "../src/types";

function e(
  partial: Pick<LogEntry, "date" | "subject" | "time"> & Partial<LogEntry>
): LogEntry {
  return {
    kind: "project",
    preview: "x",
    filePath: "logs/x.md",
    headingLine: 0,
    ...partial,
  };
}

describe("groupEntriesByDate", () => {
  it("returns empty array for no entries", () => {
    expect(groupEntriesByDate([])).toEqual([]);
  });

  it("groups consecutive same dates preserving order", () => {
    const entries = [
      e({ date: "2026-12-07", subject: "A", time: "10:16", preview: "n" }),
      e({ date: "2026-12-04", subject: "A", time: "12:00", preview: "a2" }),
      e({ date: "2026-12-04", subject: "B", time: "09:00", preview: "b" }),
      e({ date: "2026-12-01", subject: "A", time: "08:00", preview: "old" }),
    ];
    const groups = groupEntriesByDate(entries);
    expect(groups.map((g) => g.date)).toEqual([
      "2026-12-07",
      "2026-12-04",
      "2026-12-01",
    ]);
    expect(groups[1].entries.map((r) => r.preview)).toEqual(["a2", "b"]);
  });

  it("keeps a single-day list as one group", () => {
    const entries = [
      e({ date: "2026-12-04", subject: "A", time: "10:00" }),
      e({ date: "2026-12-04", subject: "A", time: "11:00" }),
    ];
    const groups = groupEntriesByDate(entries);
    expect(groups).toHaveLength(1);
    expect(groups[0].date).toBe("2026-12-04");
    expect(groups[0].entries).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd action-log && npx vitest run test/group-entries.test.ts`

Expected: FAIL（モジュール未作成 / 関数未定義）

- [ ] **Step 3: Write minimal implementation**

Create `action-log/src/group-entries.ts`:

```ts
import type { LogEntry } from "./types";

export interface DateGroup {
  date: string;
  entries: LogEntry[];
}

/** Group already date-sorted entries into consecutive same-date buckets. */
export function groupEntriesByDate(entries: LogEntry[]): DateGroup[] {
  const groups: DateGroup[] = [];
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd action-log && npx vitest run test/group-entries.test.ts`

Expected: PASS（全件）

- [ ] **Step 5: Commit**

```bash
cd /Volumes/SSD-PGC/my_repository/obsidian-plugin-action-log
git add action-log/src/group-entries.ts action-log/test/group-entries.test.ts
git commit -m "$(cat <<'EOF'
feat: ログエントリを日付グループにまとめる

EOF
)"
```

---

### Task 3: 描画とスタイルを接続

**Files:**
- Modify: `action-log/ui/render-block.ts`（`entries.length === 0` 分岐の else ブロック、現状おおよそ 47–59 行付近）
- Modify: `action-log/styles.css`（`.action-log-subject` 周辺と日付見出し用クラス）

**Interfaces:**
- Consumes:
  - `groupEntriesByDate` from `../src/group-entries`
  - `formatSubjectDisplay` from `../src/format-subject`
  - 既存 `listFilter === "all"` で subject 列を出す条件
- Produces: DOM 構造の目安

```html
<div class="action-log-day">
  <div class="action-log-date">2026-12-07</div>
  <ul class="action-log-list">
    <li class="action-log-row">
      <span class="action-log-time">10:16</span>
      <!-- all のときのみ -->
      <span class="action-log-subject">Demo        </span>
      <span class="action-log-preview">...</span>
    </li>
  </ul>
</div>
```

- [ ] **Step 1: Update `render-block.ts` list rendering**

`action-log/ui/render-block.ts` 先頭の import に追加:

```ts
import { formatSubjectDisplay } from "../src/format-subject";
import { groupEntriesByDate } from "../src/group-entries";
```

`entries.length === 0` の else を次で置き換える（空メッセージ分岐と button リスナーは触らない）:

```ts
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
```

- [ ] **Step 2: Update `styles.css`**

`.action-log-list` の直前（または直後）に日付グループ用スタイルを追加し、`.action-log-subject` を固定幅向けに更新する:

```css
.action-log-day + .action-log-day {
  margin-top: 0.6em;
}

.action-log-date {
  font-size: 0.85em;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 0.15em;
}

.action-log-subject {
  flex: 0 0 auto;
  width: 12ch;
  box-sizing: content-box;
  white-space: pre;
  font-family: var(--font-monospace);
  font-variant-numeric: tabular-nums;
  color: rgba(var(--color-orange-rgb), 0.6);
  overflow: hidden;
}
```

既存の `.action-log-subject` ルール（`flex` / `color` のみのブロック）は上記に置き換える。他の既存ルールは維持。

- [ ] **Step 3: Run full unit tests**

Run: `cd action-log && npm test`

Expected: PASS（既存＋ Task 1/2 の新規テスト）

- [ ] **Step 4: Typecheck / build**

Run: `cd action-log && npm run build`

Expected: exit 0（`tsc -noEmit` と esbuild production 成功）

- [ ] **Step 5: Manual check in Obsidian (if vault linked)**

Hot Reload 有効なら `main.js` / `styles.css` 保存後に再読込される。確認観点:

1. 複数日のログがあるノートで、日付見出しの下に時刻行が並ぶ
2. `project: all` で subject 列の幅が揃い、長い名前は `…` で切れる
3. 特定 project のブロックでは subject 列がなく、日付見出しはある
4. 行クリックで従来どおり該当 `## HH:MM` へ飛ぶ

- [ ] **Step 6: Commit**

```bash
cd /Volumes/SSD-PGC/my_repository/obsidian-plugin-action-log
git add action-log/ui/render-block.ts action-log/styles.css action-log/main.js
git commit -m "$(cat <<'EOF'
feat: ログ一覧を日付見出しでグループ表示する

EOF
)"
```

（`main.js` は build 成果物。リポジトリがビルド成果を追跡している場合のみ add する。未追跡なら `git status` で確認してから判断。）

---

## Self-Review

1. **Spec coverage**
   - 日付見出しグループ → Task 2 + Task 3
   - 既存行内容（時刻 / subject / preview）維持 → Task 3
   - subject 12文字・pad / `…` → Task 1
   - `all` 以外は subject 非表示・日付は表示 → Task 3
   - クリック維持 → Task 3
   - 保存形式非変更 → どの Task も `log-service` / extract 非タッチ
2. **Placeholder scan:** なし（コード・コマンド具体）
3. **Type consistency:** `DateGroup` / `groupEntriesByDate` / `formatSubjectDisplay` / `SUBJECT_WIDTH` は Task 間で一致
