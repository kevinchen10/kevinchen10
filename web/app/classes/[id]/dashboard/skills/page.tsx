"use client";

import Link from "next/link";
import { use, useState } from "react";
import DashboardFilters from "@/components/DashboardFilters";
import ErrorPatterns from "@/components/ErrorPatterns";
import ProgressCharts from "@/components/ProgressCharts";
import SkillOverview from "@/components/SkillOverview";
import type { Schemas } from "@/lib/api";
import { filterQuery, NO_FILTER, type ErrorPattern, type FilterState, type Overview, type Progress, type TestRow } from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

type Cls = Schemas["ClassOut"];

/** All skills, with the filters, the error patterns, growth and a way to each test's question analysis. */
export default function AllSkills({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [f, setF] = useState<FilterState>(NO_FILTER);
  const q = filterQuery(f);
  const base = `/api/classes/${id}/dashboard`;
  const cls = useLoad<Cls>(`/api/classes/${id}`, "Could not load the class");
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`, "Could not load the tests");
  const allSkills = useLoad<Overview>(`${base}/skills`);
  const overview = useLoad<Overview>(`${base}/skills${q}`, "Could not load the skills");
  const errors = useLoad<ErrorPattern[]>(`${base}/errors${q}`, "Could not load the error patterns");
  const progress = useLoad<Progress>(`${base}/progress${q}`, "Could not load the progress charts");

  const testRows = tests.data ?? [];
  const approved = testRows.filter((t) => t.status === "approved");
  const titles = Object.fromEntries(testRows.map((t) => [t.id, t.title]));
  const failed = cls.error || tests.error || overview.error || errors.error || progress.error;
  if (failed) return <p role="alert" className="text-danger">{failed}</p>;
  if (!cls.data || !overview.data) return <p>Loading</p>;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href={`/classes/${id}/dashboard`} className="link text-sm text-ink-muted">Back to today</Link>
        <h1 className="text-xl font-semibold tracking-tight">All skills</h1>
        <p className="text-sm text-ink-muted">From a summary, to the evidence, to what to teach next. Only approved grades are used.</p>
        <Link href={`/classes/${id}/dashboard/grid${q}`} className="btn-quiet mt-3 w-fit">Open student × skill grid</Link>
      </div>
      <DashboardFilters value={f} onChange={setF} tests={approved} skills={allSkills.data?.skills ?? []} className={cls.data.name} />
      <SkillOverview overview={overview.data} classId={id} qs={q} />
      {errors.data && <ErrorPatterns patterns={errors.data} titles={titles} />}
      {progress.data && <ProgressCharts progress={progress.data} titles={titles} target={overview.data.target_set ? overview.data.meets_target_pct : null} />}
      <section aria-labelledby="qa-h" className="flex flex-col gap-3">
        <h2 id="qa-h" className="text-lg font-semibold">Question analysis</h2>
        {approved.length === 0 && <p>No approved tests yet.</p>}
        <ul className="flex flex-col">
          {approved.map((t) => (
            <li key={t.id}>
              <Link href={`/tests/${t.id}/analysis`} className="link">{`Question analysis: ${t.title}`}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
