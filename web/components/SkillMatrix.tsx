"use client";

import Link from "next/link";
import { useState } from "react";
import { shownOf, STATUS_WORD, type Cell, type Matrix, type Shown } from "@/lib/dashboard";
import StatusLabel from "./StatusLabel";

const CHIPS: ("all" | Shown)[] = ["all", "met", "developing", "review", "limited", "none", "absent"];

function CellText({ c, shown }: { c: Cell; shown: Shown }) {
  const gray = shown === "limited" || shown === "none" || shown === "absent" || shown === "unrated";
  return (
    <span className="flex flex-col">
      <span className={gray ? "text-ink-muted" : "font-medium"}>
        {c.score_pct !== null && shown !== "none" && shown !== "absent" ? `${c.score_pct}%` : "—"}
      </span>
      <StatusLabel shown={shown} />
      {shown === "limited" && <span className="text-sm text-ink-muted">{`${c.items} ${c.items === 1 ? "item" : "items"}`}</span>}
    </span>
  );
}

export default function SkillMatrix({ matrix, classId, qs, initial = "all" }: { matrix: Matrix; classId: string; qs: string; initial?: "all" | Shown }) {
  const [chip, setChip] = useState<"all" | Shown>(initial);
  const shownOfCell = (code: string, skill: string) => shownOf(matrix.cells[code][skill]);
  const rows = matrix.students.filter((s) => chip === "all" || matrix.skills.some((k) => shownOfCell(s.student_code, k.skill_id) === chip));
  return (
    <section aria-labelledby="matrix-h" className="flex flex-col gap-3">
      <h2 id="matrix-h" className="text-lg font-semibold">Student by skill</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show only one status">
        {CHIPS.map((c) => {
          const n = c === "all" ? matrix.students.length : matrix.students.filter((s) => matrix.skills.some((k) => shownOfCell(s.student_code, k.skill_id) === c)).length;
          return (
            <button key={c} type="button" aria-pressed={chip === c} className={chip === c ? "btn" : "btn-quiet"} onClick={() => setChip(c)}>
              {`${c === "all" ? "All" : STATUS_WORD[c]} (${n})`}
            </button>
          );
        })}
      </div>
      <p role="status" className="text-ink-muted">
        {chip === "all" ? `${rows.length} students` : `${rows.length} students with at least one skill marked ${STATUS_WORD[chip]}. Matching cells have a heavy border.`}
      </p>
      <div className="overflow-x-auto border-y border-line" data-testid="skill-matrix">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 bg-page px-3 py-2 text-sm font-medium text-ink-muted">Student</th>
              {matrix.skills.map((k) => (
                <th key={k.skill_id} scope="col" className="px-3 py-2 align-bottom text-sm font-medium">
                  <Link href={`/classes/${classId}/dashboard/skills/${k.skill_id}${qs}`} className="link">{k.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.student_code} data-testid="matrix-row" className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-page px-3 py-2 font-normal">
                  <Link href={`/classes/${classId}/students/${s.student_code}${qs}`} className="link">{s.name}</Link>
                </th>
                {matrix.skills.map((k) => {
                  const c = matrix.cells[s.student_code][k.skill_id];
                  const shown = shownOf(c);
                  const hit = chip !== "all" && shown === chip;
                  return (
                    <td key={k.skill_id} className="p-0">
                      <Link
                        href={`/classes/${classId}/students/${s.student_code}${qs}`}
                        data-testid="matrix-cell"
                        aria-label={`${s.name}, ${k.name}: ${c.score_pct !== null && shown !== "none" && shown !== "absent" ? `${c.score_pct}%, ` : ""}${STATUS_WORD[shown]}`}
                        className={`touch-min block px-3 py-2 ${hit ? "border-2 border-ink" : "border-2 border-transparent"} ${shown === "limited" || shown === "none" || shown === "absent" ? "bg-muted" : ""}`}
                      >
                        <CellText c={c} shown={shown} />
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
