import { App, FuzzySuggestModal } from "obsidian";

/** 既存の対象＋今のノート名だけ。特別ラベルは使わない。 */
export class SubjectSuggestModal extends FuzzySuggestModal<string> {
  constructor(
    app: App,
    private subjects: string[],
    private onPick: (value: string) => void
  ) {
    super(app);
    this.setPlaceholder("記録する対象を選ぶ");
  }

  getItems(): string[] {
    return this.subjects;
  }

  getItemText(item: string): string {
    return item;
  }

  onChooseItem(item: string): void {
    this.onPick(item);
  }
}
