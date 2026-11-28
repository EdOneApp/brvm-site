"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import { fmtPct } from "@/lib/format";

export type Leaf = { code: string; nom: string; sect: string; cap: number; v: number };
const colorFor = (v: number) => {
  const a = Math.min(1, Math.abs(v) / 5);
  if (v > 0) return `rgba(47,220,143,${0.18 + a * 0.62})`;
  if (v < 0) return `rgba(255,90,116,${0.18 + a * 0.62})`;
  return "rgba(123,109,255,.22)";
};

export default function Treemap({ leaves, height = 560 }: { leaves: Leaf[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, []);
  const groups: Record<string, Leaf[]> = {};
  leaves.forEach(l => (groups[l.sect] = groups[l.sect] || []).push(l));
  type N = { name: string; children?: N[]; leaf?: Leaf; value?: number };
  const root = hierarchy<N>({ name: "root", children: Object.entries(groups).map(([name, ls]) => ({ name, children: ls.map(l => ({ name: l.code, leaf: l, value: Math.sqrt(l.cap) })) })) })
    .sum(d => d.value || 0).sort((a, b) => (b.value || 0) - (a.value || 0));
  const H = w < 640 ? Math.max(height, 720) : height;
  const t = w ? treemap<N>().tile(treemapSquarify).size([w, H]).paddingOuter(2).paddingTop(20).paddingInner(1).round(true)(root) : null;
  return (
    <div ref={ref} className="treemap" style={{ height: H }}>
      {t && t.children?.map(g => <div key={g.data.name} className="sect" style={{ left: g.x0, top: g.y0, width: g.x1 - g.x0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.data.name}</div>)}
      {t && t.leaves().map(n => {
        const l = n.data.leaf!; const bw = n.x1 - n.x0, bh = n.y1 - n.y0;
        return (
          <Link key={l.code} href={`/detail?type=action&code=${l.code}`} title={`${l.nom} · ${fmtPct(l.v)}`} style={{ left: n.x0, top: n.y0, width: bw, height: bh, background: colorFor(l.v) }}>
            {bw > 38 && bh > 22 && <b>{l.code}</b>}
            {bw > 50 && bh > 38 && <span>{fmtPct(l.v)}</span>}
          </Link>
        );
      })}
    </div>
  );
}
