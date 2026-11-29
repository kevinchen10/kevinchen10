import { STATUS_WORD, SWATCH, type Shown, type SkillSummary } from "@/lib/dashboard";
import StatusLabel from "./StatusLabel";

const PARTS = ["met", "developing", "review", "limited", "none"] as const;

type Counts = Pick<SkillSummary, "met" | "developing" | "review" | "limited" | "none" | "absent">;

/** Every count in words, for the accessible name of a bar. */
export const countsText = (s: Counts) => `${PARTS.map((k) => `${STATUS_WORD[k]} ${s[k]}`).join(", ")}, ${STATUS_WORD.absent} ${s.absent}`;

/** A thin stacked bar of the five statuses. Segments have a gap; limited is hatched, none is an outline. */
export default function StatusBar({ s, tall = false }: { s: Counts; tall?: boolean }) {
  return (
    <div role="img" aria-label={countsText(s)} className={`sbar ${tall ? "sbar-tall" : ""}`}>
      {PARTS.filter((k) => s[k] > 0).map((k) => (
        <span key={k} className={SWATCH[k]} style={{ flexGrow: s[k], flexBasis: 0 }} />
      ))}
    </div>
  );
}

/** The legend, in words. */
export function Legend() {
  const shown: Shown[] = ["met", "developing", "review", "limited", "none"];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted" aria-label="Key">
      {shown.map((k) => (
        <li key={k}><StatusLabel shown={k} /></li>
      ))}
    </ul>
  );
}
