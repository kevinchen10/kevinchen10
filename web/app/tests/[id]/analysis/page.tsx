"use client";

import Link from "next/link";
import { use } from "react";
import QuestionAnalysis from "@/components/QuestionAnalysis";
import ScoreDistribution from "@/components/ScoreDistribution";
import type { Schemas } from "@/lib/api";
import type { Distribution, QuestionStat } from "@/lib/dashboard";
import { useLoad } from "@/lib/useLoad";

export default function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const test = useLoad<Schemas["TestOut"]>(`/api/tests/${id}`, "Could not load the test");
  const qs = useLoad<QuestionStat[]>(`/api/tests/${id}/dashboard/questions`, "Could not load the question analysis");
  const dist = useLoad<Distribution>(`/api/tests/${id}/dashboard/distribution`);
  const error = test.error || qs.error;
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!test.data || !qs.data) return <p>Loading</p>;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/classes/${test.data.class_id}/dashboard`} className="link">Back to the dashboard</Link>
        <h1 className="text-xl font-semibold">Question analysis</h1>
        <p className="text-ink-muted">{test.data.title}</p>
        <p className="text-ink-muted">Flagging a question marks it for your review. It does not change any grade.</p>
      </div>
      <QuestionAnalysis questions={qs.data} />
      {dist.data && <ScoreDistribution d={dist.data} title="Score distribution" />}
    </div>
  );
}
