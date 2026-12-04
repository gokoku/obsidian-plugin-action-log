const ILLEGAL = /[\\/:*?"<>|#^[\]]+/g;

export function sanitizeSubject(name: string): string {
  return name
    .trim()
    .replace(ILLEGAL, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
