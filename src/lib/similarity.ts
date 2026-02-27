/**
 * Normalized token-overlap similarity between two strings.
 * Fast enough to run on every keystroke.
 */
export function tokenSimilarity(typed: string, reference: string): number {
  if (!typed.trim() || !reference.trim()) return 0;

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(Boolean);

  const typedTokens = normalize(typed);
  const refTokens = normalize(reference);

  if (refTokens.length === 0) return 0;
  if (typedTokens.length === 0) return 0;

  // Count how many reference tokens appear in the typed text
  const refSet = new Set(refTokens);
  let matches = 0;
  const seen = new Set<string>();

  for (const token of typedTokens) {
    // Exact match
    if (refSet.has(token) && !seen.has(token)) {
      matches++;
      seen.add(token);
      continue;
    }
    // Fuzzy match: check if any ref token starts with or contains the typed token (partial typing)
    for (const ref of refTokens) {
      if (!seen.has(ref) && ref.startsWith(token) && token.length >= 3) {
        matches += 0.5;
        seen.add(ref);
        break;
      }
    }
  }

  return Math.min(1, matches / refTokens.length);
}

/**
 * Clamp a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
