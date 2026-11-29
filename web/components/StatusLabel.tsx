import { STATUS_WORD, SWATCH, type Shown } from "@/lib/dashboard";

/** A status as a swatch and its word. The word always shows: color is never the only signal. */
export default function StatusLabel({ shown }: { shown: Shown }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span aria-hidden="true" className={`inline-block h-3 w-3 shrink-0 rounded-sm ${SWATCH[shown]}`} />
      <span>{STATUS_WORD[shown]}</span>
    </span>
  );
}
