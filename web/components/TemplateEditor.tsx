"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";
import {
  blankDraft,
  PRINTED_MSG,
  toDraft,
  toPayload,
  type BoxKind,
  type Draft,
  type Layout,
  type Rect,
} from "@/lib/layout";
import PageCanvas from "./PageCanvas";
import QuestionPanel, { type LinkOption } from "./QuestionPanel";

type TestRow = Schemas["TestOut"];
const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

/** Questions of earlier tests in the same class. */
async function loadLinkOptions(test: TestRow): Promise<LinkOption[]> {
  const all = await api.get<TestRow[]>(`/api/classes/${test.class_id}/tests`);
  const earlier = all.filter((t) => t.id !== test.id && t.created_at < test.created_at);
  const layouts = await Promise.all(earlier.map((t) => api.get<Layout>(`/api/tests/${t.id}/layout`)));
  return earlier.flatMap((t, i) =>
    layouts[i].questions.map((q) => ({ id: q.id, type: q.type, label: `${t.title}, question ${q.label}` })),
  );
}

export default function TemplateEditor({ testId }: { testId: string }) {
  const router = useRouter();
  const [test, setTest] = useState<TestRow | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [options, setOptions] = useState<LinkOption[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [pageNo, setPageNo] = useState(1);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, l] = await Promise.all([api.get<TestRow>(`/api/tests/${testId}`), api.get<Layout>(`/api/tests/${testId}/layout`)]);
      setTest(t);
      setLayout(l);
      const ds = l.questions.map(toDraft);
      setDrafts(ds);
      setSelected(ds[0]?.key ?? null);
      setOptions(await loadLinkOptions(t).catch(() => []));
    } catch (e) {
      setError(errText(e, "Could not load the template"));
    }
  }, [testId]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const locked = layout ? layout.status !== "draft" : true;
  const page = layout?.pages.find((p) => p.page === pageNo);

  const patch = (key: string, p: Partial<Draft>) => {
    setMsg("");
    setDrafts((ds) =>
      ds.map((d) => {
        if (d.key !== key) return d;
        const next = { ...d, ...p };
        if (p.type && p.type !== d.type) {
          const ok: BoxKind[] = p.type === "mc" ? ["mc"] : ["final", "work"];
          next.boxes = d.boxes.filter((b) => ok.includes(b.kind));
        }
        return next;
      }),
    );
  };

  function addQuestion() {
    setMsg("");
    const nums = drafts.map((d) => Number(d.label)).filter((n) => Number.isFinite(n));
    const d = blankDraft(String(nums.length ? Math.max(...nums) + 1 : drafts.length + 1));
    setDrafts([...drafts, d]);
    setSelected(d.key);
  }

  function removeQuestion(key: string) {
    setMsg("");
    const rest = drafts.filter((d) => d.key !== key);
    setDrafts(rest);
    if (selected === key) setSelected(rest[0]?.key ?? null);
  }

  function draw(rect: Rect) {
    const q = drafts.find((d) => d.key === selected);
    if (!q) {
      setError("Add a question first, then draw its box.");
      return;
    }
    setError("");
    const kind: BoxKind = q.type === "mc" ? "mc" : q.next;
    const boxes = [...q.boxes.filter((b) => b.kind !== kind), { page: pageNo, kind, rect, choices: q.choices }];
    patch(q.key, { boxes, ...(kind === "final" && q.type === "computational" ? { next: "work" as const } : {}) });
  }

  async function save() {
    setBusy(true);
    setMsg("");
    setError("");
    try {
      const saved = await api.put<Layout>(`/api/tests/${testId}/layout`, toPayload(drafts));
      // The server makes new question ids on every save. Put the links back on the new ids.
      const fresh = saved.questions.map(toDraft);
      let linkFailed = false;
      for (let i = 0; i < fresh.length; i++) {
        const want = drafts[i]?.comparable;
        if (!want) continue;
        try {
          await api.patch(`/api/questions/${fresh[i].id}`, { comparable_question_id: want });
          fresh[i].comparable = want;
        } catch {
          linkFailed = true;
        }
      }
      setLayout(saved);
      setDrafts(fresh);
      setSelected(fresh.find((f, i) => drafts[i]?.key === selected)?.key ?? fresh[0]?.key ?? null);
      if (linkFailed) setError("Layout saved, but a link to an earlier test could not be kept. Check the links.");
      else setMsg("Layout saved.");
    } catch (e) {
      setError(errText(e, "Could not save the layout"));
    } finally {
      setBusy(false);
    }
  }

  async function link(q: Draft, target: string | null) {
    setMsg("");
    setError("");
    try {
      await api.patch(`/api/questions/${q.id}`, { comparable_question_id: target });
      setDrafts((ds) => ds.map((d) => (d.key === q.key ? { ...d, comparable: target } : d)));
      setMsg(target ? "Link saved." : "Link removed.");
    } catch (e) {
      setError(errText(e, "Could not save the link"));
    }
  }

  async function newVersion() {
    try {
      const t = await api.post<TestRow>(`/api/tests/${testId}/new-version`);
      router.push(`/tests/${t.id}/template`);
    } catch (e) {
      setError(errText(e, "Could not make a new version"));
    }
  }

  const boxes = useMemo(
    () =>
      drafts.flatMap((d) =>
        d.boxes
          .filter((b) => b.page === pageNo)
          .map((b) => ({
            key: `${d.key}-${b.kind}`,
            text: `${d.label} ${b.kind === "mc" ? "choices" : b.kind === "final" ? "final" : "work"}`,
            kind: b.kind,
            rect: b.rect,
            selected: d.key === selected,
          })),
      ),
    [drafts, pageNo, selected],
  );

  if (!test || !layout) return error ? <p role="alert" className="text-danger">{error}</p> : <p>Loading</p>;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/tests/${testId}`} className="link">Test status</Link>
        <h1 className="text-xl font-semibold">Template: {test.title}</h1>
        <p className="text-ink-muted">
          Drag on the page to draw the box for the selected question. The gray frame is for scan markers and cannot be drawn on.
        </p>
      </div>
      {locked && (
        <div className="card flex flex-col items-start gap-2">
          <p>{PRINTED_MSG}</p>
          <button type="button" className="btn" onClick={newVersion}>Make a new version</button>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
          {layout.pages.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn-quiet" disabled={pageNo <= 1} onClick={() => setPageNo(pageNo - 1)}>Previous page</button>
              <span>Page {pageNo} of {layout.pages.length}</span>
              <button type="button" className="btn-quiet" disabled={pageNo >= layout.pages.length} onClick={() => setPageNo(pageNo + 1)}>Next page</button>
            </div>
          )}
          {page && <PageCanvas testId={testId} page={page} boxes={boxes} canDraw={!locked} onDraw={draw} />}
        </div>
        <div className="flex flex-col gap-4">
          {drafts.length === 0 && <p>No questions yet.</p>}
          {drafts.map((d) => (
            <QuestionPanel
              key={d.key}
              q={d}
              selected={d.key === selected}
              locked={locked}
              options={options}
              onSelect={() => setSelected(d.key)}
              onChange={(p) => patch(d.key, p)}
              onRemove={() => removeQuestion(d.key)}
              onRemoveBox={(kind) => patch(d.key, { boxes: d.boxes.filter((b) => b.kind !== kind) })}
              onLink={(t) => link(d, t)}
            />
          ))}
          {!locked && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={addQuestion}>Add question</button>
              <button type="button" className="btn" disabled={busy} onClick={save}>Save layout</button>
            </div>
          )}
          {msg && <p role="status">{msg}</p>}
          {error && <p role="alert" className="text-danger">{error}</p>}
          <p>
            <Link href={`/tests/${testId}/print`} className="link">Print</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
