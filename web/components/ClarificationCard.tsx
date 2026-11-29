"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { SCOPE_LABEL, num, total, type Clarification, type KeyRow, type Skill } from "@/lib/key";
import SkillPicker from "./SkillPicker";

type Fields = Record<string, string | boolean>;
type Scope = Clarification["scope"];
type SplitRow = { name: string; points: string; kind: string };

// Start values for the fields of each rule kind (spec 11.2). Numbers stay text while the teacher types.
const DEFAULTS: Record<string, Fields> = {
  equivalent_forms: { accept_decimal_for_fraction: true, decimal_tolerance: "0.01", accept_unsimplified: false },
  rounding: { mode: "decimal_places", digits: "2", penalty_points: "1" },
  units: { required: true, missing_penalty: "1", wrong_penalty: "1" },
  follow_through: { enabled: true },
  no_work: { full_points: true, points_if_not_full: "0" },
  mc_marks: { multiple_filled: "zero", ambiguous: "use_darkest" },
};

const NUMBER_FIELDS = new Set(["decimal_tolerance", "digits", "penalty_points", "missing_penalty", "wrong_penalty", "points_if_not_full"]);

type Spec =
  | { key: string; label: string; type: "check" }
  | { key: string; label: string; type: "number" }
  | { key: string; label: string; type: "select"; options: [string, string][] };

const SPECS: Record<string, Spec[]> = {
  equivalent_forms: [
    { key: "accept_decimal_for_fraction", label: "Accept a decimal for a fraction", type: "check" },
    { key: "decimal_tolerance", label: "How close a decimal must be", type: "number" },
    { key: "accept_unsimplified", label: "Accept a fraction that is not simplified", type: "check" },
  ],
  rounding: [
    { key: "mode", label: "Rounding", type: "select", options: [["decimal_places", "Decimal places"], ["sig_figs", "Significant figures"], ["none", "No rounding rule"]] },
    { key: "digits", label: "Number of digits", type: "number" },
    { key: "penalty_points", label: "Points to subtract for wrong rounding", type: "number" },
  ],
  units: [
    { key: "required", label: "The unit is required", type: "check" },
    { key: "missing_penalty", label: "Points to subtract when the unit is missing", type: "number" },
    { key: "wrong_penalty", label: "Points to subtract when the unit is wrong", type: "number" },
  ],
  follow_through: [{ key: "enabled", label: "Give credit for work that follows from an earlier mistake", type: "check" }],
  no_work: [
    { key: "full_points", label: "Give full points when the answer is right and no work is shown", type: "check" },
    { key: "points_if_not_full", label: "Points to give when not full points", type: "number" },
  ],
  mc_marks: [
    { key: "multiple_filled", label: "Two or more bubbles filled", type: "select", options: [["zero", "Give 0 points"], ["teacher", "Ask me"]] },
    { key: "ambiguous", label: "A faint or erased bubble", type: "select", options: [["use_darkest", "Use the darkest bubble"], ["teacher", "Ask me"]] },
  ],
};

type Rule = { id: string; overrides_default: boolean; scope_label: string };

const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

/** One question the app asks about the key. The answer becomes a rule, a skill tag or a points split. */
export default function ClarificationCard({
  clar,
  question,
  skills,
  overridesDefault,
  settled = false,
  onSkillAdded,
  onAnswered,
}: {
  clar: Clarification;
  question: KeyRow | undefined;
  skills: Skill[];
  overridesDefault: boolean;
  /** The card was open on screen and another change settled it. It stays, with its inputs off. */
  settled?: boolean;
  onSkillAdded: (s: Skill) => void;
  onAnswered: () => void;
}) {
  const topic = clar.topic;
  const isRule = topic in SPECS;
  const [scope, setScope] = useState<Scope>(clar.scope);
  const [fields, setFields] = useState<Fields>(DEFAULTS[topic] ?? {});
  const [typed, setTyped] = useState(false);
  const [text, setText] = useState("");
  const [skillId, setSkillId] = useState<string | null>(null);
  const [rows, setRows] = useState<SplitRow[]>([
    { name: "", points: "", kind: "" },
    { name: "", points: "", kind: "" },
  ]);
  const [result, setResult] = useState<{ override: boolean; scope: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const settledByOther = settled && clar.status === "resolved" && result === null;
  const answered = (clar.status !== "open" || result !== null) && !settledByOther;
  const testid = `clar-${topic}${clar.question_id && !isRule ? `-${clar.label}` : ""}`;

  async function send(body: Record<string, unknown>) {
    setError("");
    setBusy(true);
    try {
      const out = await api.post<Clarification>(`/api/clarifications/${clar.id}/answer`, body);
      let override = false;
      if (out.rule_id) {
        try {
          const rules = await api.get<Rule[]>("/api/rules");
          override = rules.find((r) => r.id === out.rule_id)?.overrides_default ?? false;
        } catch {
          override = false; // unknown: the page shows the notice after the next load
        }
      }
      setResult({ override, scope: SCOPE_LABEL[scope] });
      onAnswered();
    } catch (e) {
      setError(errText(e, "Could not save the answer"));
    } finally {
      setBusy(false);
    }
  }

  function saveRule() {
    if (typed) {
      if (!text.trim()) return setError("Type the rule first");
      return send({ scope, text: text.trim() });
    }
    const out: Record<string, unknown> = {};
    for (const s of SPECS[topic]) {
      const v = fields[s.key];
      if (NUMBER_FIELDS.has(s.key)) {
        const n = num(String(v));
        if (!Number.isFinite(n)) return setError(`${s.label}: enter a number`);
        out[s.key] = n;
      } else out[s.key] = v;
    }
    return send({ scope, fields: out });
  }

  const points = question?.points ?? NaN;
  const splitSum = total(rows.map((r) => num(r.points)));
  const parts = (list: SplitRow[]) => list.map((r) => ({ name: r.name, points: num(r.points), kind: r.kind || null }));

  let form: React.ReactNode = null;
  if (isRule) {
    form = (
      <>
        {!typed &&
          SPECS[topic].map((s) => (
            <div key={s.key}>
              {s.type === "check" && (
                <label className="touch-min flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={fields[s.key] === true}
                    onChange={(e) => setFields({ ...fields, [s.key]: e.target.checked })}
                  />
                  {s.label}
                </label>
              )}
              {s.type === "number" && (
                <label className="flex flex-col gap-1">
                  {s.label}
                  <input
                    className="field"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={String(fields[s.key])}
                    onChange={(e) => setFields({ ...fields, [s.key]: e.target.value })}
                  />
                </label>
              )}
              {s.type === "select" && (
                <label className="flex flex-col gap-1">
                  {s.label}
                  <select className="field" value={String(fields[s.key])} onChange={(e) => setFields({ ...fields, [s.key]: e.target.value })}>
                    {s.options.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          ))}
        {typed && (
          <label className="flex flex-col gap-1">
            Your rule
            <textarea className="field py-2" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        )}
        <label className="flex flex-col gap-1">
          Apply to
          <select className="field" value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
            {(Object.keys(SCOPE_LABEL) as Scope[])
              .filter((s) => s !== "question" || clar.question_id)
              .map((s) => (
                <option key={s} value={s}>
                  {SCOPE_LABEL[s]}
                </option>
              ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={busy} onClick={saveRule}>
            Save answer
          </button>
          <button type="button" className="btn-quiet" onClick={() => setTyped(!typed)}>
            {typed ? "Use the fields instead" : "Type a rule instead"}
          </button>
        </div>
      </>
    );
  } else if (topic === "skill_tag") {
    form = (
      <>
        <SkillPicker label="Skill" value={skillId} skills={skills} onChange={setSkillId} onSkillAdded={onSkillAdded} />
        <button type="button" className="btn self-start" disabled={busy || !skillId} onClick={() => send({ skill_id: skillId })}>
          Save answer
        </button>
      </>
    );
  } else if (topic === "points_split") {
    form = (
      <>
        {rows.map((r, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <input
              aria-label={`Part ${i + 1} name`}
              className="field flex-1"
              value={r.name}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
            />
            <input
              aria-label={`Part ${i + 1} points`}
              className="field"
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={r.points}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, points: e.target.value } : x)))}
            />
            <select
              aria-label={`Part ${i + 1} kind`}
              className="field"
              value={r.kind}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, kind: e.target.value } : x)))}
            >
              <option value="">Kind not set</option>
              <option value="reasoning">Reasoning</option>
              <option value="execution">Execution</option>
            </select>
          </div>
        ))}
        <p className={splitSum === points ? "" : "font-semibold text-danger"}>
          Parts total {splitSum} of {Number.isFinite(points) ? points : "?"} points
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-quiet" onClick={() => setRows([...rows, { name: "", points: "", kind: "" }])}>
            Add part
          </button>
          <button type="button" className="btn" disabled={busy} onClick={() => send({ parts: parts(rows) })}>
            Save answer
          </button>
          <button
            type="button"
            className="btn-quiet"
            disabled={busy || !Number.isFinite(points)}
            onClick={() => send({ parts: [{ name: "Answer", points }] })}
          >
            Keep one part
          </button>
        </div>
      </>
    );
  } else {
    form = <p>This question has no form yet.</p>;
  }

  return (
    <div data-testid={testid} data-state={settledByOther ? "settled" : answered ? "answered" : "open"} className="card flex flex-col gap-3">
      <p className="font-medium">
        {clar.label ? `Question ${clar.label}: ` : ""}
        {clar.prompt}
      </p>
      {settledByOther && <p role="status">This question was settled by another change. Nothing to do.</p>}
      {!answered && (
        <fieldset disabled={settledByOther} className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
          {form}
        </fieldset>
      )}
      {answered && (
        <div className="flex flex-col gap-1">
          <p role="status">{result ? "Saved" : "Answered"}</p>
          {result && isRule && <p className="text-ink-muted">Applies to: {result.scope}</p>}
          {(result?.override || overridesDefault) && <p className="font-medium">This question rule overrides your default</p>}
        </div>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
    </div>
  );
}
