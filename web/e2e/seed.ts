import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type Seed = {
  test_id: string;
  class_id: string;
  email: string;
  password: string;
  key_pdf: string;
  students_pdf: string;
  unscanned: string;
  extra_student: string;
};

// Sign up a teacher, upload a question PDF, save the layout and print. The Python helper uses the API.
export function seedTeacher(email: string): Seed {
  const out = mkdtempSync(join(tmpdir(), "gradeapp-seed-"));
  const worker = join(__dirname, "..", "..", "worker");
  const stdout = execFileSync(join(worker, ".venv", "bin", "python"), ["-m", "gradeapp.devtools.e2e_seed", email, out], {
    cwd: worker,
    encoding: "utf8",
    env: { ...process.env, PYTHONWARNINGS: "ignore" },
  });
  return JSON.parse(stdout.trim().split("\n").pop()!) as Seed;
}
