"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";
import type { Layout } from "@/lib/layout";

type TestRow = Schemas["TestOut"];

const SCAN_TIPS = "Scan at 300 DPI, grayscale, one PDF for each batch. Pen marks read better than pencil marks.";
const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);
const POLL_TRIES = 120; // 1.5 s apart: 3 minutes
const POLL_FAILURES = 5; // checks in a row that could not reach the server

export default function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<TestRow | null>(null);
  const [questions, setQuestions] = useState(0);
  const [extra, setExtra] = useState("3");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [t, l] = await Promise.all([api.get<TestRow>(`/api/tests/${id}`), api.get<Layout>(`/api/tests/${id}/layout`)]);
    setTest(t);
    setQuestions(l.questions.length);
    return t;
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load().catch((e) => setError(errText(e, "Could not load the test")));
  }, [load]);

  // The print job can run in the background. Check until the test is printed, but not forever.
  useEffect(() => {
    if (!busy) return;
    let tries = 0;
    let failures = 0;
    const stop = (message: string) => {
      clearInterval(timer);
      setBusy(false);
      setError(message);
    };
    const timer = setInterval(() => {
      tries += 1;
      load()
        .then((t) => {
          failures = 0;
          if (t.status !== "draft") {
            clearInterval(timer);
            setBusy(false);
          } else if (tries >= POLL_TRIES) {
            stop("Making the PDF files is taking a long time. Check this page again in a few minutes.");
          }
        })
        .catch((e) => {
          failures += 1;
          if (failures >= POLL_FAILURES || tries >= POLL_TRIES) stop(errText(e, "Could not check the print job. Try again."));
        });
    }, 1500);
    return () => clearInterval(timer);
  }, [busy, load]);

  async function print() {
    setError("");
    setBusy(true);
    try {
      const r = await api.post<{ status: string }>(`/api/tests/${id}/print`, { extra_copies: Number(extra) });
      if (r.status === "printed") {
        await load();
        setBusy(false);
      }
    } catch (e) {
      setError(errText(e, "Could not print"));
      setBusy(false);
    }
  }

  if (!test) return error ? <p role="alert" className="text-danger">{error}</p> : <p>Loading</p>;
  const printed = test.status !== "draft";
  return (
    <div className="flex max-w-form flex-col gap-6">
      <div>
        <Link href={`/tests/${id}`} className="link">Test status</Link>
        <h1 className="text-xl font-semibold">Print: {test.title}</h1>
      </div>
      {!printed && (
        <div className="card flex flex-col gap-3">
          {questions === 0 && (
            <p>
              The template has no questions yet. <Link href={`/tests/${id}/template`} className="link">Mark the answer boxes</Link> first.
            </p>
          )}
          <label className="flex flex-col gap-1">
            Extra copies
            <input
              className="field"
              type="number"
              min={0}
              max={50}
              inputMode="numeric"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
            <span className="text-sm text-ink-muted">Spare blank copies for late or new students. The class set has one copy for each student in the class.</span>
          </label>
          <button type="button" className="btn" disabled={busy || questions === 0} onClick={print}>
            Print
          </button>
          {busy && <p role="status">Making the PDF files</p>}
          <p className="text-sm text-ink-muted">After printing, the template cannot change. You can make a new version.</p>
        </div>
      )}
      {printed && (
        <div className="card flex flex-col gap-2">
          <p role="status">Printed. Download the files below.</p>
          <a className="link" href={`/api/tests/${id}/print/class-set.pdf`} download={`${test.title}-class-set.pdf`}>
            Download class set (PDF)
          </a>
          <a className="link" href={`/api/tests/${id}/print/key.pdf`} download={`${test.title}-key.pdf`}>
            Download answer key (PDF)
          </a>
        </div>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
      <section className="flex flex-col gap-1" aria-labelledby="tips-h">
        <h2 id="tips-h" className="text-lg font-semibold">Scanning tips</h2>
        <p>{SCAN_TIPS}</p>
      </section>
    </div>
  );
}
