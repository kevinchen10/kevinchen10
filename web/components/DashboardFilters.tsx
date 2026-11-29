"use client";

import type { FilterState, TestRow } from "@/lib/dashboard";

/** Class, assessment, skill and date range. The class is the page; the others map to the API query. */
export default function DashboardFilters({
  value,
  onChange,
  tests,
  skills,
  className,
}: {
  value: FilterState;
  onChange: (f: FilterState) => void;
  tests: TestRow[];
  skills: { skill_id: string; name: string }[];
  className: string;
}) {
  return (
    <form className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
      <p className="sm:col-span-2 lg:col-span-4">
        <span className="text-ink-muted">Class: </span>
        <span className="font-medium">{className}</span>
      </p>
      <label className="flex flex-col gap-1">
        Assessment
        <select className="field" value={value.testIds} onChange={(e) => onChange({ ...value, testIds: e.target.value })}>
          <option value="">All assessments</option>
          {tests.map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Skill
        <select className="field" value={value.skillId} onChange={(e) => onChange({ ...value, skillId: e.target.value })}>
          <option value="">All skills</option>
          {skills.map((s) => (
            <option key={s.skill_id} value={s.skill_id}>{s.name}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        From
        <input type="date" className="field" value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} />
      </label>
      <label className="flex flex-col gap-1">
        To
        <input type="date" className="field" value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} />
      </label>
    </form>
  );
}
