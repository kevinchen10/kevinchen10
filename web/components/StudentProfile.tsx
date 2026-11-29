import Link from "next/link";
import { pct, shownOf, type Side, type StudentProfile as Profile } from "@/lib/dashboard";
import StatusLabel from "./StatusLabel";

// No possible points means no scored item: say that, not "0 of 0 points".
const pts = (e: number | null, p: number | null) => (p ? `${e ?? 0} of ${p} points` : "No scored items");
const sideText = (s: Side) => `${pts(s.earned, s.possible)}${s.score_pct === null ? "" : ` (${s.score_pct}%)`}, ${s.items} ${s.items === 1 ? "item" : "items"}${s.date ? `, ${s.date}` : ""}`;

export default function StudentProfile({ p, classId, qs, titles }: { p: Profile; classId: string; qs: string; titles: Record<string, string> }) {
  // Both kinds with points, or nothing (the API sends null otherwise).
  const r0 = p.reasoning_vs_execution;
  const rve = r0 && (r0.reasoning?.possible ?? 0) > 0 && (r0.execution?.possible ?? 0) > 0 ? r0 : null;
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="skill-h" className="flex flex-col gap-3">
        <h2 id="skill-h" className="text-lg font-semibold">By skill</h2>
        {!p.target_set && (
          <p>
            Set a target for this class to see who meets it.{" "}
            <Link href={`/classes/${classId}`} className="link">Set a target</Link>
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {p.skills.map((s) => (
            <li key={s.skill_id} data-testid="profile-skill" className="card flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Link href={`/classes/${classId}/dashboard/skills/${s.skill_id}${qs}`} className="link font-medium">{s.name}</Link>
              <span>{`${pts(s.latest.earned, s.latest.possible)}${s.latest.score_pct === null ? "" : ` (${pct(s.latest.score_pct)})`}`}</span>
              <StatusLabel shown={shownOf(s.latest)} />
              <span className="w-full text-sm text-ink-muted">{`${s.latest.items} ${s.latest.items === 1 ? "item" : "items"} on ${s.latest.assessments} ${s.latest.assessments === 1 ? "assessment" : "assessments"}`}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="strong-h" className="flex flex-col gap-2">
        <h2 id="strong-h" className="text-lg font-semibold">Strengths</h2>
        {p.strengths.length === 0 ? <p>No skill has enough evidence to call a strength yet.</p> : <p>{p.strengths.map((s) => s.name).join(", ")}</p>}
      </section>

      <section aria-labelledby="next-h" className="flex flex-col gap-2">
        <h2 id="next-h" className="text-lg font-semibold">Next target</h2>
        {p.next_target ? (
          <>
            <p>
              <Link href={`/classes/${classId}/dashboard/skills/${p.next_target.skill_id}${qs}`} className="link font-medium">{p.next_target.name}</Link>
              {p.next_target.score_pct === null ? "" : ` (${pct(p.next_target.score_pct)} so far)`}
            </p>
            <p className="text-ink-muted">
              {`Questions to look at: ${p.next_target.questions
                .map((q) => `${String(q.question_label)} on ${titles[String(q.test_id)] ?? "a test"}`)
                .join("; ")}`}
            </p>
          </>
        ) : (
          <p>No next target yet. It needs a skill with enough evidence that is below the target.</p>
        )}
      </section>

      <section aria-labelledby="err-h" className="flex flex-col gap-3">
        <h2 id="err-h" className="text-lg font-semibold">Recurring errors</h2>
        {p.recurring_errors.length === 0 && <p>No named errors for this student.</p>}
        <ul className="flex flex-col gap-3">
          {p.recurring_errors.map((e) => (
            <li key={e.label} className="card flex flex-col gap-2">
              <p className="font-medium">{e.label}</p>
              <p>{`${e.observations} ${e.observations === 1 ? "observation" : "observations"} on ${e.assessments} ${e.assessments === 1 ? "assessment" : "assessments"}${e.recurring ? ", recurring" : ""}`}</p>
              <div className="flex flex-wrap gap-3">
                {e.crop_ids.map((c, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={c} src={`/api/crops/${c}.png`} alt={`Marked work ${i + 1}: answer crop, ${e.label}`} className="max-w-full rounded-sm border border-line" />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {p.growth_available ? (
        <section aria-labelledby="growth-h" className="flex flex-col gap-3">
          <h2 id="growth-h" className="text-lg font-semibold">Earlier and latest</h2>
          <p className="text-ink-muted">Growth, on questions linked as the same check.</p>
          <ul className="flex flex-col gap-2">
            {p.earlier_vs_latest.map((e) => (
              <li key={e.skill_id} className="card flex flex-col gap-1">
                <p className="font-medium">{e.name}</p>
                <p>{`Earlier: ${sideText(e.earlier)}`}</p>
                <p>{`Latest: ${sideText(e.latest)}`}</p>
                <p>{e.growth === null ? "Growth is not shown: too few items on one side." : `Growth: ${e.growth > 0 ? "+" : ""}${e.growth} percentage points`}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section aria-labelledby="hist-h" className="flex flex-col gap-3">
          <h2 id="hist-h" className="text-lg font-semibold">Assessment history</h2>
          <p className="text-ink-muted">These tests do not repeat the same check, so the changes are not called growth.</p>
        </section>
      )}
      {p.growth_available && p.assessment_history.length > 0 && (
        <p className="text-ink-muted">{`Assessment history only, not growth: ${p.assessment_history.map((s) => s.name).join(", ")}.`}</p>
      )}
      <ul className="flex flex-col gap-2" aria-label="Result on each assessment">
        {p.skills.map((s) => (
          <li key={s.skill_id} className="flex flex-col gap-1">
            <span className="font-medium">{s.name}</span>
            <span className="text-sm">
              {s.history.map((h) => `${titles[h.test_id] ?? h.date ?? "Test"}: ${pts(h.cell.earned, h.cell.possible)}`).join("; ")}
            </span>
          </li>
        ))}
      </ul>

      {rve && (
        <section aria-labelledby="rve-h" className="flex flex-col gap-2">
          <h2 id="rve-h" className="text-lg font-semibold">Reasoning and execution</h2>
          <ul>
            {Object.entries(rve).map(([k, v]) => (
              <li key={k}>{`${k === "reasoning" ? "Reasoning" : k === "execution" ? "Execution" : k}: ${pts(v.earned, v.possible)}`}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="ev-h" className="flex flex-col gap-2">
        <h2 id="ev-h" className="text-lg font-semibold">Evidence</h2>
        <p>
          {`${p.evidence.items} ${p.evidence.items === 1 ? "item" : "items"} on ${p.evidence.assessments} ${p.evidence.assessments === 1 ? "assessment" : "assessments"}.`}
          {p.evidence.latest_date ? ` Most recent: ${p.evidence.latest_date}.` : ""}
        </p>
        <p className="text-sm text-ink-muted">A skill with fewer than 3 items is marked Limited evidence and not rated.</p>
      </section>

      <p data-testid="overall-grade" className="text-sm text-ink-muted">{`Overall: ${pts(p.overall.earned, p.overall.possible)} on all approved tests.`}</p>
    </div>
  );
}
