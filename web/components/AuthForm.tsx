"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useMe, type Me } from "@/lib/session";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { setMe } = useMe();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const body = signup
        ? { email: f.get("email"), password: f.get("password"), display_name: f.get("display_name") ?? "" }
        : { email: f.get("email"), password: f.get("password") };
      const me = await api.post<Me>(`/api/auth/${mode}`, body);
      setMe(me);
      router.replace("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-narrow">
      <h1 className="mb-4 text-xl font-semibold">{signup ? "Create account" : "Sign in"}</h1>
      <form onSubmit={submit} className="card flex flex-col gap-4">
        {signup && (
          <label className="flex flex-col gap-1">
            Your name
            <input name="display_name" autoComplete="name" className="field" />
          </label>
        )}
        <label className="flex flex-col gap-1">
          Email
          <input name="email" type="email" required autoComplete="email" className="field" />
        </label>
        <label className="flex flex-col gap-1">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={signup ? 8 : undefined}
            autoComplete={signup ? "new-password" : "current-password"}
            className="field"
          />
          {signup && <span className="text-sm text-ink-muted">At least 8 characters.</span>}
        </label>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn">
          {signup ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="mt-4">
        {signup ? (
          <>
            Have an account? <Link href="/login" className="link">Sign in</Link>
          </>
        ) : (
          <>
            New here? <Link href="/signup" className="link">Create account</Link>
          </>
        )}
      </p>
    </div>
  );
}
