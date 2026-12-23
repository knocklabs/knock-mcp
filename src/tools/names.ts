/**
 * Matching for names a model types: tool names, learn topics and files.
 * Models mix hyphens and underscores, so both count as the same name, and a
 * near miss gets suggestions instead of a bare "not found".
 */

/** Lowercase with `_` for every `-`: `List-Workflows` and `list_workflows` match. */
export function normalizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[-_\s]+/g, "_");
}

/** The candidate `name` refers to, ignoring case and hyphen/underscore differences. */
export function resolveName(name: string, candidates: Iterable<string>): string | undefined {
  const wanted = normalizeName(name);
  for (const candidate of candidates) if (normalizeName(candidate) === wanted) return candidate;
  return undefined;
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** Words of a name with a trailing plural `s` dropped, so `workflow` matches `workflows`. */
function words(name: string): string[] {
  return normalizeName(name)
    .split("_")
    .filter(Boolean)
    .map((word) => word.replace(/s$/, ""));
}

/**
 * Up to `limit` candidates close to `name`: a few typos away, or sharing most
 * of its words in any order (`workflow_list` → `list_workflows`). Closest first.
 */
export function similarNames(name: string, candidates: Iterable<string>, limit = 3): string[] {
  const wanted = normalizeName(name);
  const wantedWords = new Set(words(name));
  if (!wanted) return [];
  const scored: { candidate: string; score: number }[] = [];
  for (const candidate of new Set(candidates)) {
    const normalized = normalizeName(candidate);
    if (normalized === wanted) continue;
    const distance = editDistance(wanted, normalized);
    const candidateWords = new Set(words(candidate));
    const shared = [...wantedWords].filter((word) => candidateWords.has(word)).length;
    const overlap = shared / Math.max(wantedWords.size, candidateWords.size);
    const close = distance <= Math.max(2, Math.floor(wanted.length / 4));
    if (!close && overlap < 0.6) continue;
    // Typo distance ranks first; word overlap breaks ties and rescues reordered names.
    scored.push({ candidate, score: (close ? distance : 100) - overlap * 10 });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.candidate.localeCompare(b.candidate))
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/** The words of a search query: lowercase letters and digits, two characters or more. */
export function queryWords(query: string): string[] {
  return [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 1),
    ),
  ];
}
