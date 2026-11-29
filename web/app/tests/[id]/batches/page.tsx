"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";
import { batchStatusText } from "@/lib/status";

type TestRow = Schemas["TestOut"];
type Student = Schemas["RosterOut"];
type Counts = {
  pages?: number;
  copies?: number;
  flagged?: number;
  error?: string; // reading the scans failed
  grading_error?: string; // the last grading run failed
  grading_error_type?: string; // "GradingError": the key must change first
};
type BatchRow = { id: string; kind: string; status: string; counts: Counts | null; created_at: string };
type Detail = {
  id: string;
  status: string;
  counts: Counts | null;
  est_ai_requests: number;
  can_retry: boolean; // failed, or stuck while reading
  can_discard: boolean; // failed, or stuck for a day
  can_grade: boolean;
  flags: { page_id: string; page_index: number; flag: string; copy_code: string | null; page: number | null }[];
  missing: { copy_code: string; page: number }[];
  unscanned: { copy_code: string; student_code: string }[];
  unassigned: { copy_code: string }[];
};

const FLAG_TEXT: Record<string, string> = {
  missing_qr: "No QR code found",
  bad_alignment: "The page is not straight enough to read",
  wrong_test: "This page is from another test",
  wrong_version: "This page is from another version of the test",
  duplicate: "This page was scanned twice",
  duplicate_student: "Two copies belong to one student",
};

const WORKING = ["uploaded", "processing", "grading"];
const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function BatchesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<TestRow | null>(null);
  const [roster, setRoster] = useState<Student[]>([]);
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [assign, setAssign] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const loadDetail = useCallback(async (batchId: string) => {
    const d = await api.get<Detail>(`/api/batches/${batchId}`);
    setDetail(d);
    return d;
  }, []);

  const loadAll = useCallback(async () => {
    const t = await api.get<TestRow>(`/api/tests/${id}`);
    const [r, list] = await Promise.all([
      api.get<Student[]>(`/api/classes/${t.class_id}/roster`),
      api.get<BatchRow[]>(`/api/tests/${id}/batches`),
    ]);
    const students = list.filter((b) => b.kind === "students");
    setTest(t);
    setRoster(r);
    setBatches(students);
    return students;
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll()
      .then((list) => {
        if (list[0]) {
          setCurrent(list[0].id);
          return loadDetail(list[0].id);
        }
      })
      .catch((e) => setError(errText(e, "Could not load the scans")));
  }, [loadAll, loadDetail]);

  // Wait for a background job on the batch.
  const settle = useCallback(
    async (batchId: string) => {
      let d = await loadDetail(batchId);
      let i = 0;
      while (WORKING.includes(d.status)) {
        if (++i > 200) throw new Error("This is taking a long time. Check the batch again later.");
        await new Promise((r) => setTimeout(r, 1500));
        d = await loadDetail(batchId);
      }
      await loadAll();
      return d;
    },
    [loadDetail, loadAll],
  );

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    try {
      const b = await api.upload<{ id: string }>(`/api/tests/${id}/batches`, form);
      setCurrent(b.id);
      await settle(b.id);
    } catch (err) {
      setError(errText(err, "Could not upload the scans"));
    } finally {
      setBusy(false);
    }
  }

  async function act(fn: () => Promise<unknown>, fallback: string) {
    setError("");
    setBusy(true);
    try {
      await fn();
      if (current) await settle(current);
    } catch (err) {
      setError(err instanceof Error && !(err instanceof ApiError) ? err.message : errText(err, fallback));
    } finally {
      setBusy(false);
    }
  }

  const select = (batchId: string) => {
    setCurrent(batchId);
    setConfirmDiscard(false);
    loadDetail(batchId).catch((e) => setError(errText(e, "Could not load the batch")));
  };

  const nameOf = (code: string) => roster.find((s) => s.student_code === code)?.name ?? code;

  if (!test) return error ? <p role="alert" className="text-danger">{error}</p> : <p>Loading</p>;
  const open = test.status === "ready" || test.status === "grading";
  const counts = detail?.counts ?? {};
  const stuck = detail !== null && detail.can_retry && (detail.status === "processing" || detail.status === "uploaded");
  const keyProblem = counts.grading_error_type === "GradingError";
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/tests/${id}`} className="link">Test status</Link>
        <h1 className="text-xl font-semibold">Student scans: {test.title}</h1>
      </div>

      {!open && (
        <p role="status" className="card">
          The answer key is not ready, so student scans cannot be uploaded.{" "}
          <Link href={`/tests/${id}/key`} className="link">Go to the answer key</Link>
        </p>
      )}

      {open && (
        <form onSubmit={upload} className="card flex flex-col gap-3 sm:max-w-form">
          <h2 className="font-semibold">Upload scans</h2>
          <label className="flex flex-col gap-1">
            Student scans PDF
            <input name="file" type="file" accept="application/pdf,.pdf" required className="field py-2" />
          </label>
          <button type="submit" className="btn" disabled={busy}>
            Upload scans
          </button>
          {busy && <p role="status">Working</p>}
        </form>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}

      {batches.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Batches">
          {batches.map((b, i) => (
            <button key={b.id} type="button" className={b.id === current ? "btn" : "btn-quiet"} aria-pressed={b.id === current} onClick={() => select(b.id)}>
              Batch {batches.length - i}
              {b.status === "discarded" ? " (discarded)" : ""}
            </button>
          ))}
        </div>
      )}

      {detail && (
        <section className="flex flex-col gap-4" aria-label="Batch">
          <div className="card flex flex-col gap-2">
            <p data-testid="batch-status">Status: {batchStatusText(detail.status)}</p>
            <p>
              {counts.pages ?? 0} pages, {counts.copies ?? 0} copies, {counts.flagged ?? 0} pages to check.
            </p>
            {detail.status === "failed" && counts.error && (
              <p role="alert" data-testid="batch-error" className="text-danger">{counts.error}</p>
            )}
            {stuck && (
              <p role="alert" data-testid="batch-error" className="text-danger">
                Reading this batch is taking too long. Try again.
              </p>
            )}
            {counts.grading_error && detail.status !== "grading" && (
              <p role="alert" data-testid="grading-error" className="text-danger">
                {counts.grading_error}{" "}
                {keyProblem && <Link href={`/tests/${id}/key`} className="link">Change the key</Link>}
              </p>
            )}
            {(detail.can_retry || detail.can_discard) && (
              <div className="flex flex-wrap gap-2">
                {detail.can_retry && (
                  <button type="button" className="btn" disabled={busy} onClick={() => act(() => api.post(`/api/batches/${detail.id}/retry`), "Could not try again")}>
                    Try again
                  </button>
                )}
                {detail.can_discard && !confirmDiscard && (
                  <button type="button" className="btn-quiet" disabled={busy} onClick={() => setConfirmDiscard(true)}>
                    Discard this batch
                  </button>
                )}
              </div>
            )}
            {detail.can_discard && confirmDiscard && (
              <div role="group" aria-label="Confirm discard" data-testid="confirm-discard" className="flex flex-col gap-2 rounded-md border border-line p-3">
                <p>
                  Discard this batch? Scores that only this batch made are removed. To use these scans, upload them again as a new batch.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn"
                    disabled={busy}
                    onClick={() => {
                      setConfirmDiscard(false);
                      act(() => api.post(`/api/batches/${detail.id}/discard`), "Could not discard the batch");
                    }}
                  >
                    Yes, discard it
                  </button>
                  <button type="button" className="btn-quiet" disabled={busy} onClick={() => setConfirmDiscard(false)}>
                    Keep the batch
                  </button>
                </div>
              </div>
            )}
            <p data-testid="ai-estimate">
              Grading will use about {detail.est_ai_requests} AI requests. This is an estimate.
            </p>
            <button type="button" className="btn self-start" disabled={busy || !detail.can_grade} onClick={() => act(() => api.post(`/api/batches/${detail.id}/grade`), "Could not start grading")}>
              {detail.status === "graded" ? "Grade again" : "Grade"}
            </button>
            {detail.status === "graded" && <p className="text-ink-muted">Grading again runs grading once more on this batch. Check your review work afterward.</p>}
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">Page checks</h2>
            <div data-testid="page-checks" className="max-w-full overflow-x-auto rounded-md border border-line">
              {detail.flags.length === 0 && detail.missing.length === 0 ? (
                <p className="p-3">All pages passed the checks.</p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th scope="col" className="sticky left-0 bg-muted p-2">Scan page</th>
                      <th scope="col" className="p-2">Copy</th>
                      <th scope="col" className="p-2">Check</th>
                      <th scope="col" className="p-2">What to do</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.flags.map((f) => (
                      <tr key={f.page_id} className="border-t border-line">
                        <th scope="row" className="sticky left-0 bg-surface p-2 font-normal">{f.page_index + 1}</th>
                        <td className="p-2">{f.copy_code ?? "Unknown"}</td>
                        <td className="p-2">{FLAG_TEXT[f.flag] ?? f.flag}</td>
                        <td className="p-2">
                          <div className="flex gap-2">
                            {f.flag === "duplicate" && (
                              <button type="button" className="btn-quiet" disabled={busy || detail.status === "grading"} onClick={() => act(() => api.post(`/api/batches/${detail.id}/resolve-page`, { page_id: f.page_id, action: "use" }), "Could not use the page")}>
                                Use this page
                              </button>
                            )}
                            <button type="button" className="btn-quiet" disabled={busy || detail.status === "grading"} onClick={() => act(() => api.post(`/api/batches/${detail.id}/resolve-page`, { page_id: f.page_id, action: "ignore" }), "Could not ignore the page")}>
                              Ignore page
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {detail.missing.map((m) => (
                      <tr key={`${m.copy_code}-${m.page}`} className="border-t border-line">
                        <th scope="row" className="sticky left-0 bg-surface p-2 font-normal">None</th>
                        <td className="p-2">{m.copy_code}</td>
                        <td className="p-2">Page {m.page} of this copy is missing</td>
                        <td className="p-2">Scan it and upload it again</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {detail.unassigned.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">Copies with no student</h2>
              {detail.unassigned.map((u) => (
                <div key={u.copy_code} data-testid="unassigned" className="card flex flex-wrap items-center gap-2">
                  <span>Copy {u.copy_code}</span>
                  <select
                    aria-label="Student for this copy"
                    className="field flex-1"
                    value={assign[u.copy_code] ?? ""}
                    onChange={(e) => setAssign({ ...assign, [u.copy_code]: e.target.value })}
                  >
                    <option value="">Choose a student</option>
                    {roster.map((s) => (
                      <option key={s.student_code} value={s.student_code}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || !assign[u.copy_code]}
                    onClick={() => act(() => api.post(`/api/batches/${detail.id}/assign`, { copy_code: u.copy_code, student_code: assign[u.copy_code] }), "Could not assign the copy")}
                  >
                    Assign copy
                  </button>
                </div>
              ))}
            </div>
          )}

          {detail.unscanned.length > 0 && (
            <div data-testid="unscanned" className="card">
              <h2 className="font-semibold">Not scanned yet</h2>
              <p>{detail.unscanned.map((u) => nameOf(u.student_code)).join(", ")}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
