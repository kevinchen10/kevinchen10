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
  const text = mode === "failed" ? `${FAKE_BANNER_TEXT} ${CHECK_FAILED_TEXT}` : FAKE_BANNER_TEXT;
  // One amber notice in the top bar. It wraps on a phone, so all of it can be read.
  return (
    <p role="status" data-testid="fake-banner" className="min-w-0 basis-full py-2 text-sm text-fake-banner-ink md:basis-0 md:flex-1 md:text-right">
      {text}
    </p>
  );
}
