"use client";

import { useEffect, useState } from "react";
import { api, type Schemas } from "@/lib/api";

export const FAKE_BANNER_TEXT = "Fake readers are active. Grades are not from real handwriting reading.";

export default function FakeBanner() {
  const [fake, setFake] = useState(false);
  useEffect(() => {
    api
      .get<Schemas["SystemOut"]>("/api/system")
      .then((s) => setFake(s.reader_mode === "fake"))
      .catch(() => setFake(false));
  }, []);
  if (!fake) return null;
  return (
    <div role="status" data-testid="fake-banner" className="bg-fake-banner px-4 py-2 text-center text-sm font-medium text-fake-banner-ink">
      {FAKE_BANNER_TEXT}
    </div>
  );
}
