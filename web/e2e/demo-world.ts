import type { PlaywrightWorkerArgs } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const CLASS_NAME = "Algebra 1 — Period 3";
export const DEMO_PASSWORD = "demo-password";
const stateFile = join(tmpdir(), `gradeapp-dashboard-demo-${process.ppid}.json`);

export type Demo = { email: string; classId: string };

// One fresh demo class with its own unique teacher for the whole run (about 4 minutes).
// Nothing left over from an earlier run or a manual `make demo` is used.
export async function ensureDemo(playwright: PlaywrightWorkerArgs["playwright"]): Promise<Demo> {
  if (existsSync(stateFile)) {
    const saved = JSON.parse(readFileSync(stateFile, "utf8")) as Demo & { startedAt: number };
    if (Date.now() - saved.startedAt < 3_600_000) return saved;
  }
  const email = `demo-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  const worker = join(__dirname, "..", "..", "worker");
  execFileSync(join(worker, ".venv", "bin", "python"), ["-m", "gradeapp.devtools.demo", email], {
    cwd: worker,
    env: { ...process.env, TASKS_EAGER: "1", READER_MODE: "fake", PYTHONWARNINGS: "ignore" },
    timeout: 600_000,
    stdio: "ignore",
  });
  const api = await playwright.request.newContext({ baseURL: "http://localhost:3000" });
  const login = await api.post("/api/auth/login", { data: { email, password: DEMO_PASSWORD } });
  if (!login.ok()) throw new Error("Could not sign in to the demo teacher");
  const list = (await (await api.get("/api/classes")).json()) as { id: string; name: string }[];
  await api.dispose();
  const found = list.find((c) => c.name === CLASS_NAME);
  if (!found) throw new Error("The demo class was not created");
  const demo = { email, classId: found.id };
  writeFileSync(stateFile, JSON.stringify({ ...demo, startedAt: Date.now() }));
  return demo;
}

// The server remembers the first CSV download. A spec that downloads it first puts the demo back.
export function resetExports(classId: string): void {
  const worker = join(__dirname, "..", "..", "worker");
  execFileSync(
    join(worker, ".venv", "bin", "python"),
    ["-c", "import sys\nfrom gradeapp.db.conn import admin_tx\nwith admin_tx() as c:\n    c.execute('update tests set exported_at = null where class_id = %s', (sys.argv[1],))", classId],
    { cwd: worker, env: { ...process.env, PYTHONWARNINGS: "ignore" }, stdio: "ignore" },
  );
}
