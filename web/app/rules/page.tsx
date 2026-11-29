"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

type Rule = {
  id: string;
  scope: "question" | "test" | "subject" | "teacher";
  scope_label: string;
  kind: string;
  fields: Record<string, unknown> | null;
  text: string | null;
  active: boolean;
  overrides_default: boolean;
};

const KIND_TEXT: Record<string, string> = {
  equivalent_forms: "Equivalent forms",
  rounding: "Rounding",
  units: "Units",
  follow_through: "Follow-through",
  no_work: "No work shown",
  mc_marks: "Multiple-choice marks",
  text: "Rule in words",
};
const SCOPE_ORDER = ["teacher", "subject", "test", "question"];

const show = (v: unknown) => (v === true ? "yes" : v === false ? "no" : String(v));

function Summary({ rule }: { rule: Rule }) {
  if (rule.fields === null) return <p>{rule.text}</p>;
  return (
    <ul className="text-ink-muted">
      {Object.entries(rule.fields).map(([k, v]) => (
        <li key={k}>{`${k.replaceAll("_", " ")}: ${show(v)}`}</li>
      ))}
    </ul>
  );
}

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => api.get<Rule[]>("/api/rules").then(setRules), []);
  useEffect(() => {
    load().catch((e) => setError(e instanceof ApiError ? e.message : "Could not load the rules"));
  }, [load]);

  async function toggle(rule: Rule, active: boolean) {
    setError("");
    setStatus("");
    setRules((rs) => rs && rs.map((r) => (r.id === rule.id ? { ...r, active } : r))); // show it at once
    try {
      await api.patch(`/api/rules/${rule.id}`, { active });
      await load();
      setStatus(active ? "Rule turned on" : "Rule turned off");
    } catch (e) {
      await load().catch(() => {});
      setError(e instanceof ApiError ? e.message : "Could not change the rule");
    }
  }

  if (!rules) return error ? <p role="alert" className="text-danger">{error}</p> : <p>Loading</p>;
  const scopes = [...new Set(rules.map((r) => r.scope_label))].sort((a, b) => {
    const ra = rules.find((r) => r.scope_label === a)!.scope;
    const rb = rules.find((r) => r.scope_label === b)!.scope;
    return SCOPE_ORDER.indexOf(ra) - SCOPE_ORDER.indexOf(rb) || a.localeCompare(b);
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Rules</h1>
      <p className="text-ink-muted">A rule for a question beats a rule for a test, a subject, or all your tests. Turn a rule off to stop using it.</p>
      <p role="status" data-testid="rules-status" className="min-h-6 font-medium">{status}</p>
      {error && <p role="alert" className="text-danger">{error}</p>}
      {rules.length === 0 && <p>No rules yet. The app asks when it needs one.</p>}
      {scopes.map((s) => (
        <section key={s} className="flex flex-col gap-2">
          <h2 data-testid="rule-scope" className="text-lg font-semibold">{s}</h2>
          {rules
            .filter((r) => r.scope_label === s)
            .map((r) => (
              <div key={r.id} className="card flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{KIND_TEXT[r.kind] ?? r.kind}</p>
                  <Summary rule={r} />
                  {r.overrides_default && <p className="text-ink-muted">This rule is used instead of your default.</p>}
                </div>
                <label className="flex touch-min items-center gap-2">
                  <input type="checkbox" checked={r.active} onChange={(e) => toggle(r, e.target.checked)} />
                  {`Active: ${KIND_TEXT[r.kind] ?? r.kind}`}
                </label>
              </div>
            ))}
        </section>
      ))}
    </div>
  );
}
