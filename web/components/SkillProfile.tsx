import Link from "next/link";
import { pct, type Drilldown } from "@/lib/dashboard";

/** One skill: who needs review (with their marked answers), and how each question did. */
export default function SkillProfile({ d, classId, qs, titles }: { d: Drilldown; classId: string; qs: string; titles: Record<string, string> }) {
  const e = d.evidence_counts;
  return (
    <div className="flex flex-col gap-6">
      <p data-testid="evidence-counts">
        {`${e.sufficient} students have enough evidence; ${e.limited} have limited evidence; ${e.none} have none; ${e.absent} ${e.absent === 1 ? "was" : "were"} absent.`}
      </p>
      <section aria-labelledby="needs-h" className="flex flex-col gap-3">
        <h2 id="needs-h" className="text-lg font-semibold">Students who need review</h2>
        {!d.target_set && (
          <p>
            Set a target for this class to see who meets it.{" "}
            <Link href={`/classes/${classId}`} className="link">Set a target</Link>
          </p>
        )}
        {d.target_set && d.needs_review.length === 0 && <p>No student is marked Review on this skill.</p>}
        <ul className="flex flex-col gap-3">
          {d.needs_review.map((n) => (
            <li key={n.student_code} data-testid="needs-review" className="card flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/classes/${classId}/students/${n.student_code}${qs}`} className="link font-medium">{n.name}</Link>
                <span>{`Review: ${pct(n.cell.score_pct)} (${n.cell.earned} of ${n.cell.possible} points on ${n.cell.items} items)`}</span>
              </div>
              <ul className="flex flex-col gap-3">
                {n.answers.map((a) => (
                  <li key={a.question_id} className="flex flex-col gap-1">
                    <p>{`Question ${a.question_label}${titles[a.test_id] ? ` on ${titles[a.test_id]}` : ""}: ${a.points} of ${a.possible} points`}</p>
                    <div className="flex flex-wrap gap-3">
                      {a.crop_ids.map((c) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={c} src={`/api/crops/${c}.png`} alt={`Answer crop, question ${a.question_label}, ${n.name}`} className="max-w-full rounded-sm border border-line" />
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="qs-h" className="flex flex-col gap-3">
        <h2 id="qs-h" className="text-lg font-semibold">Questions on this skill</h2>
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left">
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="sticky left-0 bg-muted px-3 py-2">Question</th>
                <th scope="col" className="px-3 py-2">Class points</th>
                <th scope="col" className="px-3 py-2">Average</th>
              </tr>
            </thead>
            <tbody>
              {d.questions.map((q) => (
                <tr key={q.question_id} className="border-t border-line">
                  <th scope="row" className="sticky left-0 bg-surface px-3 py-2 font-normal">
                    <Link href={`/tests/${q.test_id}/analysis`} className="link">{`${q.question_label}${titles[q.test_id] ? `, ${titles[q.test_id]}` : ""}`}</Link>
                  </th>
                  <td className="px-3 py-2">{`${q.earned} of ${q.possible}`}</td>
                  <td className="px-3 py-2">{pct(q.mean_pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
