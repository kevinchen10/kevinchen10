"use client";

import { useRef, useState } from "react";
import type { BoxKind, PageInfo, Rect } from "@/lib/layout";

export type CanvasBox = { key: string; text: string; kind: BoxKind; rect: Rect; selected: boolean };

const MIN_SIDE = 12; // points. A smaller drag is a tap, not a box.

type Drag = { id: number; x0: number; y0: number; x1: number; y1: number };

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/**
 * The master page with the page frame shaded, the boxes drawn so far, and drawing by pointer
 * (mouse, pen or touch). Coordinates are PDF points, top-left origin.
 */
export default function PageCanvas({
  testId,
  page,
  boxes,
  canDraw,
  onDraw,
}: {
  testId: string;
  page: PageInfo;
  boxes: CanvasBox[];
  canDraw: boolean;
  onDraw: (rect: Rect) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [drawing, setDrawing] = useState(true);
  const { width: w, height: h } = page;
  const [sx0, sy0, sx1, sy1] = page.safe_area;
  const active = canDraw && drawing;

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  function point(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
  }

  function down(e: React.PointerEvent) {
    if (!active || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = point(e);
    if (p.x < sx0 || p.x > sx1 || p.y < sy0 || p.y > sy1) return; // the frame is not drawable
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture is only a help. Drawing works without it.
    }
    setDrag({ id: e.pointerId, x0: p.x, y0: p.y, x1: p.x, y1: p.y });
  }
  function move(e: React.PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const p = point(e);
    setDrag({ ...drag, x1: clamp(p.x, sx0, sx1), y1: clamp(p.y, sy0, sy1) });
  }
  function up(e: React.PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const p = point(e);
    const x1 = clamp(p.x, sx0, sx1);
    const y1 = clamp(p.y, sy0, sy1);
    const rect: Rect = [Math.min(drag.x0, x1), Math.min(drag.y0, y1), Math.max(drag.x0, x1), Math.max(drag.y0, y1)];
    setDrag(null);
    if (rect[2] - rect[0] >= MIN_SIDE && rect[3] - rect[1] >= MIN_SIDE) onDraw(rect);
  }

  const place = (r: Rect) => ({ left: pct(r[0], w), top: pct(r[1], h), width: pct(r[2] - r[0], w), height: pct(r[3] - r[1], h) });
  const zones: Rect[] = [
    [0, 0, w, sy0],
    [0, sy1, w, h],
    [0, sy0, sx0, sy1],
    [sx1, sy0, w, sy1],
  ];

  return (
    <div className="flex flex-col gap-2">
      {canDraw && (
        <button type="button" aria-pressed={drawing} onClick={() => setDrawing(!drawing)} className="btn-quiet self-start">
          {drawing ? "Drawing is on. Tap to scroll instead." : "Drawing is off. Tap to draw."}
        </button>
      )}
      <div
        ref={ref}
        data-testid="page-canvas"
        className={`relative w-full select-none overflow-hidden rounded-md border border-line ${active ? "touch-none" : "touch-pan-y"}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => setDrag(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-testid="master-page"
          src={`/api/tests/${testId}/pages/${page.page}.png`}
          alt={`Master page ${page.page}`}
          draggable={false}
          className="block w-full"
        />
        {zones.map((z, i) => (
          <div key={i} data-testid="frame-zone" className="pointer-events-none absolute bg-ink-muted/40" style={place(z)} />
        ))}
        {boxes.map((b) => (
          <div
            key={b.key}
            data-testid="box"
            className={`pointer-events-none absolute overflow-hidden border-2 ${b.selected ? "border-accent bg-accent/30" : "border-ink-muted bg-ink-muted/20"} ${b.kind === "work" ? "border-dashed" : ""}`}
            style={place(b.rect)}
          >
            <span className="bg-surface px-1 text-sm text-ink">{b.text}</span>
          </div>
        ))}
        {drag && (
          <div
            className="pointer-events-none absolute border-2 border-dashed border-accent"
            style={place([Math.min(drag.x0, drag.x1), Math.min(drag.y0, drag.y1), Math.max(drag.x0, drag.x1), Math.max(drag.y0, drag.y1)])}
          />
        )}
      </div>
    </div>
  );
}
