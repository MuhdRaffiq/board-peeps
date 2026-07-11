// Fuzzy filename <-> game title matcher used by the seed script's bulk
// image import (see project spec §3). Handles exact normalized matches
// plus common real-world abbreviations (e.g. "hr.webp" -> "HR The Toxic
// Workplace", "villanous.webp" -> "Villainous").

export function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter(Boolean)
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t)); // crude singularize
}

const STOPWORDS = new Set(["the", "a", "an", "of", "to", "for", "with", "and", "2nd", "edition"]);

function meaningfulTokens(input: string): string[] {
  return tokens(input).filter((t) => !STOPWORDS.has(t));
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

/**
 * Returns true if the filename (without extension) plausibly refers to the
 * given game title: exact normalized match, token-subset match (handles
 * abbreviated filenames), or a close edit-distance match (handles typos).
 */
export function isImageMatch(fileBaseName: string, gameTitle: string): boolean {
  const normFile = normalize(fileBaseName);
  const normTitle = normalize(gameTitle);
  if (!normFile || !normTitle) return false;
  if (normFile === normTitle) return true;

  const fileTokens = new Set(meaningfulTokens(fileBaseName));
  const titleTokens = new Set(meaningfulTokens(gameTitle));
  if (fileTokens.size === 0 || titleTokens.size === 0) return false;

  const isSubset = (small: Set<string>, big: Set<string>) =>
    [...small].every((t) => big.has(t));

  if (fileTokens.size <= titleTokens.size && isSubset(fileTokens, titleTokens)) return true;
  if (titleTokens.size <= fileTokens.size && isSubset(titleTokens, fileTokens)) return true;

  // Close typo on short single/double-word names (e.g. "villanous" vs "villainous")
  if (fileTokens.size <= 2 && titleTokens.size <= 2) {
    const dist = levenshtein(normFile, normTitle);
    if (dist <= 2 && Math.min(normFile.length, normTitle.length) >= 4) return true;
  }

  return false;
}
