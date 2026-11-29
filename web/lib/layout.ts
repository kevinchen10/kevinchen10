import type { Schemas } from "./api";

// GET /api/tests/{id}/layout has no response model in the OpenAPI file, so its shape is written here.
export type BoxKind = "mc" | "final" | "work";
export type QType = "mc" | "computational";
export type Rect = [number, number, number, number];

export type PageInfo = { page: number; width: number; height: number; safe_area: Rect };
export type BoxData = { page: number; kind: BoxKind; rect: Rect; choices: number };
export type LayoutQuestion = {
  id: string;
  label: string;
  group_label: string | null;
  type: QType;
  points: number;
  boxes: BoxData[];
  comparable_question_id: string | null;
};
export type Layout = { status: string; pages: PageInfo[]; questions: LayoutQuestion[] };

export type Draft = {
  key: string;
  id?: string;
  label: string;
  group: string;
  type: QType;
  points: string;
  choices: number;
  boxes: BoxData[];
  next: "final" | "work";
  comparable: string | null;
};

export const PRINTED_MSG = "Test is printed. Make a new version to change it.";

let counter = 0;
export const newKey = () => `q${Date.now()}-${counter++}`;

export function toDraft(q: LayoutQuestion): Draft {
  return {
    key: q.id,
    id: q.id,
    label: q.label,
    group: q.group_label ?? "",
    type: q.type,
    points: String(q.points),
    choices: q.boxes.find((b) => b.kind === "mc")?.choices ?? 5,
    boxes: q.boxes,
    next: "final",
    comparable: q.comparable_question_id,
  };
}

export function blankDraft(label: string): Draft {
  return { key: newKey(), label, group: "", type: "mc", points: "1", choices: 5, boxes: [], next: "final", comparable: null };
}

export function toPayload(drafts: Draft[]): Schemas["LayoutIn"] {
  return {
    questions: drafts.map((d) => ({
      id: d.id,
      label: d.label,
      group_label: d.group.trim() === "" ? null : d.group.trim(),
      type: d.type,
      points: Number(d.points),
      boxes: d.boxes.map((b) => ({ page: b.page, kind: b.kind, rect: b.rect, choices: b.kind === "mc" ? d.choices : b.choices })),
    })),
  };
}

/** Kinds a question of this type may have. */
export const kindsFor = (t: QType): BoxKind[] => (t === "mc" ? ["mc"] : ["final", "work"]);
