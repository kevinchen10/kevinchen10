import type { Schemas } from "./api";

export type Today = Schemas["TodayOut"];
export type Need = Schemas["NeedOut"];
export type SkillNote = Schemas["SkillNote"];

/** Most rows on the first screen. */
export const MAX_NEEDS = 4;
/** Most skills on the first screen. */
export const MAX_SKILLS = 6;

const WORDS = ["Nothing", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Two things need you." / "Nothing needs you today." */
export function todayLine(n: number): string {
  if (n === 0) return "Nothing needs you today.";
  const word = WORDS[n] ?? String(n);
  return n === 1 ? `${word} thing needs you.` : `${word} things need you.`;
}

// An approved test is "exported" for the rest of this browser session once its CSV was opened here.
const KEY = "exported-tests";

export function exportedTests(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function markExported(testId: string): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...new Set([...exportedTests(), testId])]));
  } catch {
    // Without storage the row stays. That is harmless.
  }
}

/** "▲ 16 pts since Unit 3" only where the API sent growth (the questions are comparable). */
export function comparison(note: SkillNote | undefined): { growth: string | null; up: boolean; history: string } {
  const tests = note?.tests ?? 0;
  const history = `History · ${tests} ${tests === 1 ? "test" : "tests"}`;
  const g = note?.growth;
  if (!g) return { growth: null, up: false, history };
  const diff = Math.round(g.to_pct - g.from_pct);
  const since = g.since_title ? ` since ${g.since_title}` : "";
  if (diff === 0) return { growth: `No change${since}`, up: false, history };
  return { growth: `${diff > 0 ? "▲" : "▼"} ${Math.abs(diff)} pts${since}`, up: diff > 0, history };
}
