"use client";
import { useEffect, useRef } from "react";
import { createChart, LineSeries, ColorType, type UTCTimestamp } from "lightweight-charts";
import { fmtNum } from "@/lib/format";

export type Line = { name: string; color: string; points: { date: string; value: number }[] };
const ts = (d: string) => (Date.parse(d + "T00:00:00Z") / 1000) as UTCTimestamp;

/** Plusieurs courbes rebasées (base 100 au premier point commun). */
export default function MultiLine({ lines, height = 380, rebase = true, decimals = 1 }: { lines: Line[]; height?: number; rebase?: boolean; decimals?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current || !lines.length) return;
    const c = createChart(el.current, {
      height,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#8c9a93", fontFamily: "var(--font-geist-mono), monospace", fontSize: 11, attributionLogo: false },
      grid: { vertLines: { color: "rgba(232,240,235,.04)" }, horzLines: { color: "rgba(232,240,235,.06)" } },
      rightPriceScale: { borderColor: "rgba(232,240,235,.1)" }, timeScale: { borderColor: "rgba(232,240,235,.1)", fixLeftEdge: true, fixRightEdge: true },
      localization: { locale: "fr-FR", priceFormatter: (v: number) => fmtNum(v, decimals), dateFormat: "dd MMM yyyy" },
      handleScroll: { vertTouchDrag: false },
    });
    const common = lines.map(l => l.points[0]?.date || "").sort().pop() || "";
    lines.forEach(l => {
      const pts = l.points.filter(p => p.date >= common);
      const base = pts[0]?.value || 1;
      const s = c.addSeries(LineSeries, { color: l.color, lineWidth: 2, priceLineVisible: false, title: l.name });
      s.setData(pts.map(p => ({ time: ts(p.date), value: rebase ? (p.value / base) * 100 : p.value })));
    });
    c.timeScale().fitContent();
    const ro = new ResizeObserver(() => c.applyOptions({ width: el.current!.clientWidth })); ro.observe(el.current);
    return () => { ro.disconnect(); c.remove(); };
  }, [lines, height, rebase, decimals]);
  return <div ref={el} className="lw-chart" style={{ height }} />;
}
