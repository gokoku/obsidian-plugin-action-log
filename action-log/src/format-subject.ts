export const SUBJECT_WIDTH = 12;

/** Display subject as fixed SUBJECT_WIDTH chars (pad right / truncate with …). */
export function formatSubjectDisplay(subject: string): string {
  if (subject.length > SUBJECT_WIDTH) {
    return subject.slice(0, SUBJECT_WIDTH - 1) + "…";
  }
  return subject.padEnd(SUBJECT_WIDTH, " ");
}
