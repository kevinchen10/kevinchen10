import Link from "next/link";
import { STATUS_WORD, type Overview, type Shown } from "@/lib/dashboard";
import StatusBar, { Legend } from "./StatusBar";

const PARTS: { key: "met" | "developing" | "review" | "limited" | "none"; shown: Shown }[] = [
  { key: "met", shown: "met" },
  { key: "developing", shown: "developing" },
  { key: "review", shown: "review" },
  { key: "limited", shown: "limited" },
  { key: "none", shown: "none" },
];

export default function SkillOverview({ overview, classId, qs }: { overview: Overview; classId: string; qs: string }) {
  return (
    <section aria-labelledby="skills-h" className="flex flex-col gap-3">
      <h2 id="skills-h" className="text-lg font-semibold">Skills</h2>
      {!overview.target_set && (
        <p data-testid="no-target">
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
            <StatusBar s={s} />
            <p data-testid="skill-counts">
              {[...PARTS.map((p) => `${STATUS_WORD[p.shown]} ${s[p.key]}`), `${STATUS_WORD.absent} ${s.absent}`].join(" \u00b7 ")}
            </p>
            <p>{overview.target_set ? s.sentence : `${s.sufficient} students have enough evidence; ${s.absent} absent.`}</p>
            <p className="text-sm text-ink-muted">{`Out of ${s.roster} students. Absent: ${s.absent}.`}</p>
          </li>
        ))}
      </ul>
      <Legend />
    </section>
  );
}
