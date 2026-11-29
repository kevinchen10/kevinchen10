"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";

type Batch = { id: string; kind: string; status: string };
type Approval = { missing_answers: number | null; missing_pages: number | null };

/** Approve a test when every batch is graded and every answer is final. Export comes after. */
export default function ApprovePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<Schemas["TestOut"] | null>(null);
  const [open, setOpen] = useState(0);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [missing, setMissing] = useState<Approval | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    const [t, r, b] = await Promise.all([
      api.get<Schemas["TestOut"]>(`/api/tests/${id}`),
      api.get<{ groups: { items: unknown[] }[] }>(`/api/tests/${id}/review`),
      api.get<Batch[]>(`/api/tests/${id}/batches`),
    ]);
    setTest(t);
    setOpen(r.groups.reduce((n, g) => n + g.items.length, 0));
    setBatches(b.filter((x) => x.kind === "students" && x.status !== "discarded"));
    if (t.status === "approved") {
      // A read. If it fails, the download link still shows.
      try {
        setMissing(await api.get<Approval>(`/api/tests/${id}/approval`));
      } catch {
        setMissing(null);
      }
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load().catch((e) => setLoadError(e instanceof ApiError ? e.message : "Could not load the test"));
  }, [load]);

  async function approve() {
    setBusy(true);
    setError("");
    try {
      setMissing(await api.post<Approval>(`/api/tests/${id}/approve`));
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not approve. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loadError) return <p role="alert" className="text-danger">{loadError}</p>;
  if (!test) return <p>Loading</p>;
  const approved = test.status === "approved";
  const notGraded = batches.filter((b) => b.status !== "graded").length;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/tests/${id}/review`} className="link">Back to review</Link>
        <h1 className="text-xl font-semibold">Approve and export</h1>
        <p className="text-ink-muted">{test.title}</p>
      </div>

      <ul className="card flex flex-col gap-2" data-testid="checks">
        <li data-testid="open-count">
          {open === 0 ? "No review items are open." : `${open} review ${open === 1 ? "item" : "items"} still open.`}{" "}
          {open > 0 && !approved && <Link href={`/tests/${id}/review`} className="link">Open the review</Link>}
        </li>
        <li data-testid="batch-count">
          {batches.length === 0
            ? "No student scans are graded yet."
            : notGraded === 0
              ? `All ${batches.length} scan ${batches.length === 1 ? "batch is" : "batches are"} graded.`
              : `${notGraded} scan ${notGraded === 1 ? "batch is" : "batches are"} not graded yet.`}
        </li>
      </ul>

      {approved ? (
        <div className="card flex flex-col gap-3" data-testid="approved">
          <p className="font-semibold">Approved</p>
          {missing?.missing_answers ? (
            <p data-testid="missing-answers">
              {`${missing.missing_answers} ${missing.missing_answers === 1 ? "answer was" : "answers were"} not read. They are empty in the file, not zero.`}
            </p>
          ) : null}
          {missing?.missing_pages ? (
            <p data-testid="missing-pages">
              {`${missing.missing_pages} ${missing.missing_pages === 1 ? "page was" : "pages were"} never scanned. Their questions are empty in the file, not zero.`}
            </p>
          ) : null}
          <a href={`/api/tests/${id}/export.csv`} download className="btn w-fit">
            Download CSV
          </a>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <button type="button" className="btn w-fit" disabled={busy} onClick={approve}>
            Approve grades
          </button>
          <p className="text-ink-muted">After approval, scores cannot change. The CSV file is ready only after approval.</p>
          {error && (
            <p role="alert" data-testid="approve-error" className="text-danger">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
