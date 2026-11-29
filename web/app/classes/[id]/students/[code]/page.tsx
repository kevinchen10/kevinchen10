"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use } from "react";
import StudentProfile from "@/components/StudentProfile";
import { filterFromParams, filterQuery, type StudentProfile as Profile, type TestRow } from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

function Body({ id, code }: { id: string; code: string }) {
  const f = filterFromParams(useSearchParams());
  const qs = filterQuery(f);
  const d = useLoad<Profile>(`/api/classes/${id}/dashboard/students/${code}${qs}`, "Could not load the student");
  const tests = useLoad<TestRow[]>(`/api/classes/${id}/tests`);
  if (d.error) return <p role="alert" className="text-danger">{d.error}</p>;
  if (!d.data) return <p>Loading</p>;
  const titles = Object.fromEntries((tests.data ?? []).map((t) => [t.id, t.title]));
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/classes/${id}/dashboard${qs}`} className="link">Back to the dashboard</Link>
        <h1 className="text-xl font-semibold">{d.data.name}</h1>
      </div>
      <StudentProfile p={d.data} classId={id} qs={qs} titles={titles} />
    </div>
  );
}

export default function StudentPage({ params }: { params: Promise<{ id: string; code: string }> }) {
  const { id, code } = use(params);
  return (
    <Suspense fallback={<p>Loading</p>}>
      <Body id={id} code={code} />
    </Suspense>
  );
}
