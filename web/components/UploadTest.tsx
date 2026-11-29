"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";

export default function UploadTest({ classId }: { classId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const t = await api.upload<Schemas["TestOut"]>(`/api/classes/${classId}/tests`, new FormData(e.currentTarget));
      router.push(`/tests/${t.id}/template`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not upload the test");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3 sm:max-w-form">
      <h3 className="font-semibold">Add a test</h3>
      <label className="flex flex-col gap-1">
        Test title
        <input name="title" required maxLength={200} className="field" />
      </label>
      <label className="flex flex-col gap-1">
        Question PDF
        <input name="file" type="file" accept="application/pdf,.pdf" required className="field py-2" />
      </label>
      <button type="submit" disabled={busy} className="btn">Upload test</button>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </form>
  );
}
