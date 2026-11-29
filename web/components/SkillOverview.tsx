import Link from "next/link";
import { STATUS_WORD, SWATCH, type Overview, type Shown, type SkillSummary } from "@/lib/dashboard";
import StatusLabel from "./StatusLabel";

const PARTS: { key: "met" | "developing" | "review" | "limited" | "none"; shown: Shown }[] = [
  { key: "met", shown: "met" },
  { key: "developing", shown: "developing" },
  { key: "review", shown: "review" },
  { key: "limited", shown: "limited" },
  { key: "none", shown: "none" },
];

/** One horizontal stacked bar. The segments have a 2 px gap; the accessible name carries every count. */
function Bar({ s }: { s: SkillSummary }) {
  const total = PARTS.reduce((n, p) => n + s[p.key], 0);
  const name = `${PARTS.map((p) => `${STATUS_WORD[p.shown]} ${s[p.key]}`).join(", ")}, Absent ${s.absent}`;
  return (
    <div role="img" aria-label={name} className="flex h-4 w-full gap-0.5 overflow-hidden rounded-sm bg-muted">
      {total === 0 && <span className="w-full" />}
      {PARTS.filter((p) => s[p.key] > 0).map((p) => (
        <span key={p.key} className={`h-full ${SWATCH[p.shown]}`} style={{ flexGrow: s[p.key], flexBasis: 0 }} />
      ))}
    </div>
  );
}

export default function SkillOverview({ overview, classId, qs }: { overview: Overview; classId: string; qs: string }) {
  return (
    <section aria-labelledby="skills-h" className="flex flex-col gap-3">
      <h2 id="skills-h" className="text-lg font-semibold">Skills</h2>
      {!overview.target_set && (
        <p className="card" data-testid="no-target">
          Set a target for this class to see who meets it.{" "}
          <Link href={`/classes/${classId}`} className="link">Set a target</Link>
        </p>
      )}
      {overview.skills.length === 0 && <p>No approved results yet. Approve a test to see skills.</p>}
      <ul className="flex flex-col gap-3">
        {overview.skills.map((s) => (
          <li key={s.skill_id} data-testid="skill-row" className="card flex flex-col gap-2">
            <Link href={`/classes/${classId}/dashboard/skills/${s.skill_id}${qs}`} className="link w-fit font-medium">
              {s.name}
            </Link>
            <Bar s={s} />
            <p data-testid="skill-counts">
              {[...PARTS.map((p) => `${STATUS_WORD[p.shown]} ${s[p.key]}`), `${STATUS_WORD.absent} ${s.absent}`].join(" \u00b7 ")}
            </p>
            <p>{overview.target_set ? s.sentence : `${s.sufficient} students have enough evidence; ${s.absent} absent.`}</p>
            <p className="text-sm text-ink-muted">{`Out of ${s.roster} students. Absent: ${s.absent}.`}</p>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Key">
        {PARTS.map((p) => (
          <li key={p.key}><StatusLabel shown={p.shown} /></li>
        ))}
      </ul>
    </section>
  );
}
