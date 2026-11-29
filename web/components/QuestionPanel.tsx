"use client";

import type { BoxKind, Draft, QType } from "@/lib/layout";

export type LinkOption = { id: string; label: string; type: QType };

const BOX_NAMES: Record<BoxKind, string> = { mc: "Choice box", final: "Final answer box", work: "Work box" };

export default function QuestionPanel({
  q,
  selected,
  locked,
  options,
  onSelect,
  onChange,
  onRemove,
  onRemoveBox,
  onLink,
}: {
  q: Draft;
  selected: boolean;
  locked: boolean;
  options: LinkOption[];
  onSelect: () => void;
  onChange: (patch: Partial<Draft>) => void;
  onRemove: () => void;
  onRemoveBox: (kind: BoxKind) => void;
  onLink: (target: string | null) => void;
}) {
  const wanted: BoxKind[] = q.type === "mc" ? ["mc"] : ["final", "work"];
  const same = options.filter((o) => o.type === q.type);
  return (
    <section data-testid="question-panel" className={`card flex flex-col gap-3 ${selected ? "border-accent" : ""}`}>
      <button type="button" aria-pressed={selected} onClick={onSelect} className="btn-quiet justify-start font-semibold">
        Question {q.label}
        {selected ? " (selected)" : ""}
      </button>
      <fieldset disabled={locked} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          Label
          <input className="field" value={q.label} onChange={(e) => onChange({ label: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1">
          Group label
          <input className="field" value={q.group} placeholder="For example Part A" onChange={(e) => onChange({ group: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1">
          Type
          <select className="field" value={q.type} onChange={(e) => onChange({ type: e.target.value as QType })}>
            <option value="mc">Multiple choice</option>
            <option value="computational">Computational</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Points
          <input className="field" type="number" min={0} step="any" inputMode="decimal" value={q.points} onChange={(e) => onChange({ points: e.target.value })} />
        </label>
        {q.type === "mc" ? (
          <label className="flex flex-col gap-1">
            Number of choices
            <input className="field" type="number" min={2} max={10} value={q.choices} onChange={(e) => onChange({ choices: Number(e.target.value) })} />
          </label>
        ) : (
          <>
            <label className="flex flex-col gap-1">
              Next box to draw
              <select className="field" value={q.next} onChange={(e) => onChange({ next: e.target.value as "final" | "work" })}>
                <option value="final">Final answer box (required)</option>
                <option value="work">Work box (optional)</option>
              </select>
            </label>
          </>
        )}
        <ul className="flex flex-col gap-2">
          {wanted.map((kind) => {
            const box = q.boxes.find((b) => b.kind === kind);
            return (
              <li key={kind} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {BOX_NAMES[kind]}: {box ? `page ${box.page}` : kind === "work" ? "none" : "not drawn yet"}
                </span>
                {box && (
                  <button type="button" className="btn-quiet" onClick={() => onRemoveBox(kind)}>
                    Remove {BOX_NAMES[kind].toLowerCase()}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn-quiet self-start" onClick={onRemove}>
          Remove question
        </button>
      </fieldset>
      <label className="flex flex-col gap-1">
        Same check as…
        <select
          className="field"
          value={q.comparable ?? ""}
          disabled={!q.id}
          onChange={(e) => onLink(e.target.value === "" ? null : e.target.value)}
        >
          <option value="">None</option>
          {same.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-ink-muted">
          {q.id ? "Links this question to the same question in an earlier test of this class." : "Save the layout first."}
        </span>
      </label>
    </section>
  );
}
