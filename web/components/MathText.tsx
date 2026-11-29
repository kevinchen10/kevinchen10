"use client";

import katex from "katex";
import "katex/dist/katex.min.css";

/** Shows LaTeX as math. Text that does not parse is shown as plain text. */
export default function MathText({ latex }: { latex: string }) {
  if (!latex.trim()) return null;
  let html: string;
  try {
    html = katex.renderToString(latex, { throwOnError: true, output: "html" });
  } catch {
    return <span className="font-mono">{latex}</span>;
  }
  return <span data-testid="math" dangerouslySetInnerHTML={{ __html: html }} />;
}
