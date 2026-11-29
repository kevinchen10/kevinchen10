"use client";

import { useState } from "react";
import { api, ApiError, type Schemas } from "@/lib/api";
import { useMe } from "@/lib/session";

export default function SettingsPage() {
  const { me, setMe } = useMe();
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const days = Number(new FormData(e.currentTarget).get("days"));
    setMsg("");
    setError("");
    try {
      setMe(await api.patch<Schemas["MeOut"]>("/api/settings", { scan_retention_days: days }));
      setMsg("Settings saved.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save");
    }
  }

  if (!me) return null;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <p className="text-ink-muted">Signed in as {me.email}</p>
      <form onSubmit={save} className="card flex flex-col gap-3 sm:max-w-form">
        <label className="flex flex-col gap-1">
          Keep scan images for this many days (0 to 3650)
          <input name="days" type="number" min={0} max={3650} step={1} required defaultValue={me.scan_retention_days} className="field" />
        </label>
        <button type="submit" className="btn">Save</button>
        {msg && <p role="status">{msg}</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}
      </form>
    </div>
  );
}
