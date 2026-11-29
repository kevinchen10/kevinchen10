"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { QuestionStat } from "@/lib/dashboard";

const n1 = (x: number | null) => (x === null ? "" : String(Math.round(x * 10) / 10));

function Choices({ counts, total }: { counts: Record<string, number>; total: number }) {
  return (
    <ul className="flex flex-col gap-1" aria-label="Answer choices">
      {Object.entries(counts).map(([k, v]) => (
        <li key={k} data-testid="choice-bar" className="flex items-center gap-2">
          <span className="w-16 shrink-0">{k === "blank" ? "No answer" : k}</span>
          <span className="h-3 flex-1 rounded-sm bg-muted">
            <span className="block h-3 rounded-sm bg-accent" style={{ width: `${total ? (100 * v) / total : 0}%` }} />
          </span>
          <span className="w-24 shrink-0">{`${v} ${v === 1 ? "student" : "students"}`}</span>
        </li>
      ))}
    </ul>
  );
}

function Card({ q: first }: { q: QuestionStat }) {
  const [q, setQ] = useState(first);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function flag(flagged: boolean) {
    setBusy(true);
    setError("");
    try {
      await api.post(`/api/questions/${q.question_id}/flag`, { flagged });
      setQ({ ...q, flagged });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save the flag");
    } finally {
      setBusy(false);
    }
  }
  const total = q.choice_counts ? Object.values(q.choice_counts).reduce((a, b) => a + b, 0) : 0;
  return (
    <li data-testid="question-card" className="card flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{`Question ${q.label}`}</h2>
        <span data-testid="flag-state" className="font-medium">{q.flagged ? "Flagged for review" : "Not flagged"}</span>
      </div>
      <p>
        {q.mean_points === null ? "No scores yet. " : `Average ${n1(q.mean_points)} of ${n1(q.possible)} points. `}
        {`${q.responses} ${q.responses === 1 ? "response" : "responses"}`}
        {q.omissions > 0 ? `, ${q.omissions} left blank` : ""}
        {q.missing > 0 ? `, ${q.missing} not scored yet (not counted as zero)` : ""}.
      </p>
      {q.choice_counts && <Choices counts={q.choice_counts} total={total} />}
      {!q.choice_counts && q.deductions_by_part.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="font-medium">Points lost, by rubric part</p>
          <ul className="flex flex-col gap-1">
            {q.deductions_by_part.map((d) => (
              <li key={d.part_id} className="flex justify-between gap-3">
                <span>{d.name}</span>
                <span>{`${n1(d.points_lost)} points lost`}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" className="btn-quiet w-fit" disabled={busy} onClick={() => flag(!q.flagged)}>
        {q.flagged ? "Remove flag" : "Flag for review"}
      </button>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </li>
  );
}

export default function QuestionAnalysis({ questions }: { questions: QuestionStat[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((q) => (
        <Card key={q.question_id} q={q} />
      ))}
    </ul>
  );
}
