import type { Distribution } from "@/lib/dashboard";

const W = 360;
const H = 120;
const L = 8;
const R = 8;
const T = 16;
const B = 22;

/** Small histogram of total scores in percent, with median and quartiles as text and as lines. */
export default function ScoreDistribution({ d, title }: { d: Distribution; title: string }) {
  const max = Math.max(1, ...d.bins.map((b) => b.count));
  const bw = (W - L - R) / Math.max(1, d.bins.length);
  const xAt = (pct: number) => L + ((W - L - R) * pct) / 100;
  const marks: { key: string; v: number | null; label: string }[] = [
    { key: "q1", v: d.q1, label: "Q1" },
    { key: "median", v: d.median, label: "Median" },
    { key: "q3", v: d.q3, label: "Q3" },
  ];
  return (
    <figure data-testid="distribution" className="card flex max-w-form flex-col gap-2">
      <figcaption className="font-medium">{title}</figcaption>
      {d.n === 0 ? (
        <p>No scores yet.</p>
      ) : (
        <>
          <p>
            {`${d.n} students. `}
            {d.median !== null && `Median ${d.median}%. `}
            {d.q1 !== null && d.q3 !== null && `Quartiles ${d.q1}% and ${d.q3}%.`}
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Histogram of total scores. ${d.bins.map((b) => `${b.from} to ${b.to} percent: ${b.count}`).join("; ")}`}
            className="w-full"
          >
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} className="stroke-line" strokeWidth={1} />
            {d.bins.map((b, i) => {
              const h = ((H - T - B) * b.count) / max;
              return (
                <g key={b.from}>
                  <rect x={L + i * bw + 1} y={H - B - h} width={bw - 2} height={h} rx={2} className="fill-accent" />
                  {b.count > 0 && (
                    <text x={L + i * bw + bw / 2} y={H - B - h - 3} textAnchor="middle" fontSize={10} className="fill-ink">{b.count}</text>
                  )}
                </g>
              );
            })}
            {[0, 50, 100].map((v) => (
              <text key={v} x={xAt(v)} y={H - 6} textAnchor={v === 0 ? "start" : v === 100 ? "end" : "middle"} fontSize={10} className="fill-ink-muted">{`${v}%`}</text>
            ))}
            {marks.filter((m) => m.v !== null).map((m) => (
              <line key={m.key} x1={xAt(m.v as number)} x2={xAt(m.v as number)} y1={T - 4} y2={H - B} className="stroke-ink" strokeWidth={m.key === "median" ? 2 : 1} strokeDasharray={m.key === "median" ? undefined : "3 3"} />
            ))}
          </svg>
          <p className="text-sm text-ink-muted">Solid line: median. Dashed lines: quartiles.</p>
          {d.students_with_missing > 0 && (
            <p className="text-sm text-ink-muted">{`${d.students_with_missing} students have an answer with no score yet. Those answers are left out, not counted as zero.`}</p>
          )}
          <details>
            <summary className="touch-min inline-flex cursor-pointer items-center">Show as table</summary>
            <table className="w-full text-left text-sm">
              <thead><tr><th>Score</th><th>Students</th></tr></thead>
              <tbody>
                {d.bins.map((b) => (
                  <tr key={b.from}><td>{`${b.from}% to ${b.to}%`}</td><td>{b.count}</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </figure>
  );
}
