"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import NeedsYou from "@/components/NeedsYou";
import StatusBar, { Legend } from "@/components/StatusBar";
import type { Overview } from "@/lib/dashboard";
import { comparison, MAX_NEEDS, MAX_SKILLS, todayLine, type Today } from "@/lib/today";
import { useLoad } from "@/lib/useLoad";

const dateText = () => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

/** The class home: what needs you, and one number for each skill. Everything else is one click down. */
export default function ClassToday({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const today = useLoad<Today>(`/api/classes/${id}/today`, "Could not load the class");
  const skills = useLoad<Overview>(`/api/classes/${id}/dashboard/skills`, "Could not load the skills");
  // The server records the first download. Until the next load, hide the row at once.
  const [exported, setExported] = useState<string[]>([]);
  const [date, setDate] = useState("");
  useEffect(() => {
    // The clock is the browser's, so the date is set after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(dateText());
  }, []);

  const failed = today.error || skills.error;
  if (failed) return <p role="alert" className="text-danger">{failed}</p>;
  if (!today.data || !skills.data) return <p>Loading</p>;

  const needs = today.data.needs.filter((n) => !(n.kind === "export" && exported.includes(n.test_id)));
  const shown = needs.slice(0, MAX_NEEDS);
  const notes = Object.fromEntries(today.data.skills.map((n) => [n.skill_id, n]));
  const list = skills.data.skills;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href={`/classes/${id}`} className="link text-sm text-ink-muted">{today.data.class_name}</Link>
        <h1 className="text-xl font-semibold tracking-tight">{date || "Today"}</h1>
        <p data-testid="today-line" className="mt-1 text-sm text-ink-muted">{todayLine(needs.length)}</p>
      </div>

      {shown.length > 0 && <NeedsYou needs={shown} onExport={(t) => setExported((e) => [...e, t])} />}
      {needs.length > shown.length && (
        <p data-testid="more-needs" className="-mt-4 text-sm text-ink-muted">
          {`And ${needs.length - shown.length} more. `}
          <Link href={`/classes/${id}`} className="link">Open the class to see its tests</Link>
        </p>
      )}

      <section aria-labelledby="skills-h">
        <h2 id="skills-h" className="mb-2 text-sm font-semibold text-ink-muted">Met the target, by skill</h2>
        {list.length === 0 && skills.data.target_set && <p>No approved results yet. Approve a test to see skills.</p>}
        {!skills.data.target_set && (
          <p data-testid="no-target">
            Set a target for this class to see who meets it.{" "}
            <Link href={`/classes/${id}`} className="link">Set a target</Link>
          </p>
        )}
        {list.length > 0 && skills.data.target_set && (
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-3">
            {list.slice(0, MAX_SKILLS).map((s) => {
              const c = comparison(notes[s.skill_id]);
              return (
                <li key={s.skill_id}>
                  <Link href={`/classes/${id}/dashboard/skills/${s.skill_id}`} data-testid="skill-kpi" className="flex touch-min flex-col gap-1">
                    <span className="text-sm text-ink-muted">{s.name}</span>
                    <span data-testid="skill-number" className="num text-xl font-semibold tracking-tight">{`${s.met}/${s.sufficient}`}</span>
                    <span className="text-xs text-ink-muted">
                      {c.words === null ? (
                        c.history
                      ) : (
                        <b className="font-semibold text-ink">
                          {c.arrow && <span className={c.up ? "text-status-met" : "text-ink"}>{c.arrow} </span>}
                          {c.words}
                        </b>
                      )}
                    </span>
                    <StatusBar s={s} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <Legend />
          {list.length > 0 && (
            <Link href={`/classes/${id}/dashboard/skills`} className="link w-fit text-sm">{`All skills (${list.length})`}</Link>
          )}
        </div>
      </section>
    </div>
  );
}
