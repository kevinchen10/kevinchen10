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

/** "▲ 16 pts since Unit 3" only where the API sent growth (the questions are comparable).
 * The arrow is the only colored part. The words stay in the text color. */
export function comparison(note: SkillNote | undefined): { arrow: string; words: string; up: boolean; history: string } | { arrow: null; words: null; up: false; history: string } {
  const tests = note?.tests ?? 0;
  const history = `History · ${tests} ${tests === 1 ? "test" : "tests"}`;
  const g = note?.growth;
  if (!g) return { arrow: null, words: null, up: false, history };
  const diff = Math.round(g.to_pct - g.from_pct);
  const since = g.since_title ? ` since ${g.since_title}` : "";
  if (diff === 0) return { arrow: "", words: `No change${since}`, up: false, history };
  return { arrow: diff > 0 ? "▲" : "▼", words: `${Math.abs(diff)} pts${since}`, up: diff > 0, history };
}
