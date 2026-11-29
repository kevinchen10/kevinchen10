"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import UploadTest from "@/components/UploadTest";
import { api, ApiError, type Schemas } from "@/lib/api";
import { testStatusText } from "@/lib/status";

type Cls = Schemas["ClassOut"];
type Student = Schemas["RosterOut"];
type TestRow = Schemas["TestOut"];

const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

function Roster({ classId }: { classId: string }) {
  const [rows, setRows] = useState<Student[] | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await api.get<Student[]>(`/api/classes/${classId}/roster`));
    } catch (e) {
      setError(errText(e, "Could not load the roster"));
    }
  }, [classId]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    setMsg("");
    try {
      const r = await api.upload<Schemas["RosterImportOut"]>(`/api/classes/${classId}/roster`, new FormData(form));
      setMsg(`${r.added} student${r.added === 1 ? "" : "s"} added.`);
      form.reset();
      await load();
    } catch (err) {
      setError(errText(err, "Could not import the roster"));
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="roster-h">
      <h2 id="roster-h" className="text-lg font-semibold">Roster</h2>
      <form onSubmit={upload} className="card flex flex-col gap-3 sm:max-w-form">
        <label className="flex flex-col gap-1">
          Roster file (CSV with a &quot;name&quot; column)
          <input name="file" type="file" accept=".csv,text/csv" required className="field py-2" />
        </label>
        <button type="submit" className="btn">Import roster</button>
      </form>
      {msg && <p role="status">{msg}</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
      {rows && rows.length === 0 && <p>No students yet.</p>}
      {rows && rows.length > 0 && (
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left" data-testid="roster-table">
            <thead className="bg-muted">
              <tr>
                <th className="sticky left-0 bg-muted px-3 py-2">Name</th>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.student_code} className="border-t border-line">
                  <td className="sticky left-0 bg-surface px-3 py-2">{s.name}</td>
                  <td className="px-3 py-2 font-mono" data-testid="student-code">{s.student_code}</td>
                  <td className="px-3 py-2">{s.external_id ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Target({ cls, onSaved }: { cls: Cls; onSaved: (c: Cls) => void }) {
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get("pct") ?? "").trim();
    setMsg("");
    setError("");
    try {
      const saved = await api.patch<Cls>(`/api/classes/${cls.id}`, { meets_target_pct: raw === "" ? null : Number(raw) });
      onSaved(saved);
      setMsg(raw === "" ? "Target cleared." : "Target saved.");
    } catch (err) {
      setError(errText(err, "Could not save the target"));
    }
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="target-h">
      <h2 id="target-h" className="text-lg font-semibold">Target</h2>
      <form onSubmit={save} className="card flex flex-col gap-3 sm:max-w-form">
        <label className="flex flex-col gap-1">
          A student meets the target at this percent of points
          <input name="pct" type="number" min={0} max={100} step="any" inputMode="decimal" defaultValue={cls.meets_target_pct ?? ""} className="field" />
        </label>
        <p className="text-sm text-ink-muted">Leave empty for no target.</p>
        <button type="submit" className="btn">Save target</button>
        {msg && <p role="status">{msg}</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}
      </form>
    </section>
  );
}

function Tests({ classId }: { classId: string }) {
  const [tests, setTests] = useState<TestRow[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get<TestRow[]>(`/api/classes/${classId}/tests`)
      .then(setTests)
      .catch((e) => setError(errText(e, "Could not load tests")));
  }, [classId]);
  return (
    <section className="flex flex-col gap-3" aria-labelledby="tests-h">
      <h2 id="tests-h" className="text-lg font-semibold">Tests</h2>
      {error && <p role="alert" className="text-danger">{error}</p>}
      {tests && tests.length === 0 && <p>No tests yet.</p>}
      <ul className="flex flex-col gap-2" data-testid="test-list">
        {tests?.map((t) => (
          <li key={t.id}>
            <Link href={`/tests/${t.id}`} className="card flex touch-min flex-col">
              <span className="font-medium">{t.title}</span>
              <span className="text-sm text-ink-muted">
                Version {t.version}. {testStatusText(t.status)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <UploadTest classId={classId} />
    </section>
  );
}

export default function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [cls, setCls] = useState<Cls | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get<Cls>(`/api/classes/${id}`)
      .then(setCls)
      .catch((e) => setError(errText(e, "Could not load the class")));
  }, [id]);

  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!cls) return <p>Loading</p>;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/" className="link">All classes</Link>
        <h1 className="text-xl font-semibold">{cls.name}</h1>
        <p className="text-ink-muted">{cls.subject}</p>
        <Link href={`/classes/${id}/dashboard`} className="btn mt-2 w-fit">Class dashboard</Link>
      </div>
      <Tests classId={id} />
      <Roster classId={id} />
      <Target cls={cls} onSaved={setCls} />
    </div>
  );
}
