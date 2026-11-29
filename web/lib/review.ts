// Shapes of GET /api/tests/{id}/review and helpers for the review queue.

export type Crop = { id: string; box: string };
export type Reading = { box: string; reader: string; result: string | null };
export type Part = { id: string; name: string; points: number };
export type Item = {
  review_item_id: string;
  answer_id: string;
  reason: string;
  latex: string | null;
  error_label: string | null;
  crops: Crop[];
  readings: Reading[];
  proposal: Record<string, number>;
  runs: { run: number; points_by_part: Record<string, number> }[];
  parts: Part[];
};
export type Group = {
  group_id: string | null;
  question_label: string;
  standard_form: string | null;
  is_correct: boolean | null;
  error_label: string | null;
  size: number;
  items: Item[];
};

export const REASONS: { id: string; label: string }[] = [
  { id: "reading_check", label: "Reading check" },
  { id: "mc_conflict", label: "Multiple choice" },
  { id: "run_disagreement", label: "Runs differ" },
  { id: "no_rule", label: "No rule" },
  { id: "review_state", label: "Check the proposal" },
  { id: "spot_check", label: "Spot check" },
];

export const REASON_TEXT: Record<string, string> = Object.fromEntries(REASONS.map((r) => [r.id, r.label]));

export function countByReason(groups: Group[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const g of groups) for (const i of g.items) out[i.reason] = (out[i.reason] ?? 0) + 1;
  return out;
}

/** Keep only the items with this reason. Groups stay largest first. */
export function filterGroups(groups: Group[], reason: string | null): Group[] {
  if (!reason) return groups;
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => i.reason === reason) }))
    .filter((g) => g.items.length > 0)
    .map((g) => ({ ...g, size: g.items.length }))
    .sort((a, b) => b.size - a.size);
}

export const groupKey = (g: Group) => g.group_id ?? g.items[0].answer_id;

export const BOX_TEXT: Record<string, string> = {
  final: "Final answer crop",
  work: "Work crop",
  mc: "Bubbles crop",
};
