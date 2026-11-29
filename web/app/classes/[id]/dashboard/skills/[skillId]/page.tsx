"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use } from "react";
import SkillDetail from "@/components/SkillDetail";
import { filterFromParams, filterQuery, type Drilldown, type ErrorPattern, type Overview, type TestRow } from "@/lib/dashboard";
import type { Today } from "@/lib/today";
import { useLoad } from "@/lib/useLoad";

function Body({ id, skillId }: { id: string; skillId: string }) {
  const f = filterFromParams(useSearchParams());
  const base = `/api/classes/${id}/dashboard`;
  const overview = useLoad<Overview>(`${base}/skills${filterQuery({ ...f, skillId: "" })}`, "Could not load the skill");
  const d = useLoad<Drilldown>(`${base}/skills/${skillId}${filterQuery(f, false)}`, "Could not load the skill");
  const errors = useLoad<ErrorPattern[]>(`${base}/errors${filterQuery({ ...f, skillId })}`);
  const today = useLoad<Today>(`/api/classes/${id}/today`);
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`);
  const failed = overview.error || d.error || today.error;
  if (failed) return <p role="alert" className="text-danger">{failed}</p>;
  if (!overview.data || !d.data || !today.data) return <p>Loading</p>;
  const skill = overview.data.skills.find((s) => s.skill_id === skillId);
  if (!skill) return <p role="alert" className="text-danger">This skill has no approved results yet.</p>;
  const titles = Object.fromEntries((tests.data ?? []).map((t) => [t.id, t.title]));
  const worst = [...(errors.data ?? [])].sort((a, b) => b.count - a.count)[0];
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/classes/${id}/dashboard`} className="link text-sm text-ink-muted">{`← ${today.data.class_name}`}</Link>
        <h1 className="text-xl font-semibold tracking-tight">{skill.name}</h1>
      </div>
      <SkillDetail
        classId={id}
        skill={skill}
        d={d.data}
        note={today.data.skills.find((n) => n.skill_id === skillId)}
        error={worst}
        titles={titles}
        targetPct={overview.data.target_set ? overview.data.meets_target_pct : null}
      />
    </div>
  );
}

export default function SkillPage({ params }: { params: Promise<{ id: string; skillId: string }> }) {
  const { id, skillId } = use(params);
  return (
    <Suspense fallback={<p>Loading</p>}>
      <Body id={id} skillId={skillId} />
    </Suspense>
  );
}
