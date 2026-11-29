"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import ReviewGroup from "@/components/ReviewGroup";
import { api, ApiError, type Schemas } from "@/lib/api";
import { REASONS, countByReason, filterGroups, groupKey, type Group } from "@/lib/review";

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<Schemas["TestOut"] | null>(null);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const r = await api.get<{ groups: Group[] }>(`/api/tests/${id}/review`);
    setGroups(r.groups);
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    Promise.all([api.get<Schemas["TestOut"]>(`/api/tests/${id}`), load()])
      .then(([t]) => setTest(t))
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load the review queue"));
  }, [id, load]);

  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!groups || !test) return <p>Loading</p>;

  const counts = countByReason(groups);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const shown = filterGroups(groups, reason);
  const current = shown.find((g) => groupKey(g) === chosen) ?? shown[0];
  const full = current && groups.find((g) => groupKey(g) === groupKey(current));
  // The server accepts every open item with a proposal in the group, whatever the tab shows.
  const accepts = (full?.items ?? []).filter((i) => i.reason !== "reading_check" && Object.keys(i.proposal).length > 0).length;
  const acceptable = { count: accepts, skipped: (full?.items.length ?? 0) - accepts };
  const nextGroup = () => {
    const at = shown.findIndex((g) => groupKey(g) === groupKey(current));
    setChosen(groupKey(shown[(at + 1) % shown.length]));
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/tests/${id}`} className="link">Back to the test</Link>
        <h1 className="text-xl font-semibold">Review</h1>
        <p className="text-ink-muted">{test.title}</p>
      </div>
      {test.status === "approved" && <p>This test is approved. Scores cannot change.</p>}

      <div role="tablist" aria-label="Reasons" className="flex flex-wrap gap-2">
        <button type="button" role="tab" aria-selected={reason === null} className={reason === null ? "btn" : "btn-quiet"} onClick={() => setReason(null)}>
          {`All (${total})`}
        </button>
        {REASONS.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={reason === r.id} className={reason === r.id ? "btn" : "btn-quiet"} onClick={() => setReason(r.id)}>
            {`${r.label} (${counts[r.id] ?? 0})`}
          </button>
        ))}
      </div>

      <p role="status" data-testid="review-status" className="min-h-6 font-medium">{status}</p>

      {!current ? (
        <div className="card flex flex-col gap-2">
          <p className="font-medium">Nothing to review</p>
          <Link href={`/tests/${id}/approve`} className="btn w-fit">Go to approval</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="group-pick">{`Group (${shown.length} in this view)`}</label>
            <select id="group-pick" className="field" value={groupKey(current)} onChange={(e) => setChosen(e.target.value)}>
              {shown.map((g, i) => (
                <option key={groupKey(g)} value={groupKey(g)}>
                  {`${i + 1}. Question ${g.question_label}, ${g.size} ${g.size === 1 ? "answer" : "answers"}`}
                </option>
              ))}
            </select>
          </div>
          <ReviewGroup
            key={groupKey(current)}
            group={current}
            acceptable={acceptable}
            hasOther={shown.length > 1}
            onNextGroup={nextGroup}
            onChanged={load}
            onStatus={setStatus}
          />
        </>
      )}
    </div>
  );
}
