"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";
import { testStatusText } from "@/lib/status";
import type { Layout } from "@/lib/layout";

type TestRow = Schemas["TestOut"];
type StepState = "Done" | "Next" | "Waiting";

const ORDER = ["draft", "printed", "key_review", "ready", "grading", "approved"];

/** Which steps are done, from the test status and whether a layout exists. */
function steps(test: TestRow, questions: number) {
  const rank = ORDER.indexOf(test.status);
  const done = [true, questions > 0 || rank > 0, rank >= 1, rank >= 3, rank >= 4, rank >= 5];
  const defs = [
    { id: "upload", title: "Upload the test", href: null, link: "" },
    { id: "template", title: "Mark the answer boxes", href: `/tests/${test.id}/template`, link: "Template" },
    { id: "print", title: "Print the copies", href: `/tests/${test.id}/print`, link: "Print" },
    { id: "key", title: "Scan and check the answer key", href: `/tests/${test.id}/key`, link: "Answer key" },
    { id: "scan", title: "Scan student work", href: `/tests/${test.id}/batches`, link: "Student scans" },
    { id: "approve", title: "Review and approve grades", href: `/tests/${test.id}/review`, link: "Review" },
  ];
  let nextFound = false;
  return defs.map((d, i) => {
    let state: StepState = "Waiting";
    if (done[i]) state = "Done";
    else if (!nextFound) {
      state = "Next";
      nextFound = true;
    }
    return { ...d, state };
  });
}

/** The date the test was given. The dashboard orders and filters tests by it. It changes no grade. */
function DateGiven({ test, onSaved }: { test: TestRow; onSaved: (t: TestRow) => void }) {
  const [value, setValue] = useState(test.given_on ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setError("");
    try {
      const t = await api.patch<TestRow>(`/api/tests/${test.id}`, { given_on: value || null });
      onSaved(t);
      setMsg(t.given_on ? "Date saved." : "Date removed.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the date. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card flex flex-col gap-2 sm:max-w-form" data-testid="date-given">
      <label className="flex flex-col gap-1">
        Date given
        <input type="date" className="field" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <span className="text-sm text-ink-muted">The dashboard uses this date to order tests and for the date filter.</span>
      <button type="submit" className="btn-quiet self-start" disabled={busy || value === (test.given_on ?? "")}>
        Save date
      </button>
      {msg && <p role="status">{msg}</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
    </form>
  );
}

export default function TestStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<TestRow | null>(null);
  const [questions, setQuestions] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get<TestRow>(`/api/tests/${id}`), api.get<Layout>(`/api/tests/${id}/layout`)])
      .then(([t, l]) => {
        setTest(t);
        setQuestions(l.questions.length);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load the test"));
  }, [id]);

  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!test) return <p>Loading</p>;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/classes/${test.class_id}`} className="link">Back to the class</Link>
        <h1 className="text-xl font-semibold">{test.title}</h1>
        <p className="text-ink-muted">
          Version {test.version}. {testStatusText(test.status)}
        </p>
      </div>
      <ol className="flex flex-col gap-2" data-testid="steps">
        {steps(test, questions).map((s) => (
          <li key={s.id} data-testid={`step-${s.id}`} className="card flex flex-wrap items-center justify-between gap-2">
            <span>{s.title}</span>
            <span className="flex items-center gap-3">
              <span className="font-medium">{s.state}</span>
              {s.href && (
                <Link href={s.href} className="link">
                  {s.link}
                </Link>
              )}
            </span>
          </li>
        ))}
      </ol>
      <DateGiven test={test} onSaved={setTest} />
      {test.status === "approved" && (
        <Link href={`/tests/${test.id}/analysis`} className="link">Question analysis</Link>
      )}
    </div>
  );
}
