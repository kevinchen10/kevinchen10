"use client";

import Link from "next/link";
import { markExported, type Need } from "@/lib/today";

function Row({ n, onExport }: { n: Need; onExport: (id: string) => void }) {
  let title = "";
  let sub = n.test_title;
  let action: React.ReactNode;
  const count = n.count ?? 0;
  if (n.kind === "review") {
    title = `${count} ${count === 1 ? "answer waits" : "answers wait"} for review`;
    action = <Link href={`/tests/${n.test_id}/review`} className="btn">Review</Link>;
  } else if (n.kind === "batch") {
    title = "A scan batch needs attention";
    action = <Link href={`/tests/${n.test_id}/batches`} className="btn">Open scans</Link>;
  } else if (n.kind === "key") {
    title = `The answer key for ${n.test_title} needs you`;
    sub = "Check it, then mark it ready.";
    action = <Link href={`/tests/${n.test_id}/key`} className="btn">Open key</Link>;
  } else {
    title = `${n.test_title} is approved`;
    sub = "The gradebook CSV is ready";
    action = (
      <a
        href={`/api/tests/${n.test_id}/export.csv`}
        download
        className="btn-quiet"
        onClick={() => onExport(n.test_id)}
      >
        Export
      </a>
    );
  }
  return (
    <li data-testid="need-row" className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-line py-3">
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-ink-muted">{sub}</p>
      </div>
      {action}
    </li>
  );
}

/** The rows that need the teacher. The caller has already left out what is done. */
export default function NeedsYou({ needs, onExport }: { needs: Need[]; onExport: (id: string) => void }) {
  return (
    <section aria-labelledby="needs-h">
      <h2 id="needs-h" className="mb-2 text-sm font-semibold text-ink-muted">Needs you</h2>
      <ul className="border-t border-line">
        {needs.map((n) => (
          <Row key={`${n.kind}-${n.test_id}`} n={n} onExport={(id) => { markExported(id); onExport(id); }} />
        ))}
      </ul>
    </section>
  );
}
