import { App, FuzzySuggestModal } from "obsidian";

export const DAY_ACTION_LABEL = "その日の行動";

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
    return [...this.subjects, DAY_ACTION_LABEL];
  }

  getItemText(item: string): string {
    return item;
  }

  onChooseItem(item: string): void {
    this.onPick(item);
  }
}
