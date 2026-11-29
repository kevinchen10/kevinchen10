"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use, useState } from "react";
import DashboardFilters from "@/components/DashboardFilters";
import SkillMatrix from "@/components/SkillMatrix";
import type { Schemas } from "@/lib/api";
import { filterFromParams, filterQuery, type FilterState, type Matrix, type Overview, type Shown, type TestRow } from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

type Cls = Schemas["ClassOut"];
const SHOWN: Shown[] = ["met", "developing", "review", "limited", "none", "absent"];

function Body({ id }: { id: string }) {
  const params = useSearchParams();
  const [f, setF] = useState<FilterState>(filterFromParams(params));
  const status = params.get("status") as Shown | null;
  const q = filterQuery(f);
  const cls = useLoad<Cls>(`/api/classes/${id}`, "Could not load the class");
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`, "Could not load the tests");
  const allSkills = useLoad<Overview>(`/api/classes/${id}/dashboard/skills`);
  const matrix = useLoad<Matrix>(`/api/classes/${id}/dashboard/matrix${q}`, "Could not load the grid");
  const approved = (tests.data ?? []).filter((t) => t.status === "approved");
  const failed = cls.error || tests.error || matrix.error;
  if (failed) return <p role="alert" className="text-danger">{failed}</p>;
  if (!cls.data || !matrix.data) return <p>Loading</p>;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href={`/classes/${id}/dashboard`} className="link text-sm text-ink-muted">Back to today</Link>
        <h1 className="text-xl font-semibold tracking-tight">Student × skill grid</h1>
        <p className="text-sm text-ink-muted">Find small groups. Pick a status to show only the students who have it.</p>
      </div>
      <DashboardFilters value={f} onChange={setF} tests={approved} skills={allSkills.data?.skills ?? []} className={cls.data.name} />
      <SkillMatrix key={q} matrix={matrix.data} classId={id} qs={q} initial={status && SHOWN.includes(status) ? status : "all"} />
    </div>
  );
}

export default function GridPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<p>Loading</p>}>
      <Body id={id} />
    </Suspense>
  );
}
