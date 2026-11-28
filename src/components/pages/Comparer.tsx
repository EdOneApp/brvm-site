"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMarket } from "@/lib/market";
import { PageHero, Reveal, Skeleton } from "@/components/ui";
import MultiLine from "@/components/charts/MultiLine";
import { fmtCompact, fmtNum, fmtPct, niceName, pctClass } from "@/lib/format";
import { perf, volatility, maxDrawdown } from "@/lib/analytics";
import { computeScore } from "@/lib/score";
import { societe } from "@/lib/societes";

const COLORS = ["#1fa37a", "#d8b36a", "#3ddc97", "#5ad1ff", "#f2545b", "#f0d49a"];
export default function Comparer() {
  const d = useMarket();
  const sp = useSearchParams();
  const [codes, setCodes] = useState<string[]>([]);
  const [add, setAdd] = useState("");
  useEffect(() => { const c = (sp.get("codes") || "SNTS,ORAC,SGBC").split(",").filter(Boolean).slice(0, 6); setCodes(c); }, [sp]);
  const valid = d ? codes.filter(c => d.actions[c]) : [];
  const withIndex = true;
  const lines = useMemo(() => {
    if (!d) return [];
    const l = valid.map((c, i) => ({ name: c, color: COLORS[i % COLORS.length], points: d.actions[c].history.map(p => ({ date: p.date, value: p.cours })) }));
    if (withIndex && d.indices.BRVMC) l.push({ name: "Composite", color: "#8c9a93", points: d.indices.BRVMC.history.map(p => ({ date: p.date, value: p.cloture })) });
    return l;
  }, [d, valid.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const all = d ? Object.keys(d.actions).sort() : [];
  return (
    <>
      <PageHero eyebrow="Comparateur" title="Mettez les titres face à face" lead="Jusqu'à six actions sur la même base 100, avec le BRVM Composite en référence, et leurs indicateurs côte à côte." />
      {!d ? <Skeleton h={500} /> : <>
        <div className="filters">
          <div className="compare-chips">{valid.map((c, i) => <button key={c} className="chip active" onClick={() => setCodes(codes.filter(x => x !== c))} aria-label={`Retirer ${c}`}><i style={{ background: COLORS[i % COLORS.length] }} />{c} ✕</button>)}</div>
          {valid.length < 6 && <select value={add} onChange={e => { const v = e.target.value; if (v && !codes.includes(v)) setCodes([...codes, v]); setAdd(""); }} aria-label="Ajouter un titre"><option value="">+ Ajouter un titre</option>{all.filter(c => !codes.includes(c)).map(c => <option key={c} value={c}>{c} · {niceName(d.actions[c].nom)}</option>)}</select>}
        </div>
        <Reveal className="chart-shell"><MultiLine lines={lines} height={420} /><div className="chart-note">Base 100 à la première séance commune. Hors dividendes.</div></Reveal>
        <section className="section">
          <div className="table-shell">
            <table className="data"><thead><tr><th>Indicateur</th>{valid.map((c, i) => <th key={c} className="num" style={{ color: COLORS[i % COLORS.length] }}>{c}</th>)}</tr></thead>
              <tbody>
                {([
                  ["Société", (c: string) => niceName(d.actions[c].nom)],
                  ["Secteur", (c: string) => societe(c)?.secteur || "—"],
                  ["Cours", (c: string) => fmtNum(d.actions[c].history.at(-1)!.cours) + " FCFA"],
                  ["Variation du jour", (c: string) => { const v = d.actions[c].history.at(-1)!.variation; return <span className={pctClass(v)}>{fmtPct(v)}</span>; }],
                  ["20 séances", (c: string) => { const v = perf(d.actions[c].history, "cours", 20); return <span className={pctClass(v)}>{fmtPct(v)}</span>; }],
                  ["Depuis le début", (c: string) => { const v = perf(d.actions[c].history, "cours", "all"); return <span className={pctClass(v)}>{fmtPct(v)}</span>; }],
                  ["PER", (c: string) => { const p = d.actions[c].history.at(-1)!.per; return p ? fmtNum(p, 2) : "n/d"; }],
                  ["Capitalisation", (c: string) => fmtCompact(d.actions[c].history.at(-1)!.capGlob)],
                  ["Volatilité annualisée", (c: string) => fmtNum(volatility(d.actions[c].history, "cours"), 1) + " %"],
                  ["Pire repli", (c: string) => fmtNum(maxDrawdown(d.actions[c].history.map(p => p.cours)), 1) + " %"],
                  ["Score bons plans", (c: string) => computeScore(d.actions[c]).score + "/100"],
                ] as [string, (c: string) => React.ReactNode][]).map(([l, f]) => <tr key={l} style={{ cursor: "default" }}><td className="muted">{l}</td>{valid.map(c => <td key={c} className="num">{f(c)}</td>)}</tr>)}
              </tbody></table>
          </div>
        </section>
      </>}
    </>
  );
}
