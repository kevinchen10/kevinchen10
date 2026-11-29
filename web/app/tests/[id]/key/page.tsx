"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState } from "react";
import ClarificationCard from "@/components/ClarificationCard";
import KeyQuestion from "@/components/KeyQuestion";
import { api, ApiError, type Schemas } from "@/lib/api";
import type { Clarification, KeyRow, Skill } from "@/lib/key";

type TestRow = Schemas["TestOut"];
type BatchRow = { id: string; kind: string; status: string };

const EDITABLE = ["printed", "key_review", "ready"];
const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function KeyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [test, setTest] = useState<TestRow | null>(null);
  const [rows, setRows] = useState<KeyRow[]>([]);
  const [clars, setClars] = useState<Clarification[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [versions, setVersions] = useState<Record<string, number>>({}); // one editor loads again when its number changes
  const [overrides, setOverrides] = useState<Set<string>>(new Set());
  const [scans, setScans] = useState(0); // question cards start again after a new key scan
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [reasons, setReasons] = useState<string[]>([]);
  const [notReady, setNotReady] = useState("");

  // Refreshes can finish in another order than they started. Only the newest one may change the page.
  const latest = useRef(0);
  // Cards that were open on screen and then settled by another change. They stay until the page loads again.
  const shownOpen = useRef(new Set<string>());
  const [settled, setSettled] = useState<Set<string>>(new Set());

  const refresh = useCallback(
    async (opts: { ask: boolean }) => {
      const mine = ++latest.current;
      const [t, key, sk] = await Promise.all([
        api.get<TestRow>(`/api/tests/${id}`),
        api.get<KeyRow[]>(`/api/tests/${id}/key`),
        api.get<Skill[]>("/api/skills"),
      ]);
      const hasKey = key.some((r) => r.final_crop_id || r.correct_answer);
      const list =
        opts.ask && hasKey && EDITABLE.includes(t.status)
          ? await api.post<Clarification[]>(`/api/tests/${id}/clarifications/generate`)
          : await api.get<Clarification[]>(`/api/tests/${id}/clarifications`);
      if (mine !== latest.current) return;
      const nowSettled = list.filter((c) => c.status === "resolved" && shownOpen.current.has(c.id)).map((c) => c.id);
      if (nowSettled.length > 0) setSettled((old) => new Set([...old, ...nowSettled]));
      shownOpen.current = new Set([...shownOpen.current, ...list.filter((c) => c.status === "open").map((c) => c.id)]);
      setTest(t);
      setRows(key);
      setSkills(sk);
      setClars(list);
      const rules = await api.get<{ id: string; overrides_default: boolean }[]>("/api/rules").catch(() => []);
      if (mine !== latest.current) return;
      setOverrides(new Set(rules.filter((r) => r.overrides_default).map((r) => r.id)));
      setReady(t.status === "ready");
    },
    [id],
  );

  // Opening the page only reads. Asking the app's questions (generate) can change the test, so it
  // runs only after the teacher changes something: a key scan, a key edit, parts or an answer.
  // "Ready to grade" also asks, on the server.
  useEffect(() => {
    refresh({ ask: false }).catch((e) => setError(errText(e, "Could not load the key")));
  }, [refresh]);

  // The key page calls this after a change: the questions the app asks can change too.
  const changed = useCallback((partsOf?: string | null) => {
    setNotReady("");
    setReasons([]);
    if (partsOf) setVersions((v) => ({ ...v, [partsOf]: (v[partsOf] ?? 0) + 1 }));
    refresh({ ask: true }).catch((e) => setError(errText(e, "Could not update the page")));
  }, [refresh]);

  async function uploadKey(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setReading(true);
    try {
      let b = await api.upload<BatchRow>(`/api/tests/${id}/key-scan`, form);
      for (let i = 0; i < 120 && ["uploaded", "processing"].includes(b.status); i++) {
        await new Promise((r) => setTimeout(r, 1500));
        b = await api.get<BatchRow>(`/api/batches/${b.id}`);
      }
      if (["uploaded", "processing"].includes(b.status)) setError("Still reading the scan. Check again in a minute.");
      else if (b.status !== "ready") setError("The key scan could not be read. Check the scan and try again.");
      await refresh({ ask: true });
      setScans((n) => n + 1);
    } catch (err) {
      setError(errText(err, "Could not upload the key scan"));
    } finally {
      setReading(false);
    }
  }

  async function markReady() {
    setNotReady("");
    setReasons([]);
    try {
      await api.post(`/api/tests/${id}/ready`);
      await refresh({ ask: false });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        const body = e.body as { reasons?: string[] } | undefined;
        setNotReady(e.message);
        setReasons(body?.reasons ?? []);
        await refresh({ ask: false }).catch(() => {});
      } else setNotReady(errText(e, "Could not mark the test ready"));
    }
  }

  const questionOf = (qid: string | null) => rows.find((r) => r.question_id === qid);
  const shown = clars.filter((c) => c.status !== "resolved" || settled.has(c.id));

  if (!test) return error ? <p role="alert" className="text-danger">{error}</p> : <p>Loading</p>;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/tests/${id}`} className="link">Test status</Link>
        <h1 className="text-xl font-semibold">Answer key: {test.title}</h1>
        <p className="text-ink-muted">Check what the app read from your key scan. Then answer its questions.</p>
      </div>

      <form onSubmit={uploadKey} className="card flex flex-col gap-3 sm:max-w-form">
        <h2 className="font-semibold">Key scan</h2>
        {test.status === "draft" && (
          <p>
            Print the test first. <Link href={`/tests/${id}/print`} className="link">Print</Link>
          </p>
        )}
        <label className="flex flex-col gap-1">
          Key scan PDF
          <input name="file" type="file" accept="application/pdf,.pdf" required className="field py-2" />
        </label>
        <button type="submit" className="btn" disabled={reading || test.status === "draft"}>
          Upload key scan
        </button>
        {reading && <p role="status">Reading the key scan</p>}
      </form>
      {error && <p role="alert" className="text-danger">{error}</p>}

      <section className="flex flex-col gap-4" aria-labelledby="questions-h">
        <h2 id="questions-h" className="text-lg font-semibold">Questions</h2>
        {rows.map((r) => (
          <KeyQuestion key={`${r.question_id}-${scans}`} row={r} skills={skills} version={versions[r.question_id] ?? 0} onSkillAdded={(s) => setSkills((l) => [...l, s])} onChanged={() => changed()} />
        ))}
        {rows.length === 0 && <p>This test has no questions.</p>}
      </section>

      {shown.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="clar-h">
          <h2 id="clar-h" className="text-lg font-semibold">Questions from the app</h2>
          {shown.map((c) => (
            <ClarificationCard
              key={c.id}
              clar={c}
              question={questionOf(c.question_id)}
              skills={skills}
              settled={settled.has(c.id)}
              overridesDefault={c.rule_id !== null && overrides.has(c.rule_id)}
              onSkillAdded={(s) => setSkills((l) => [...l, s])}
              onAnswered={() => changed(c.topic === "skill_tag" || c.topic === "points_split" ? c.question_id : null)}
            />
          ))}
        </section>
      )}

      <section className="card flex flex-col gap-3 sm:max-w-form" aria-labelledby="ready-h">
        <h2 id="ready-h" className="font-semibold">Ready to grade</h2>
        <button type="button" className="btn self-start" onClick={markReady} disabled={test.status === "draft"}>
          Ready to grade
        </button>
        {ready && (
          <div data-testid="ready-result" role="status" className="flex flex-col gap-1">
            <p>The key is ready.</p>
            <Link href={`/tests/${id}/batches`} className="link">Upload student scans</Link>
          </div>
        )}
        {notReady && (
          <div data-testid="not-ready" role="alert" className="text-danger">
            <p className="font-semibold">{notReady}</p>
            <ul className="list-disc pl-6">
              {reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
