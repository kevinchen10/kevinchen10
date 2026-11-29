import type { Progress } from "@/lib/dashboard";

const W = 360;
const H = 190;
const L = 34;
const R = 12;
const T = 12;
const B = 30;

// Series are told apart by color token, marker shape and the legend text, never by color alone.
const LINE = ["stroke-accent", "stroke-ink-muted", "stroke-flag"];
const FILL = ["fill-accent", "fill-ink-muted", "fill-flag"];
const SHAPE = ["circle", "square", "diamond"];

function Marker({ i, x, y }: { i: number; x: number; y: number }) {
  const kind = SHAPE[i % SHAPE.length];
  const cls = `${FILL[i % FILL.length]} stroke-surface`;
  if (kind === "circle") return <circle cx={x} cy={y} r={5} className={cls} strokeWidth={2} />;
  if (kind === "square") return <rect x={x - 5} y={y - 5} width={10} height={10} className={cls} strokeWidth={2} />;
  return <path d={`M${x} ${y - 7} L${x + 7} ${y} L${x} ${y + 7} L${x - 7} ${y} Z`} className={cls} strokeWidth={2} />;
}

const short = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default function ProgressCharts({ progress, titles, target }: { progress: Progress; titles: Record<string, string>; target: number | null }) {
  const withSeries = progress.skills.filter((s) => s.series.length > 0);
  const comparable = withSeries.length > 0;
  return (
    <section aria-labelledby="growth-h" className="flex flex-col gap-3">
      <h2 id="growth-h" className="text-lg font-semibold">{comparable ? "Growth" : "Assessment history"}</h2>
      <p className="text-ink-muted">
        {comparable
          ? "Each line follows the same check across tests, so the questions are comparable. Each point is the class average on those questions."
          : "No questions are linked as the same check yet, so there is no growth to show. Link questions in the test template to compare tests."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {withSeries.map((s) => {
          const dates = Array.from(new Set(s.series.flatMap((g) => g.points.map((p) => p.date)))).sort();
          const x = (d: string) => (dates.length === 1 ? (L + W - R) / 2 : L + ((W - L - R) * dates.indexOf(d)) / (dates.length - 1));
          const y = (v: number) => T + ((H - T - B) * (100 - v)) / 100;
          return (
            <figure key={s.skill_id} data-testid="progress-chart" className="card flex flex-col gap-2">
              <figcaption className="font-medium">{s.name}</figcaption>
              <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${s.name}: ${s.series.map((g) => `check ${g.group_label} ${g.points.map((p) => `${p.mean_pct}%`).join(" then ")}`).join("; ")}`} className="w-full">
                {[0, 50, 100].map((v) => (
                  <g key={v}>
                    <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-line" strokeWidth={1} />
                    <text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-ink-muted" fontSize={11}>{`${v}%`}</text>
                  </g>
                ))}
                {target !== null && (
                  <g>
                    <line x1={L} x2={W - R} y1={y(target)} y2={y(target)} className="stroke-ink-muted" strokeWidth={1} strokeDasharray="4 3" />
                  </g>
                )}
                {dates.map((d) => (
                  <text key={d} x={x(d)} y={H - 10} textAnchor="middle" className="fill-ink-muted" fontSize={11}>{short(d)}</text>
                ))}
                {s.series.map((g, i) => (
                  <g key={g.group_key}>
                    <polyline
                      fill="none"
                      strokeWidth={2}
                      className={LINE[i % LINE.length]}
                      points={g.points.filter((p) => p.mean_pct !== null).map((p) => `${x(p.date)},${y(p.mean_pct as number)}`).join(" ")}
                    />
                    {g.points.filter((p) => p.mean_pct !== null).map((p) => (
                      <Marker key={p.test_id} i={i} x={x(p.date)} y={y(p.mean_pct as number)} />
                    ))}
                  </g>
                ))}
              </svg>
              <ul className="flex flex-col gap-1 text-sm">
                {s.series.map((g, i) => (
                  <li key={g.group_key}>
                    {`${SHAPE[i % SHAPE.length][0].toUpperCase()}${SHAPE[i % SHAPE.length].slice(1)} marker: question ${g.group_label}`}
                  </li>
                ))}
                {target !== null && <li className="text-ink-muted">{`Dashed line: target ${target}%`}</li>}
              </ul>
              <details>
                <summary className="touch-min inline-flex cursor-pointer items-center">Show as table</summary>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr><th className="pr-3">Question</th><th className="pr-3">Test</th><th className="pr-3">Date</th><th className="pr-3">Average</th><th>Students</th></tr>
                    </thead>
                    <tbody>
                      {s.series.flatMap((g) =>
                        g.points.map((p) => (
                          <tr key={`${g.group_key}-${p.test_id}`}>
                            <td className="pr-3">{g.group_label}</td>
                            <td className="pr-3">{titles[p.test_id] ?? ""}</td>
                            <td className="pr-3">{p.date}</td>
                            <td className="pr-3">{p.mean_pct === null ? "" : `${p.mean_pct}%`}</td>
                            <td>{p.n}</td>
                          </tr>
                        )),
                      )}
                    </tbody>
                  </table>
                </div>
              </details>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
