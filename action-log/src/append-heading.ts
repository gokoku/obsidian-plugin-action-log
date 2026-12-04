/**
 * 末尾に区切り線と ## HH:mm を足す。
 * --- の直前に本文が続くと setext 見出しになるので、必ず空行を挟む。
 */
export function appendActionHeading(
  body: string,
  time: string
): { body: string; headingLine: number } {
  let prefix = body.endsWith("\n") ? body : body + "\n";
  if (!prefix.endsWith("\n\n")) {
    prefix += "\n";
  }
  const block = `\n---\n## ${time}\n\n`;
  const next = prefix + block;
  // prefix は \n 終わり → split 末尾は ""。その位置が次行（---）の index
  const hrLine = prefix.split("\n").length - 1;
  const headingLine = hrLine + 2;
  return { body: next, headingLine };
}
