"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { KeyRow, Skill } from "@/lib/key";
import MathText from "./MathText";
import RubricEditor from "./RubricEditor";

/** One question of the key: crops next to the reading, edit fields, rubric parts. */
export default function KeyQuestion({
  row,
  skills,
  version,
  onSkillAdded,
  onChanged,
}: {
  row: KeyRow;
  skills: Skill[];
  version: number;
  onSkillAdded: (s: Skill) => void;
  onChanged: () => void;
}) {
  const [answer, setAnswer] = useState(row.correct_answer ?? "");
  const [unit, setUnit] = useState(row.correct_unit ?? "");
  const [steps, setSteps] = useState((row.expected_steps ?? []).join("\n"));
  const [notes, setNotes] = useState(row.notes ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mc = row.type === "mc";

  const touch = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSaved(false);
    set(e.target.value);
  };

  async function save() {
    setError("");
    setBusy(true);
    try {
      await api.patch(`/api/questions/${row.question_id}`, {
        correct_answer: answer,
        correct_unit: unit.trim() || null,
        expected_steps: steps.split("\n").map((s) => s.trim()).filter(Boolean),
        teacher_notes: notes.trim() || null,
      });
      setSaved(true);
      onChanged();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article data-testid={`key-q-${row.label}`} className="card flex flex-col gap-4">
      <h3 className="text-lg font-semibold">
        Question {row.label} <span className="font-normal text-ink-muted">({mc ? "multiple choice" : "computational"})</span>
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          {row.mc_crop_id && (
            <figure className="flex flex-col gap-1">
              <figcaption className="text-sm text-ink-muted">Answer bubbles</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/crops/${row.mc_crop_id}.png`} alt="Bubbles crop" className="max-w-full rounded-sm border border-line" />
            </figure>
          )}
          {row.final_crop_id && (
            <figure className="flex flex-col gap-1">
              <figcaption className="text-sm text-ink-muted">Final answer box</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/crops/${row.final_crop_id}.png`} alt="Final answer crop" className="max-w-full rounded-sm border border-line" />
            </figure>
          )}
          {row.work_crop_id && (
            <figure className="flex flex-col gap-1">
              <figcaption className="text-sm text-ink-muted">Work box</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/crops/${row.work_crop_id}.png`} alt="Work crop" className="max-w-full rounded-sm border border-line" />
            </figure>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            Correct answer
            <input className="field" value={answer} onChange={touch(setAnswer)} />
          </label>
          {!mc && answer.trim() && (
            <p className="text-ink-muted">
              Reads as: <MathText latex={answer} />
            </p>
          )}
          {!mc && (
            <label className="flex flex-col gap-1">
              Unit
              <input className="field" value={unit} onChange={touch(setUnit)} />
            </label>
          )}
          {!mc && (
            <label className="flex flex-col gap-1">
              Work steps (one for each line)
              <textarea className="field py-2 font-mono" rows={3} value={steps} onChange={touch(setSteps)} />
            </label>
          )}
          <label className="flex flex-col gap-1">
            Notes
            <textarea className="field py-2" rows={2} value={notes} onChange={touch(setNotes)} />
          </label>
          <button type="button" className="btn self-start" disabled={busy || !answer.trim()} onClick={save}>
            Save key changes
          </button>
          {saved && <p role="status">Saved</p>}
          {error && <p role="alert" className="text-danger">{error}</p>}
        </div>
      </div>
      <RubricEditor
        questionId={row.question_id}
        label={row.label}
        questionPoints={row.points}
        skills={skills}
        version={version}
        onSkillAdded={onSkillAdded}
        onSaved={onChanged}
      />
    </article>
  );
}
