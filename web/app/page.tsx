"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";

type Cls = Schemas["ClassOut"];

export default function ClassesPage() {
  const [classes, setClasses] = useState<Cls[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setClasses(await api.get<Cls[]>("/api/classes"));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load classes");
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setError("");
    try {
      await api.post<Cls>("/api/classes", { name: f.get("name"), subject: f.get("subject") });
      form.reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the class");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Your classes</h1>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {classes && classes.length === 0 && <p data-testid="no-classes">You have no classes yet. Add one below.</p>}
      <ul className="flex flex-col gap-2" data-testid="class-list">
        {classes?.map((c) => (
          <li key={c.id}>
            <Link href={`/classes/${c.id}`} className="card flex touch-min flex-col">
              <span className="font-medium">{c.name}</span>
              <span className="text-sm text-ink-muted">{c.subject}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form onSubmit={create} className="card flex flex-col gap-4 sm:max-w-form">
        <h2 className="text-lg font-semibold">Add a class</h2>
        <label className="flex flex-col gap-1">
          Class name
          <input name="name" required maxLength={200} className="field" />
        </label>
        <label className="flex flex-col gap-1">
          Subject
          <input name="subject" required maxLength={200} className="field" />
        </label>
        <button type="submit" className="btn">
          Add class
        </button>
      </form>
    </div>
  );
}
