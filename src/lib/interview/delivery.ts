const FILLERS = [
  "um",
  "uh",
  "like",
  "you know",
  "basically",
  "literally",
  "sort of",
  "kind of",
  "i mean",
  "right",
  "so",
  "well",
  "actually",
  "honestly",
  "obviously",
  "clearly",
];

export interface FillerResult {
  word: string;
  count: number;
  indices: number[];
}

/**
 * Detect observable filler words in a transcript.
 */
export function detectFillers(text: string): FillerResult[] {
  const lower = text.toLowerCase();
  const results: FillerResult[] = [];

  for (const filler of FILLERS) {
    const regex = new RegExp(`\\b${filler}\\b`, "gi");
    const matches = Array.from(lower.matchAll(regex));
    if (matches.length > 0) {
      results.push({
        word: filler,
        count: matches.length,
        indices: matches.map((m) => m.index ?? 0),
      });
    }
  }

  return results.sort((a, b) => b.count - a.count);
}

/**
 * Calculate observable speaking rate in words per minute.
 */
export function calcWPM(text: string, durationSeconds: number): number {
  if (!durationSeconds || durationSeconds <= 0) return 0;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.round((wordCount / durationSeconds) * 60);
}

export function rateWPM(wpm: number): {
  label: string;
  status: "slow" | "good" | "fast";
} {
  if (wpm < 100) return { label: "Too slow", status: "slow" };
  if (wpm <= 160) return { label: "Good pace", status: "good" };
  return { label: "Too fast", status: "fast" };
}

/**
 * Observable delivery score (0-100) derived solely from filler ratio and speaking rate.
 */
export function deliveryScore(text: string, durationSeconds: number): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const totalWords = words.length || 1;
  const fillers = detectFillers(text);
  const fillerCount = fillers.reduce((sum, f) => sum + f.count, 0);
  const fillerRatio = fillerCount / totalWords;

  const wpm = calcWPM(text, durationSeconds);
  const wpmScore =
    wpm >= 100 && wpm <= 160
      ? 100
      : wpm < 100
      ? (wpm / 100) * 100
      : Math.max(0, 100 - (wpm - 160));

  const fillerScore = Math.max(0, 100 - fillerRatio * 300);
  return Math.round(wpmScore * 0.5 + fillerScore * 0.5);
}
