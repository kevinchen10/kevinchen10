import type { Schemas } from "./api";

export type KeyRow = {
  question_id: string;
  label: string;
  type: "mc" | "computational";
  points: number;
  correct_answer: string | null;
  correct_unit: string | null;
  expected_steps: string[] | null;
  notes: string | null;
  final_crop_id: string | null;
  work_crop_id: string | null;
  mc_crop_id: string | null;
  teacher_edited: boolean;
};

export type Clarification = {
  id: string;
  topic: string;
  question_id: string | null;
  label: string | null;
  scope: "question" | "test" | "subject" | "teacher";
  prompt: string;
  part_id: string | null;
  part_name: string | null;
  status: "open" | "answered" | "resolved";
  rule_id: string | null;
};

export type PartRow = { id?: string; name: string; points: number; skill_id: string | null; kind: "reasoning" | "execution" | null };

export type Skill = Schemas["SkillOut"];

export const SCOPE_LABEL = {
  question: "This question only",
  test: "This test",
  subject: "This subject",
  teacher: "All my tests",
} as const;

export const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

// Add up points the way a person would read them: 0.1 + 0.2 shows as 0.3.
export const total = (points: number[]) => Math.round(points.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0) * 1000) / 1000;
