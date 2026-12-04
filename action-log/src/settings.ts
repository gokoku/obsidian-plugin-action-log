export interface ActionLogSettings {
  /** ログノートを置く Vault 相対フォルダ。既定は memos */
  logFolder: string;
}

export const DEFAULT_SETTINGS: ActionLogSettings = {
  logFolder: "memos",
};
