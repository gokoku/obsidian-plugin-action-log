# Action Log

Obsidian 個人用プラグイン。`action-log` コードブロックでログ一覧と「記録」ボタンを出します。

## 開発

```bash
npm install
npm test
npm run build
npm run dev
```

成果物は `main.js` / `manifest.json` / `styles.css`。本番 Vault へはこの3つだけをコピーします。親ディレクトリの README を見てください。

## 設定

Obsidian の **設定 → Action Log → ログフォルダ** で置き場を変えられます（既定は Vault 直下＝空欄）。本番 Vault では `logs` を推奨します。

## 構成

- `main.ts` — プラグイン入口・設定の読み書き
- `src/` — 純ロジック（パース・抽出・パス・Vault サービス）
- `ui/` — ブロック描画・対象選択・設定タブ
- `test/` — Vitest
