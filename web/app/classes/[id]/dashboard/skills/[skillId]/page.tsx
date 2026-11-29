"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use } from "react";
import SkillProfile from "@/components/SkillProfile";
import { filterFromParams, filterQuery, type Drilldown, type TestRow } from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

function Body({ id, skillId }: { id: string; skillId: string }) {
  const f = filterFromParams(useSearchParams());
  const qs = filterQuery(f);
  const d = useLoad<Drilldown>(`/api/classes/${id}/dashboard/skills/${skillId}${filterQuery(f, false)}`, "Could not load the skill");
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`);
  if (d.error) return <p role="alert" className="text-danger">{d.error}</p>;
  if (!d.data) return <p>Loading</p>;
  const titles = Object.fromEntries((tests.data ?? []).map((t) => [t.id, t.title]));
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/classes/${id}/dashboard${qs}`} className="link">Back to the dashboard</Link>
        <h1 className="text-xl font-semibold">{d.data.name ?? "Skill"}</h1>
      </div>
      <SkillProfile d={d.data} classId={id} qs={qs} titles={titles} />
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
