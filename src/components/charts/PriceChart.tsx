"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createChart, AreaSeries, LineSeries, HistogramSeries, ColorType, CrosshairMode, type IChartApi, type UTCTimestamp } from "lightweight-charts";
import { sma } from "@/lib/analytics";
import { fmtNum } from "@/lib/format";

type Pt = { date: string; value: number; volume?: number };
const PERIODS = [["1M", 22], ["3M", 66], ["6M", 132], ["Tout", 0]] as const;
const ts = (d: string) => (Date.parse(d + "T00:00:00Z") / 1000) as UTCTimestamp;

export default function PriceChart({ points, color = "#7b6dff", decimals = 0, unit = "FCFA", showMA = true, height = 380 }: { points: Pt[]; color?: string; decimals?: number; unit?: string; showMA?: boolean; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const [period, setPeriod] = useState<number>(0);
  const [ma, setMa] = useState({ m20: true, m50: false, vol: true });
  const hasVol = points.some(p => p.volume);

  const view = useMemo(() => (period ? points.slice(-period) : points), [points, period]);
  useEffect(() => {
    if (!el.current) return;
    const c = createChart(el.current, {
      height,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#8a8ea8", fontFamily: "var(--font-geist-mono), monospace", fontSize: 11, attributionLogo: false },
      grid: { vertLines: { color: "rgba(236,232,255,.04)" }, horzLines: { color: "rgba(236,232,255,.06)" } },
      rightPriceScale: { borderColor: "rgba(236,232,255,.1)" },
      timeScale: { borderColor: "rgba(236,232,255,.1)", fixLeftEdge: true, fixRightEdge: true },
      crosshair: { mode: CrosshairMode.Magnet, vertLine: { color: "rgba(165,156,255,.5)", labelBackgroundColor: "#3d32c9" }, horzLine: { color: "rgba(165,156,255,.4)", labelBackgroundColor: "#3d32c9" } },
      localization: { locale: "fr-FR", priceFormatter: (v: number) => fmtNum(v, decimals), dateFormat: "dd MMM yyyy" },
      handleScroll: { vertTouchDrag: false },
    });
    chart.current = c;
    const area = c.addSeries(AreaSeries, { lineColor: color, topColor: color + "55", bottomColor: color + "02", lineWidth: 2, priceLineVisible: false, lastValueVisible: true });
    area.setData(view.map(p => ({ time: ts(p.date), value: p.value })));
    if (showMA) {
      const vals = points.map(p => p.value);
      const start = points.length - view.length;
      if (ma.m20) { const s = sma(vals, 20).slice(start); const l = c.addSeries(LineSeries, { color: "#ffb27a", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }); l.setData(view.flatMap((p, i) => (s[i] === null ? [] : [{ time: ts(p.date), value: s[i] as number }]))); }
      if (ma.m50) { const s = sma(vals, 50).slice(start); const l = c.addSeries(LineSeries, { color: "#5ad1ff", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }); l.setData(view.flatMap((p, i) => (s[i] === null ? [] : [{ time: ts(p.date), value: s[i] as number }]))); }
    }
    if (hasVol && ma.vol) {
      const v = c.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
      c.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      v.setData(view.map((p, i) => ({ time: ts(p.date), value: p.volume || 0, color: i && p.value < view[i - 1].value ? "rgba(255,90,116,.45)" : "rgba(47,220,143,.4)" })));
    }
    c.timeScale().fitContent();
    const ro = new ResizeObserver(() => c.applyOptions({ width: el.current!.clientWidth }));
    ro.observe(el.current);
    return () => { ro.disconnect(); c.remove(); chart.current = null; };
  }, [view, color, decimals, height, ma, showMA, hasVol, points]);

  return (
    <div className="chart-shell">
      <div className="chart-top">
        <div className="seg">{PERIODS.map(([l, n]) => <button key={l} className={period === n ? "active" : ""} onClick={() => setPeriod(n)}>{l}</button>)}</div>
        {showMA && (
          <div className="indic-row">
            <label><input type="checkbox" checked={ma.m20} onChange={e => setMa({ ...ma, m20: e.target.checked })} /> <span style={{ color: "#ffb27a" }}>Moy. 20 séances</span></label>
            <label><input type="checkbox" checked={ma.m50} onChange={e => setMa({ ...ma, m50: e.target.checked })} /> <span style={{ color: "#5ad1ff" }}>Moy. 50 séances</span></label>
            {hasVol && <label><input type="checkbox" checked={ma.vol} onChange={e => setMa({ ...ma, vol: e.target.checked })} /> Volumes</label>}
          </div>
        )}
      </div>
      <div ref={el} className="lw-chart" style={{ height }} />
      <div className="chart-note">{points.length <= 1 ? "Un seul point d'historique pour l'instant : le graphique s'enrichit à chaque séance collectée." : `${points.length} séances historisées, cours en ${unit}.`}</div>
    </div>
  );
}
