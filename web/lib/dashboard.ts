// Shapes of the dashboard API (worker/gradeapp/api/routes_dashboard.py) and the words shown for them.

export type Status = "met" | "developing" | "review";
export type Evidence = "sufficient" | "limited" | "none";

export type Cell = {
  earned: number | null;
  possible: number | null;
  score_pct: number | null;
  items: number;
  assessments: number;
  latest_date: string | null;
  evidence: Evidence;
  status: Status | null;
  meets: boolean | null;
  absent?: boolean;
};

export type SkillSummary = {
  skill_id: string;
  name: string;
  roster: number;
  met: number;
  developing: number;
  review: number;
  limited: number;
  none: number;
  absent: number;
  unrated: number;
  sufficient: number;
  pct_meeting: number | null;
  sentence: string;
};
export type Overview = { target_set: boolean; meets_target_pct: number | null; roster: number; skills: SkillSummary[] };

export type Matrix = {
  target_set: boolean;
  students: { student_code: string; name: string }[];
  skills: { skill_id: string; name: string }[];
  cells: Record<string, Record<string, Cell>>;
};

export type ErrorPattern = {
  label: string;
  question_label: string;
  test_id: string;
  question_id: string;
  count: number;
  example_crop_ids: string[];
};

export type ProgressPoint = { test_id: string; date: string; mean_pct: number | null; n: number; items: number };
export type Progress = {
  skills: { skill_id: string; name: string; series: { group_key: string; group_label: string; points: ProgressPoint[] }[] }[];
};

export type NeedsReview = {
  student_code: string;
  name: string;
  cell: Cell;
  answers: { question_id: string; test_id: string; question_label: string; crop_ids: string[]; points: number; possible: number }[];
};
export type Drilldown = {
  skill_id: string;
  name: string | null;
  target_set: boolean;
  needs_review: NeedsReview[];
  questions: { question_id: string; test_id: string; question_label: string; earned: number; possible: number; mean_pct: number | null }[];
  evidence_counts: { sufficient: number; limited: number; none: number; absent: number };
};

export type Side = { test_id: string; date: string | null; earned: number; possible: number; score_pct: number | null; items: number };
export type StudentProfile = {
  student_code: string;
  name: string;
  target_set: boolean;
  skills: { skill_id: string; name: string; latest: Cell; history: { test_id: string; date: string | null; cell: Cell }[] }[];
  growth_available: boolean;
  strengths: { skill_id: string; name: string }[];
  next_target: { skill_id: string; name: string; score_pct: number | null; questions: Record<string, unknown>[] } | null;
  recurring_errors: { label: string; observations: number; assessments: number; recurring: boolean; crop_ids: string[] }[];
  earlier_vs_latest: { skill_id: string; name: string; earlier: Side; latest: Side; growth: number | null; limited: boolean }[];
  assessment_history: { skill_id: string; name: string }[];
  reasoning_vs_execution: Record<string, { earned: number; possible: number }> | null;
  evidence: { items: number; assessments: number; latest_date?: string | null; [k: string]: unknown };
  overall: { earned: number; possible: number };
};

export type QuestionStat = {
  question_id: string;
  label: string;
  type: string;
  mean_points: number | null;
  possible: number | null;
  mean_pct: number | null;
  responses: number;
  scored: number;
  omissions: number;
  missing: number;
  choice_counts: Record<string, number> | null;
  deductions_by_part: { part_id: string; name: string; points_lost: number | null }[];
  flagged: boolean;
};

export type Distribution = {
  n: number;
  students_with_missing: number;
  bins: { from: number; to: number; count: number }[];
  median: number | null;
  q1: number | null;
  q3: number | null;
};

export type TestRow = { id: string; title: string; status: string; given_on: string | null };

/** What a matrix cell or a student sees. Absent is its own state, never "wrong". */
export type Shown = "met" | "developing" | "review" | "limited" | "none" | "absent" | "unrated";

export function shownOf(c: Cell): Shown {
  if (c.evidence === "none") return c.absent ? "absent" : "none";
  if (c.evidence === "limited") return "limited";
  return c.status ?? "unrated";
}

export const STATUS_WORD: Record<Shown, string> = {
  met: "Met",
  developing: "Developing",
  review: "Review",
  limited: "Limited evidence",
  none: "No evidence",
  absent: "Absent",
  unrated: "Target not set",
};

/** Tailwind classes of the swatch. Gray tokens for limited, none and absent. */
export const SWATCH: Record<Shown, string> = {
  met: "bg-status-met",
  developing: "bg-status-developing",
  review: "bg-status-review",
  limited: "bg-status-limited",
  none: "bg-status-none",
  absent: "bg-status-none",
  unrated: "bg-status-none",
};

export const pct = (x: number | null) => (x === null ? "" : `${x}%`);

export type FilterState = { testIds: string; skillId: string; from: string; to: string };
export const NO_FILTER: FilterState = { testIds: "", skillId: "", from: "", to: "" };

/** Query string for the filters the API takes. skill is left out where the skill is in the path. */
export function filterQuery(f: FilterState, withSkill = true): string {
  const q = new URLSearchParams();
  if (f.testIds) q.set("test_ids", f.testIds);
  if (withSkill && f.skillId) q.set("skill_id", f.skillId);
  if (f.from) q.set("date_from", f.from);
  if (f.to) q.set("date_to", f.to);
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function filterFromParams(p: URLSearchParams): FilterState {
  return { testIds: p.get("test_ids") ?? "", skillId: p.get("skill_id") ?? "", from: p.get("date_from") ?? "", to: p.get("date_to") ?? "" };
}
