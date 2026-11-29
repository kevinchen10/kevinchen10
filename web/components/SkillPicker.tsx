"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Skill } from "@/lib/key";

const ADD = "__add__";

/** A skill select with an "Add skill…" choice that makes a new skill. */
export default function SkillPicker({
  label,
  value,
  skills,
  onChange,
  onSkillAdded,
}: {
  label: string;
  value: string | null;
  skills: Skill[];
  onChange: (id: string | null) => void;
  onSkillAdded: (s: Skill) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function add() {
    setError("");
    try {
      const s = await api.post<Skill>("/api/skills", { name: name.trim() });
      onSkillAdded(s);
      onChange(s.id);
      setAdding(false);
      setName("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not add the skill");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <select
        aria-label={label}
        className="field"
        value={adding ? ADD : (value ?? "")}
        onChange={(e) => {
          if (e.target.value === ADD) setAdding(true);
          else {
            setAdding(false);
            onChange(e.target.value || null);
          }
        }}
      >
        <option value="">No skill</option>
        {skills.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
        <option value={ADD}>Add skill…</option>
      </select>
      {adding && (
        <div className="flex flex-wrap gap-2">
          <input aria-label="New skill name" className="field flex-1" value={name} onChange={(e) => setName(e.target.value)} />
          <button type="button" className="btn" disabled={!name.trim()} onClick={add}>
            Add skill
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
    </div>
  );
}
