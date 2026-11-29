"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { MeContext, type Me } from "@/lib/session";
import FakeBanner from "./FakeBanner";

const PUBLIC = ["/login", "/signup"];

const NAV = [
  { href: "/", label: "Classes" },
  { href: "/gate", label: "Gate" },
  { href: "/rules", label: "Rules" },
  { href: "/settings", label: "Settings" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const isPublic = PUBLIC.includes(path);
  const [me, setMe] = useState<Me | null>(null);
  const [checked, setChecked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFailed(false);
    api
      .get<Me>("/api/auth/me")
      .then((m) => live && setMe(m))
      .catch((e) => {
        if (!live) return;
        if (e instanceof ApiError && e.status === 401) setMe(null);
        else setFailed(true);
      })
      .finally(() => live && setChecked(true));
    return () => {
      live = false;
    };
  }, [path, attempt]);

  useEffect(() => {
    if (checked && !failed && !me && !isPublic) router.replace("/login");
  }, [checked, failed, me, isPublic, router]);

  async function signOut() {
    setSignOutError("");
    try {
      await api.post("/api/auth/logout");
    } catch {
      setSignOutError("Could not sign out. Try again.");
      return;
    }
    setMe(null);
    router.replace("/login");
  }

  const showNav = me && !isPublic;
  return (
    <MeContext.Provider value={{ me, setMe }}>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-4 px-4">
          {showNav && (
            <nav aria-label="Main" className="flex flex-wrap items-center gap-x-2">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="inline-flex touch-min items-center px-2 font-medium text-ink underline-offset-4 hover:underline">
                  {n.label}
                </Link>
              ))}
              <button type="button" onClick={signOut} className="btn-quiet">
                Sign out
              </button>
            </nav>
          )}
          <FakeBanner />
        </div>
      </header>
      {signOutError && (
        <p role="alert" className="px-4 py-2 text-center text-danger">
          {signOutError}
        </p>
      )}
      <main className="mx-auto max-w-page px-4 py-6 sm:py-8">
        {failed && !me && !isPublic ? (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p className="text-danger">Could not reach the server. Try again.</p>
            <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        ) : isPublic || me ? (
          children
        ) : null}
      </main>
    </MeContext.Provider>
  );
}
