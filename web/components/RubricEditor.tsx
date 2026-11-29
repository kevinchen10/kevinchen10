"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { num, total, type PartRow, type Skill } from "@/lib/key";
import SkillPicker from "./SkillPicker";

type Row = { id?: string; name: string; points: string; skill_id: string | null; kind: string };

const toRow = (p: PartRow): Row => ({ id: p.id, name: p.name, points: String(p.points), skill_id: p.skill_id, kind: p.kind ?? "" });

/** Rubric parts of one question: name, points, skill and kind (reasoning or execution). */
export default function RubricEditor({
  questionId,
  label,
  questionPoints,
  skills,
  version,
  onSkillAdded,
  onSaved,
}: {
  questionId: string;
  label: string;
  questionPoints: number;
  skills: Skill[];
  version: number;
  onSkillAdded: (s: Skill) => void;
  onSaved: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [points, setPoints] = useState(String(questionPoints));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [stale, setStale] = useState(false);

  const load = useCallback(async () => {
    const parts = await api.get<PartRow[]>(`/api/questions/${questionId}/rubric-parts`);
    setRows(parts.map(toRow));
    setDirty(false);
    setStale(false);
  }, [questionId]);

  const first = useRef(true);
  const dirtyNow = useRef(false);
  useEffect(() => {
    dirtyNow.current = dirty;
  }, [dirty]);

  useEffect(() => {
    // Load again when the key page changes the parts (for example a points split).
    // Edits that are not saved stay: the teacher chooses to reload.
    if (!first.current && dirtyNow.current) {
      setStale(true);
      return;
    }
    first.current = false;
    load().catch(() => setError("Could not load the parts"));
  }, [load, version]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPoints(String(questionPoints));
  }, [questionPoints]);

  const sum = total(rows.map((r) => num(r.points)));
  const wanted = num(points);
  const matches = sum === wanted;

  const edit = (i: number, patch: Partial<Row>) => {
    setSaved(false);
    setDirty(true);
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  };

  async function save() {
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      if (Number.isFinite(wanted) && wanted !== questionPoints) {
        await api.patch(`/api/questions/${questionId}`, { points: wanted });
      }
      const body = rows.map((r) => ({
        ...(r.id ? { id: r.id } : {}),
        name: r.name,
        points: num(r.points),
        skill_id: r.skill_id,
        kind: r.kind || null,
      }));
      const out = await api.put<PartRow[]>(`/api/questions/${questionId}/rubric-parts`, body);
      setRows(out.map(toRow));
      setDirty(false);
      setStale(false);
      setSaved(true);
      onSaved();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save the parts");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-testid={`rubric-${label}`} className="flex flex-col gap-3" aria-label={`Rubric parts of question ${label}`}>
      <h4 className="font-semibold">Rubric parts</h4>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          Question points
          <input
            className="field"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={points}
            onChange={(e) => {
              setSaved(false);
              setDirty(true);
              setPoints(e.target.value);
            }}
          />
        </label>
        <p className={matches ? "py-3" : "py-3 font-semibold text-danger"}>
          Parts total {sum} of {Number.isFinite(wanted) ? wanted : "?"} points{matches ? "" : ". They must match."}
        </p>
      </div>
      <ol className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <li key={r.id ?? `new-${i}`} className="flex flex-col gap-2 rounded-md border border-line p-3">
            <div className="flex flex-wrap gap-2">
              <input
                aria-label={`Part ${i + 1} name`}
                className="field flex-1"
                value={r.name}
                onChange={(e) => edit(i, { name: e.target.value })}
              />
              <input
                aria-label={`Part ${i + 1} points`}
                className="field"
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={r.points}
                onChange={(e) => edit(i, { points: e.target.value })}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <SkillPicker
                label={`Part ${i + 1} skill`}
                value={r.skill_id}
                skills={skills}
                onChange={(id) => edit(i, { skill_id: id })}
                onSkillAdded={onSkillAdded}
              />
              <select aria-label={`Part ${i + 1} kind`} className="field" value={r.kind} onChange={(e) => edit(i, { kind: e.target.value })}>
                <option value="">Kind not set</option>
                <option value="reasoning">Reasoning</option>
                <option value="execution">Execution</option>
              </select>
            </div>
            <button
              type="button"
              className="btn-quiet self-start"
              disabled={rows.length < 2}
              onClick={() => {
                setSaved(false);
                setDirty(true);
                setRows((rs) => rs.filter((_, j) => j !== i));
              }}
            >
              Remove part {i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            setSaved(false);
            setDirty(true);
            setRows((rs) => [...rs, { name: "", points: "0", skill_id: null, kind: "" }]);
          }}
        >
          Add part
        </button>
        <button type="button" className="btn" disabled={busy} onClick={save}>
          Save parts
        </button>
      </div>
      {stale && (
        <p role="status" className="flex flex-wrap items-center gap-2">
          This question changed on the server. Reload?
          <button type="button" className="btn-quiet" onClick={() => load().catch(() => setError("Could not load the parts"))}>
            Reload
          </button>
        </p>
      )}
      {saved && <p role="status">Parts saved</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
    </section>
  );
}
