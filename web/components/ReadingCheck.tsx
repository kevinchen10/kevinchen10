"use client";

import { useState } from "react";
import MathText from "./MathText";
import type { Item } from "@/lib/review";

/** The two readers did not agree, or the reading does not parse. Pick one reading or type the answer. */
export default function ReadingCheck({ item, busy, onUse }: { item: Item; busy: boolean; onUse: (latex: string) => void }) {
  const [typed, setTyped] = useState("");
  const finals = item.readings.filter((r) => r.box === "final");
  return (
    <div className="flex flex-col gap-3" data-testid="reading-check">
      <p className="text-ink-muted">The two readers could not agree on this answer. Look at the crop. Pick the right reading or type the answer.</p>
      <ul className="flex flex-col gap-2">
        {finals.map((r, i) => (
          <li key={r.reader} data-testid={`reading-${i + 1}`} className="flex flex-col gap-2 rounded-md border border-line p-3">
            <span className="text-sm text-ink-muted">Reading {i + 1}</span>
            <span className="overflow-x-auto text-lg">{r.result ? <MathText latex={r.result} /> : <em>No reading</em>}</span>
            {r.result && <code className="break-all text-sm text-ink-muted">{r.result}</code>}
            <button type="button" className="btn-quiet" disabled={busy || !r.result} onClick={() => r.result && onUse(r.result)}>
              {`Use reading ${i + 1}`}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <label htmlFor={`typed-${item.review_item_id}`}>Type the answer</label>
        <input
          id={`typed-${item.review_item_id}`}
          className="field font-mono"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="For example x=6 or \frac{9}{2}"
        />
        {typed.trim() && (
          <span className="text-lg" aria-label="Preview">
            <MathText latex={typed} />
          </span>
        )}
        <button type="button" className="btn" disabled={busy || !typed.trim()} onClick={() => onUse(typed.trim())}>
          Use typed answer
        </button>
      </div>
    </div>
  );
}
