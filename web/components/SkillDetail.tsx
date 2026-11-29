import Link from "next/link";
import { pct, STATUS_WORD, SWATCH, type Drilldown, type ErrorPattern, type Shown, type SkillSummary } from "@/lib/dashboard";
import type { SkillNote } from "@/lib/today";
import StatusBar from "./StatusBar";

const ORDER: Shown[] = ["met", "developing", "review", "limited", "none"];
const KEY = { met: "met", developing: "developing", review: "review", limited: "limited", none: "none" } as const;

/** Two points joined by a line: the class average on the linked questions, first test to latest. */
function Spark({ from, to }: { from: number; to: number }) {
  const up = to > from;
  const y = (v: number) => 26 - (v / 100) * 24;
  return (
    <svg viewBox="0 0 72 28" aria-hidden="true" className="h-7 w-18 shrink-0">
      <line x1={4} x2={68} y1={y(from)} y2={y(to)} className={up ? "stroke-status-met" : "stroke-ink"} strokeWidth={2} strokeLinecap="round" />
      <circle cx={4} cy={y(from)} r={2.5} className={`fill-page ${up ? "stroke-status-met" : "stroke-ink"}`} strokeWidth={1.5} />
      <circle cx={68} cy={y(to)} r={3} className={up ? "fill-status-met" : "fill-ink"} />
    </svg>
  );
}

/** One skill, the Today way: the split, growth, the common error, who is in review, then two buttons. */
export default function SkillDetail({
  classId, skill, d, note, error, titles, targetPct,
}: {
  classId: string;
  skill: SkillSummary;
  d: Drilldown;
  note: SkillNote | undefined;
  error: ErrorPattern | undefined;
  titles: Record<string, string>;
  targetPct: number | null;
}) {
  const review = d.needs_review;
  const g = note?.growth;
  const grid = `/classes/${classId}/dashboard/grid?skill_id=${skill.skill_id}`;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <p data-testid="skill-sentence" className="text-sm text-ink-muted">
          {targetPct !== null ? skill.sentence : `${skill.sufficient} students have enough evidence; ${skill.absent} absent.`}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <StatusBar s={skill} tall />
        <p data-testid="skill-counts" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {ORDER.map((k) => (
            <span key={k} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className={`inline-block h-2 w-2 rounded-full ${SWATCH[k]}`} />
              {`${STATUS_WORD[k]} `}<b className="num">{skill[KEY[k as keyof typeof KEY]]}</b>
            </span>
          ))}
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className={`inline-block h-2 w-2 rounded-full ${SWATCH.absent}`} />
            {`${STATUS_WORD.absent} `}<b className="num">{skill.absent}</b>
          </span>
        </p>
      </div>

      <div data-testid="growth-line">
        {g ? (
          <div className="flex items-center justify-between gap-4 border-y border-line py-3">
            <div>
              <p className="font-semibold">{`${g.to_pct > g.from_pct ? "Growth" : "Change"} since ${g.since_title}`}</p>
              <p className="text-sm text-ink-muted">{`The class average on the linked questions went from ${g.from_pct}% to ${g.to_pct}%.`}</p>
            </div>
            <Spark from={g.from_pct} to={g.to_pct} />
          </div>
        ) : (
          <p className="text-sm text-ink-muted">Assessment history only: no questions are linked as the same check for this skill yet.</p>
        )}
      </div>

      {error && (
        <section aria-labelledby="err-h" data-testid="common-error">
          <h2 id="err-h" className="mb-2 text-sm font-semibold text-ink-muted">Most common error</h2>
          <div className="panel flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{error.label}</p>
                <p className="text-sm text-ink-muted">
                  {`${error.count} ${error.count === 1 ? "student" : "students"}, question ${error.question_label}`}
                  {titles[error.test_id] ? ` on ${titles[error.test_id]}` : ""}
                </p>
              </div>
              <Link href={`/tests/${error.test_id}/analysis`} className="btn-quiet">See answers</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {error.example_crop_ids.slice(0, 3).map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c} src={`/api/crops/${c}.png`} alt={`Example ${i + 1}: answer crop, question ${error.question_label}`} className="max-h-28 max-w-full rounded-sm border border-line bg-surface" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="rev-h">
        <h2 id="rev-h" className="mb-2 text-sm font-semibold text-ink-muted">{`In review (${review.length})`}</h2>
        {targetPct === null && (
          <p>
            Set a target for this class to see who meets it.{" "}
            <Link href={`/classes/${classId}`} className="link">Set a target</Link>
          </p>
        )}
        {targetPct !== null && review.length === 0 && <p>No student is marked Review on this skill.</p>}
        <ul className="flex flex-col gap-1">
          {review.map((n) => (
            <li key={n.student_code} data-testid="review-student" className="flex flex-col">
              <div className="bar-row flex touch-min items-center justify-between gap-3 px-2">
                <span className="bar-fill" style={{ width: `${n.cell.score_pct ?? 0}%` }} />
                <Link href={`/classes/${classId}/students/${n.student_code}`} className="link">{n.name}</Link>
                <span className="num text-sm">{pct(n.cell.score_pct)}</span>
              </div>
              <details className="px-2">
                <summary className="inline-flex touch-min cursor-pointer items-center text-sm text-ink-muted">Show answers</summary>
                <ul className="flex flex-col gap-3 pb-3">
                  {n.answers.map((a) => (
                    <li key={a.question_id} className="flex flex-col gap-1">
                      <p className="text-sm">{`Question ${a.question_label}${titles[a.test_id] ? ` on ${titles[a.test_id]}` : ""}: ${a.points} of ${a.possible} points`}</p>
                      <div className="flex flex-wrap gap-3">
                        {a.crop_ids.map((c) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={c} src={`/api/crops/${c}.png`} alt={`Answer crop, question ${a.question_label}, ${n.name}`} className="max-h-28 max-w-full rounded-sm border border-line bg-surface" />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        {review.length > 0 && (
          <Link href={`${grid}&status=review`} className="btn">{`Make a small group of ${review.length}`}</Link>
        )}
        <Link href={grid} className="btn-quiet">Open student × skill grid</Link>
      </div>

      <details>
        <summary className="inline-flex touch-min cursor-pointer items-center text-sm text-ink-muted">{`Questions on this skill (${d.questions.length})`}</summary>
        <ul className="flex flex-col">
          {d.questions.map((q) => (
            <li key={q.question_id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line">
              <Link href={`/tests/${q.test_id}/analysis`} className="link">{`${q.question_label}${titles[q.test_id] ? `, ${titles[q.test_id]}` : ""}`}</Link>
              <span className="num text-sm">{`${q.earned} of ${q.possible} · ${pct(q.mean_pct)}`}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
