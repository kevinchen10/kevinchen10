"use client";

import { useEffect, useState } from "react";
import { api, type Schemas } from "@/lib/api";

export const FAKE_BANNER_TEXT = "Fake readers are active. Grades are not from real handwriting reading.";
export const CHECK_FAILED_TEXT = "Reader mode could not be checked.";

type Mode = "unknown" | "fake" | "real" | "failed";

// The banner shows unless the server confirms that real readers are active.
export default function FakeBanner() {
  const [mode, setMode] = useState<Mode>("unknown");
  useEffect(() => {
    api
      .get<Schemas["SystemOut"]>("/api/system")
      .then((s) => setMode(s.reader_mode === "real" ? "real" : "fake"))
      .catch(() => setMode("failed"));
  }, []);
  if (mode === "real") return null;
  return (
    <div role="status" data-testid="fake-banner" className="bg-fake-banner px-4 py-2 text-center text-sm font-medium text-fake-banner-ink">
      {FAKE_BANNER_TEXT}
      {mode === "failed" && <> {CHECK_FAILED_TEXT}</>}
    </div>
  );
}
