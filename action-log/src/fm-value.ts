const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

function localYmdFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromMomentLike(value: object): string | null {
  const format = (value as { format?: unknown }).format;
  if (typeof format !== "function") return null;
  try {
    const formatted = format.call(value, "YYYY-MM-DD");
    return typeof formatted === "string" ? formatted : null;
  } catch {
    return null;
  }
}

/** Normalize frontmatter log-date to YYYY-MM-DD, or null if unusable. */
export function toLogDateString(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return YMD_RE.test(trimmed) ? trimmed : null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return localYmdFromDate(value);
  }
  if (value != null && typeof value === "object") {
    const formatted = fromMomentLike(value);
    if (formatted && YMD_RE.test(formatted)) return formatted;
  }
  return null;
}

/** Normalize frontmatter log-subject to a usable string, or null if unusable. */
export function toLogSubjectString(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return localYmdFromDate(value);
  }
  if (value != null && typeof value === "object") {
    const formatted = fromMomentLike(value);
    if (formatted && formatted.trim().length > 0) return formatted;
  }
  return null;
}
