# Action Log の開発用 vault

Obsidian 用の個人プラグイン **Action Log** の開発用 Vault です。

日記は気持ちを書く白紙のままにし、アクションの実況は `logs/` のログノートに残します。ノート内の `action-log` コードブロックが一覧（時刻＋直下1行）と「記録」ボタンを出します。

## 使い方

ノートに `action-log` コードブロックを置きます。

プロジェクトノート（`project` 省略でノートタイトル）:

````markdown
```action-log
title: 軌跡
```
````

日記:

````markdown
```action-log
title: 今日のログ
project: all
days: 1
```
````

- `title` — 描画の見出し
- `project` — 省略時はこのノートのログを表示・記録。`all` なら一覧は全部、記録時は既存の対象名と今のノート名から選ぶ。一覧に無い名前の新規作成はしない
- `days` — 直近 N 日。省略時は制限なし

ログノート:

- 置き場: 設定の「ログフォルダ」。本番 Vault では `logs` を推奨（指定フォルダが無ければ作成する。空欄＝Vault 直下）
- プロジェクト: `LOG-{名前}-{日付}.md`
- その日の行動: `LOG-{日付}.md`

## Obsidian で使う（本番 Vault への設置）

このリポジトリの `action-log/` から次の3ファイルを、Vault の次のフォルダへコピーします。

```text
<Vault>/.obsidian/plugins/action-log/
  main.js
  manifest.json
  styles.css
```

Obsidian の **設定 → コミュニティプラグイン** で **Action Log** を有効にし、コードを更新した後はプラグインを再読み込みします。

## 開発サイクル

1. このフォルダ自体を Obsidian の Vault として開く
2. `Demo.md` で動作を確認する
3. 開発は `action-log/` で行う（TypeScript + esbuild + Vitest）

```bash
cd action-log
npm install
npm test
npm run build    # main.js を更新
npm run dev      # watch ビルド
```

`.obsidian/plugins/action-log` は `../../action-log` へのシンボリックリンクが無かったら作ります。

```
cd .obsidian/plugin
ln -s ../../action-log action-log
```



[Hot Reload](https://github.com/pjeby/hot-reload) を有効にすると、`main.js` / `styles.css` 保存後に自動再読み込みされます。

問題なければ変更をコミットします。本番 Vault へはビルド後の3ファイルをコピーします。

## 設計

本番 Vault（obsidian_workspace）側の設計メモ:

- `docs/superpowers/specs/2026-12-04-action-log-design.md`
- `docs/superpowers/plans/2026-12-04-action-log.md`
