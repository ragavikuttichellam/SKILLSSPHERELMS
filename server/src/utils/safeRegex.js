/**
 * Escape a user-supplied string so it can be used safely inside a MongoDB $regex.
 * Without escaping, inputs like "a+++++" cause catastrophic backtracking (ReDoS).
 */
export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Build a case-insensitive MongoDB regex filter from a user search string.
 * Returns undefined if the input is empty so callers can skip the filter entirely.
 */
export function buildSearchRegex(raw) {
  if (!raw || typeof raw !== 'string') return undefined;
  const escaped = escapeRegex(raw.trim().slice(0, 200)); // also cap length
  if (!escaped) return undefined;
  return { $regex: escaped, $options: 'i' };
}