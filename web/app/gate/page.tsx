"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

type Row = {
  decision_kind: string;
  state: "review" | "auto" | "demoted";
  decisions: number;
  agreements: number;
  agreement_rate: number | null;
  spot_checks: number;
  spot_disagreements: number;
  demoted_reason: string | null;
  thresholds: {
    min_decisions: number;
    min_agreement: number;
    spot_rate: number;
    demote_window: number;
    demote_disagreements: number;
  };
};

const KIND_TEXT: Record<string, string> = {
  computational_correct: "Computed answers: right or wrong",
  mc_letter: "Multiple-choice letters",
  partial_credit: "Partial credit",
};

// The state is always a word. Color alone never tells it.
const STATE_TEXT = {
  review: "Review: you check every item",
  auto: "Automatic: only spot checks reach you",
  demoted: "Demoted: you check every item again",
} as const;

export default function GatePage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<Row[]>("/api/gate")
      .then(setRows)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load the gate"));
  }, []);

  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!rows) return <p>Loading</p>;
  const t = rows[0]?.thresholds;
  const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Trust gate</h1>
      <p className="text-ink-muted">
        Each kind of decision starts in review. The app grades a kind by itself only after it agrees with you often enough.
      </p>
      {t && (
        <ul data-testid="gate-thresholds" className="card flex flex-col gap-1">
          <li>{`Needs ${t.min_decisions} decisions.`}</li>
          <li>{`Needs ${pct(t.min_agreement)} agreement with you.`}</li>
          <li>{`Spot check: 1 in ${t.spot_rate} items still comes to you.`}</li>
          <li>{`Demotion: ${t.demote_disagreements} disagreements in the last ${t.demote_window} spot checks.`}</li>
        </ul>
      )}
      <div className="overflow-x-auto rounded-md border border-line" tabIndex={0} aria-label="Gate table">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-muted">
              <th className="sticky left-0 bg-muted p-3">Kind</th>
              <th className="p-3">State</th>
              <th className="p-3">Decisions</th>
              <th className="p-3">Agreed</th>
              <th className="p-3">Agreement</th>
              <th className="p-3">Spot checks</th>
              <th className="p-3">Spot check disagreements</th>
              <th className="p-3">Why demoted</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.decision_kind} data-testid="gate-row" className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-surface p-3">{KIND_TEXT[r.decision_kind] ?? r.decision_kind}</th>
                <td className="p-3 font-medium">{STATE_TEXT[r.state] ?? r.state}</td>
                <td className="p-3">{`${r.decisions} of ${r.thresholds.min_decisions}`}</td>
                <td className="p-3">{r.agreements}</td>
                <td className="p-3">{r.agreement_rate === null ? "No decisions yet" : pct(r.agreement_rate)}</td>
                <td className="p-3">{r.spot_checks}</td>
                <td className="p-3">{r.spot_disagreements}</td>
                <td className="p-3">{r.demoted_reason ?? "Not demoted"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
