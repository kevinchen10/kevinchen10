"use client";

import Link from "next/link";
import { use, useState } from "react";
import DashboardFilters from "@/components/DashboardFilters";
import ErrorPatterns from "@/components/ErrorPatterns";
import ProgressCharts from "@/components/ProgressCharts";
import ScoreDistribution from "@/components/ScoreDistribution";
import SkillMatrix from "@/components/SkillMatrix";
import SkillOverview from "@/components/SkillOverview";
import type { Schemas } from "@/lib/api";
import {
  filterQuery,
  NO_FILTER,
  type Distribution,
  type ErrorPattern,
  type FilterState,
  type Matrix,
  type Overview,
  type Progress,
  type TestRow,
} from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

type Cls = Schemas["ClassOut"];

function Distributions({ tests, testIds }: { tests: TestRow[]; testIds: string }) {
  // The Assessment filter decides which tests can be shown here.
  const approved = tests.filter((t) => t.status === "approved" && (!testIds || testIds.split(",").includes(t.id)));
  const latest = [...approved].sort((a, b) => (b.given_on ?? "").localeCompare(a.given_on ?? ""))[0];
  const [pick, setPick] = useState("");
  const id = approved.some((t) => t.id === pick) ? pick : latest?.id || "";
  const { data, error, loading } = useLoad<Distribution>(id ? `/api/tests/${id}/dashboard/distribution` : null);
  return (
    <section aria-labelledby="dist-h" className="flex flex-col gap-3">
      <h2 id="dist-h" className="text-lg font-semibold">Score distribution</h2>
      {approved.length === 0 && <p>No approved tests yet.</p>}
      {approved.length > 0 && (
        <label className="flex max-w-form flex-col gap-1">
          Test
          <select className="field" value={id} onChange={(e) => setPick(e.target.value)}>
            {approved.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </label>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
      {data && !loading && <ScoreDistribution d={data} title={approved.find((t) => t.id === id)?.title ?? ""} />}
    </section>
  );
}

export default function ClassDashboard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [f, setF] = useState<FilterState>(NO_FILTER);
  const q = filterQuery(f);
  const base = `/api/classes/${id}/dashboard`;
  const cls = useLoad<Cls>(`/api/classes/${id}`, "Could not load the class");
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`, "Could not load the tests");
  const allSkills = useLoad<Overview>(`${base}/skills`);
  const overview = useLoad<Overview>(`${base}/skills${q}`, "Could not load the skills");
  const matrix = useLoad<Matrix>(`${base}/matrix${q}`, "Could not load the matrix");
  const errors = useLoad<ErrorPattern[]>(`${base}/errors${q}`, "Could not load the error patterns");
  const progress = useLoad<Progress>(`${base}/progress${q}`, "Could not load the progress charts");

  const testRows = tests.data ?? [];
  const approved = testRows.filter((t) => t.status === "approved");
  const titles = Object.fromEntries(testRows.map((t) => [t.id, t.title]));
  const failed = cls.error || tests.error || overview.error || matrix.error || errors.error || progress.error;
  if (failed) return <p role="alert" className="text-danger">{failed}</p>;
  if (!cls.data || !overview.data) return <p>Loading</p>;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href={`/classes/${id}`} className="link">Back to the class</Link>
        <h1 className="text-xl font-semibold">Class dashboard</h1>
        <p className="text-ink-muted">From a summary, to the evidence, to what to teach next. Only approved grades are used.</p>
      </div>
      <DashboardFilters value={f} onChange={setF} tests={approved} skills={allSkills.data?.skills ?? []} className={cls.data.name} />
      <SkillOverview overview={overview.data} classId={id} qs={q} />
      {matrix.data && <SkillMatrix key={q} matrix={matrix.data} classId={id} qs={q} />}
      {errors.data && <ErrorPatterns patterns={errors.data} titles={titles} />}
      {progress.data && <ProgressCharts progress={progress.data} titles={titles} target={overview.data.target_set ? overview.data.meets_target_pct : null} />}
      <section aria-labelledby="qa-h" className="flex flex-col gap-3">
        <h2 id="qa-h" className="text-lg font-semibold">Question analysis</h2>
        {approved.length === 0 && <p>No approved tests yet.</p>}
        <ul className="flex flex-col gap-2">
          {approved.map((t) => (
            <li key={t.id}>
              <Link href={`/tests/${t.id}/analysis`} className="link">{`Question analysis: ${t.title}`}</Link>
            </li>
          ))}
        </ul>
      </section>
      <Distributions tests={testRows} testIds={f.testIds} />
    </div>
  );
}
