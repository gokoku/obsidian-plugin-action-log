export interface ActionLogSettings {
  /** ログノートを置く Vault 相対フォルダ。空文字 = Vault 直下 */
  logFolder: string;
}

export const DEFAULT_SETTINGS: ActionLogSettings = {
  logFolder: "",
};
