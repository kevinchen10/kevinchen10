"use client";

import { useEffect, useState } from "react";
import { api, type Schemas } from "@/lib/api";

export const FAKE_BANNER_TEXT = "Fake readers are active. Grades are not from real handwriting reading.";
export const CHECK_FAILED_TEXT = "Reader mode could not be checked.";

type Mode = "unknown" | "fake" | "real" | "failed";

// The banner shows unless the server confirms that real readers are active.
export default function FakeBanner() {
  const [mode, setMode] = useState<Mode>("unknown");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    api
      .get<Schemas["SystemOut"]>("/api/system")
      .then((s) => setMode(s.reader_mode === "real" ? "real" : "fake"))
      .catch(() => setMode("failed"));
  }, []);
  if (mode === "real") return null;
  const text = mode === "failed" ? `${FAKE_BANNER_TEXT} ${CHECK_FAILED_TEXT}` : FAKE_BANNER_TEXT;
  // One line of amber text in the top bar. It may be cut short on a phone: a tap shows all of it.
  return (
    <button
      type="button"
      data-testid="fake-banner"
      title={text}
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
      className={`touch-min min-w-0 basis-full cursor-pointer py-1 text-left text-sm text-fake-banner-ink md:basis-0 md:flex-1 md:text-right ${open ? "" : "truncate"}`}
    >
      {text}
    </button>
  );
}
