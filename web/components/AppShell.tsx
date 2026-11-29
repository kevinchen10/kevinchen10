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

  useEffect(() => {
    let live = true;
    api
      .get<Me>("/api/auth/me")
      .then((m) => live && setMe(m))
      .catch((e) => {
        if (live && e instanceof ApiError && e.status === 401) setMe(null);
      })
      .finally(() => live && setChecked(true));
    return () => {
      live = false;
    };
  }, [path]);

  useEffect(() => {
    if (checked && !me && !isPublic) router.replace("/login");
  }, [checked, me, isPublic, router]);

  async function signOut() {
    await api.post("/api/auth/logout").catch(() => {});
    setMe(null);
    router.replace("/login");
  }

  const showNav = me && !isPublic;
  return (
    <MeContext.Provider value={{ me, setMe }}>
      <FakeBanner />
      {showNav && (
        <header className="border-b border-line bg-muted">
          <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 px-4">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="inline-flex min-h-11 items-center px-2 text-ink underline-offset-4 hover:underline">
                {n.label}
              </Link>
            ))}
            <button type="button" onClick={signOut} className="btn-quiet ml-auto">
              Sign out
            </button>
          </nav>
        </header>
      )}
      <main className="mx-auto max-w-5xl px-4 py-6">{isPublic || me ? children : null}</main>
    </MeContext.Provider>
  );
}
