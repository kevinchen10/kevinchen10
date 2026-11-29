import Link from "next/link";
import type { ErrorPattern } from "@/lib/dashboard";

export default function ErrorPatterns({ patterns, titles }: { patterns: ErrorPattern[]; titles: Record<string, string> }) {
  return (
    <section aria-labelledby="errors-h" className="flex flex-col gap-3">
      <h2 id="errors-h" className="text-lg font-semibold">Error patterns</h2>
      {patterns.length === 0 && <p>No named errors yet. Name an error group while reviewing a test to see it here.</p>}
      <ul className="flex flex-col gap-3">
        {patterns.map((p) => (
          <li key={`${p.label}-${p.question_id}`} data-testid="error-pattern" className="card flex flex-col gap-2">
            <h3 className="font-semibold">{p.label}</h3>
            <p>
              {`${p.count} ${p.count === 1 ? "student" : "students"}, question ${p.question_label}`}
              {titles[p.test_id] ? ` on ${titles[p.test_id]}` : ""}
            </p>
            <div className="flex flex-wrap gap-3">
              {p.example_crop_ids.slice(0, 3).map((id, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={id} src={`/api/crops/${id}.png`} alt={`Example ${i + 1}: answer crop, question ${p.question_label}`} className="max-w-full rounded-sm border border-line" />
              ))}
            </div>
            <Link href={`/tests/${p.test_id}/analysis`} className="link w-fit">Question analysis</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
