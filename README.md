# Action Log の開発用 vault

Obsidian 用個人プラグイン **Action Log** の開発用 Vault です。

## 開発サイクル

1. このフォルダ自体を Obsidian の Vault として開く
2. `Demo.md` で動作を確認する
3. 開発は `action-log/` で行う

`.obsidian/plugins/action-log` は `../../action-log` へのシンボリックリンクです。[Hot Reload](https://github.com/pjeby/hot-reload) を有効にすると、`main.js` / `styles.css` 保存後に自動再読み込みされます。

Calendar プラグインも開発用に入れています。
