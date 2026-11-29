"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { BOX_TEXT, REASON_TEXT, type Group, type Item } from "@/lib/review";
import MathText from "./MathText";
import ReadingCheck from "./ReadingCheck";

const errText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");

function Proposal({ item }: { item: Item }) {
  if (item.reason === "run_disagreement") {
    return (
      <div className="flex flex-col gap-2" data-testid="runs">
        <p className="text-ink-muted">The three grading runs gave different points. Choose the points.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="pr-3">Part</th>
                {item.runs.map((r) => (
                  <th key={r.run} className="pr-3">{`Run ${r.run}`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {item.parts.map((p) => (
                <tr key={p.id}>
                  <td className="pr-3">{p.name}</td>
                  {item.runs.map((r) => (
                    <td key={r.run} className="pr-3">
                      {p.id in r.points_by_part ? r.points_by_part[p.id] : <span aria-label="not scored">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (Object.keys(item.proposal).length === 0) return <p className="text-ink-muted">The app has no proposal for this answer.</p>;
  return (
    <ul data-testid="proposal" className="flex flex-col gap-1">
      {item.parts.map((p) => (
        <li key={p.id} className="flex justify-between gap-3">
          <span>{p.name}</span>
          <span className="font-medium">{p.id in item.proposal ? `${item.proposal[p.id]} of ${p.points}` : "Not scored"}</span>
        </li>
      ))}
    </ul>
  );
}

/** The start value of a points field. With no proposal it is empty: the teacher must type it. */
const fieldValue = (item: Item, p: { id: string }) => (p.id in item.proposal ? String(item.proposal[p.id]) : "");

/** One group of alike answers. The teacher sees one item at a time as a card. */
export default function ReviewGroup({
  group,
  acceptable,
  hasOther,
  onChanged,
  onStatus,
  onNextGroup,
}: {
  group: Group;
  /** What the server accepts for this group (all reasons, not only the shown tab). */
  acceptable: { count: number; skipped: number };
  hasOther: boolean;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
  onNextGroup: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [points, setPoints] = useState<Record<string, string>>({});
  const [letter, setLetter] = useState("");
  const [label, setLabel] = useState(group.error_label ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const at = Math.min(index, group.items.length - 1);
  const item = group.items[at];
  const hasProposal = Object.keys(item.proposal).length > 0 && item.reason !== "run_disagreement";
  // Typed reading text belongs to one item. When the item changes, the text is not carried over.
  const [typedState, setTypedState] = useState({ id: "", text: "" });
  const typed = typedState.id === item.review_item_id ? typedState.text : "";
  const setTyped = (text: string) => setTypedState({ id: item.review_item_id, text });
  const isEditing = editing || (!hasProposal && item.reason !== "reading_check");

  /** Run one action. fn may return its own status text. The old status is cleared first. */
  async function act(fn: () => Promise<string | void | unknown>, done: string) {
    setBusy(true);
    setError("");
    onStatus("");
    try {
      const msg = await fn();
      setEditing(false);
      setPoints({});
      setTyped("");
      await onChanged();
      onStatus(typeof msg === "string" ? msg : done);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  const resolve = (body: object, done: string) => act(() => api.post(`/api/review-items/${item.review_item_id}/resolve`, body), done);

  function savePoints() {
    const out: Record<string, number> = {};
    for (const p of item.parts) {
      const raw = points[p.id] ?? fieldValue(item, p);
      if (raw.trim() === "") {
        setError(`Fill in the points for "${p.name}". Every part needs a number.`);
        return;
      }
      const n = Number(raw);
      if (Number.isNaN(n) || n < 0 || n > p.points) {
        setError(`Points for "${p.name}" must be from 0 to ${p.points}.`);
        return;
      }
      out[p.id] = n;
    }
    void resolve({ action: "set", points_by_part: out }, "Points saved");
  }

  return (
    <section data-testid="review-group" className="flex flex-col gap-4">
      <div className="card flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">{`Question ${group.question_label}`}</h2>
          <span className="text-ink-muted">{`${group.size} ${group.size === 1 ? "answer" : "answers"} in this group`}</span>
        </div>
        {item.latex && (
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-ink-muted">Answer</span>
            <MathText latex={item.latex} />
            <span className="font-medium">
              {group.is_correct === true ? "Marked correct" : group.is_correct === false ? "Marked wrong" : ""}
            </span>
          </p>
        )}
        {group.group_id && (
          <>
            <div className="flex flex-col gap-2">
              <label htmlFor={`label-${group.group_id}`}>Name this error</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id={`label-${group.group_id}`}
                  className="field"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="For example: added instead of multiplied"
                />
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={busy || !label.trim()}
                  onClick={() => act(() => api.post(`/api/answer-groups/${group.group_id}/label`, { label }), "Error name saved")}
                >
                  Save error name
                </button>
              </div>
            </div>
            <button
              type="button"
              className="btn"
              disabled={busy || acceptable.count === 0}
              onClick={() =>
                act(async () => {
                  const r = await api.post<{ accepted: number; skipped: number }>(`/api/answer-groups/${group.group_id}/accept`);
                  return `Accepted ${r.accepted}${r.skipped ? `, ${r.skipped} need a reading check first` : ""}`;
                }, "")
              }
            >
              {`Accept all ${acceptable.count} in this group`}
            </button>
            {acceptable.skipped > 0 && (
              <p className="text-ink-muted">{`${acceptable.skipped} more in this group need your own decision. Accept all skips them.`}</p>
            )}
          </>
        )}
      </div>

      <article data-testid="review-card" className="card flex flex-col gap-4">
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold">{`Question ${group.question_label}, item ${at + 1} of ${group.items.length}`}</h3>
          <span className="rounded-sm border border-line px-2 text-sm">{REASON_TEXT[item.reason] ?? item.reason}</span>
        </header>
        <div className="flex flex-wrap gap-3">
          {item.crops.map((c) => (
            <figure key={c.id} className="max-w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/crops/${c.id}.png`} alt={BOX_TEXT[c.box] ?? "Crop"} className="max-w-full rounded-sm border border-line" />
              <figcaption className="text-sm text-ink-muted">{BOX_TEXT[c.box] ?? c.box}</figcaption>
            </figure>
          ))}
        </div>

        {item.reason === "reading_check" ? (
          <ReadingCheck key={item.review_item_id} item={item} typed={typed} setTyped={setTyped} />
        ) : (
          <>
            <Proposal item={item} />
            {item.reason === "mc_conflict" && (
              <div className="flex flex-col gap-2">
                <label htmlFor={`letter-${item.review_item_id}`}>Letter the student chose</label>
                <input id={`letter-${item.review_item_id}`} className="field" maxLength={1} value={letter} onChange={(e) => setLetter(e.target.value)} />
                <button type="button" className="btn-quiet" disabled={busy || !letter.trim()} onClick={() => resolve({ action: "set", letter }, "Letter saved")}>
                  Set letter
                </button>
              </div>
            )}
            {isEditing && item.parts.length > 0 && (
              <fieldset className="flex flex-col gap-2" data-testid="points-editor">
                <legend className="font-medium">Points for each part</legend>
                {item.parts.map((p) => (
                  <div key={p.id} className="flex flex-col gap-1">
                    <label htmlFor={`pts-${item.review_item_id}-${p.id}`}>{`${p.name} points (out of ${p.points})`}</label>
                    <input
                      id={`pts-${item.review_item_id}-${p.id}`}
                      className="field"
                      inputMode="decimal"
                      value={points[p.id] ?? fieldValue(item, p)}
                      onChange={(e) => setPoints({ ...points, [p.id]: e.target.value })}
                    />
                  </div>
                ))}
                <button type="button" className="btn" disabled={busy} onClick={savePoints}>
                  Save points
                </button>
              </fieldset>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </article>

      <div data-testid="review-actions" className="sticky bottom-0 flex flex-wrap gap-2 border-t border-line bg-surface py-3">
        {item.reason === "reading_check" ? (
          <>
            {item.readings
              .filter((r) => r.box === "final")
              .map((r, i) => (
                <button
                  key={r.reader}
                  type="button"
                  className="btn flex-1"
                  disabled={busy || !r.result}
                  onClick={() => r.result && resolve({ action: "set", latex: r.result }, "Reading saved")}
                >
                  {`Use reading ${i + 1}`}
                </button>
              ))}
            <button
              type="button"
              className="btn flex-1"
              disabled={busy || !typed.trim()}
              onClick={() => resolve({ action: "set", latex: typed.trim() }, "Reading saved")}
            >
              Use typed answer
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn flex-1" disabled={busy || !hasProposal} onClick={() => resolve({ action: "accept" }, "Accepted")}>
              Accept
            </button>
            <button type="button" className="btn-quiet flex-1" disabled={busy || item.parts.length === 0} onClick={() => setEditing((v) => !v)}>
              Change points
            </button>
          </>
        )}
        <button
          type="button"
          className="btn-quiet flex-1"
          disabled={!hasOther && group.items.length < 2}
          onClick={() => {
            setEditing(false);
            setPoints({});
            setError("");
            if (at + 1 < group.items.length) setIndex(at + 1);
            else onNextGroup();
          }}
        >
          Next
        </button>
      </div>
    </section>
  );
}
