export function appendActionHeading(
  body: string,
  time: string
): { body: string; headingLine: number } {
  const normalized = body.endsWith("\n") ? body : body + "\n";
  const prefix = normalized.endsWith("\n\n") ? normalized : normalized + "\n";
  const heading = `## ${time}\n\n`;
  const next = prefix + heading;
  const headingLine = next.split("\n").length - 3;
  return { body: next, headingLine };
}
