"use client";
import { useState } from "react";
import { useMarket } from "@/lib/market";
import { Freshness, PageHero, Reveal, Skeleton } from "@/components/ui";
import Treemap from "@/components/charts/Treemap";
import Donut from "@/components/charts/Donut";
import { fmtCompact, fmtNum, fmtPct, niceName, pctClass } from "@/lib/format";
import { SECTEURS, SECT_COL, societe } from "@/lib/societes";
import { perf } from "@/lib/analytics";

export default function Carte() {
  const d = useMarket();
  const [mode, setMode] = useState<"jour" | "20">("jour");
  const acts = d ? Object.entries(d.actions).map(([code, s]) => ({ code, s, l: s.history[s.history.length - 1], so: societe(code) })) : [];
  const leaves = acts.map(a => ({ code: a.code, nom: niceName(a.s.nom), sect: a.so?.secteur || "Autres", cap: a.l.capGlob || 1, v: mode === "jour" ? a.l.variation : perf(a.s.history, "cours", 20) || 0 }));
  const bySect = SECTEURS.map(s => ({ s, cap: acts.filter(a => a.so?.secteur === s).reduce((t, a) => t + (a.l.capGlob || 0), 0), n: acts.filter(a => a.so?.secteur === s).length }));
  const totalCap = bySect.reduce((t, x) => t + x.cap, 0);
  const byPays: Record<string, number> = {}; acts.forEach(a => { const p = a.so?.pays || "?"; byPays[p] = (byPays[p] || 0) + (a.l.capGlob || 0); });
  const paysCol = ["#d8b36a", "#1fa37a", "#3ddc97", "#f0d49a", "#5cd6a6", "#5ad1ff", "#f2545b"];
  const pays = Object.entries(byPays).sort((a, b) => b[1] - a[1]);
  const top10 = acts.slice().sort((a, b) => (b.l.capGlob || 0) - (a.l.capGlob || 0)).slice(0, 10);
  const top10share = top10.reduce((t, a) => t + (a.l.capGlob || 0), 0) / (totalCap || 1) * 100;
  return (
    <>
      <PageHero eyebrow="Carte thermique de la cote" title="Le marché en un regard" lead="Chaque case est une société : sa surface dépend de sa capitalisation, sa couleur de sa variation. Les sociétés sont regroupées par secteur officiel de la BRVM." />
      <Freshness market={d?.market} />
      <div className="filters"><div className="seg"><button className={mode === "jour" ? "active" : ""} onClick={() => setMode("jour")}>Variation du jour</button><button className={mode === "20" ? "active" : ""} onClick={() => setMode("20")}>Sur 20 séances</button></div></div>
      {!d ? <Skeleton h={620} /> : <>
        <Reveal><Treemap leaves={leaves} height={640} /></Reveal>
        <section className="section">
          <div className="grid-2">
            <Reveal className="card">
              <h2 style={{ fontSize: "1.15rem" }}>Poids des secteurs</h2>
              <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}>
                <Donut size={190} label={fmtCompact(totalCap, "")} sub="FCFA" slices={bySect.map(x => ({ label: x.s, value: x.cap, color: SECT_COL[x.s] }))} />
                <div className="donut-legend" style={{ flex: 1, minWidth: 200 }}>{bySect.sort((a, b) => b.cap - a.cap).map(x => <div key={x.s}><i style={{ background: SECT_COL[x.s] }} />{x.s} <span className="muted">({x.n})</span><span className="v">{fmtNum((x.cap / totalCap) * 100, 1)} %</span></div>)}</div>
              </div>
            </Reveal>
            <Reveal className="card" delay={0.08}>
              <h2 style={{ fontSize: "1.15rem" }}>Poids des pays (siège des sociétés)</h2>
              <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}>
                <Donut size={190} label={String(pays.length)} sub="PAYS" slices={pays.map(([p, c], i) => ({ label: p, value: c, color: paysCol[i % paysCol.length] }))} />
                <div className="donut-legend" style={{ flex: 1, minWidth: 200 }}>{pays.map(([p, c], i) => <div key={p}><i style={{ background: paysCol[i % paysCol.length] }} />{p}<span className="v">{fmtNum((c / totalCap) * 100, 1)} %</span></div>)}</div>
              </div>
            </Reveal>
          </div>
        </section>
        <section className="section" style={{ paddingTop: 0 }}>
          <Reveal className="section-head"><div><h2>Les dix plus grosses capitalisations</h2><div className="desc">Elles pèsent ensemble {fmtNum(top10share, 1)} % de la capitalisation actions</div></div></Reveal>
          <div className="bars">{top10.map(a => (
            <a key={a.code} className="bar-row" href={`/detail?type=action&code=${a.code}`} style={{ gridTemplateColumns: "210px 1fr 120px" }}>
              <span><b className="mono">{a.code}</b> <span className="muted">{niceName(a.s.nom).slice(0, 18)}</span></span>
              <span className="bar-track"><span className="bar-fill" style={{ left: 0, width: `${((a.l.capGlob || 0) / (top10[0].l.capGlob || 1)) * 100}%`, background: SECT_COL[a.so?.secteur || ""] || "var(--indigo)" }} /></span>
              <span className="v">{fmtCompact(a.l.capGlob)} <span className={pctClass(a.l.variation)} style={{ fontSize: ".75rem" }}>{fmtPct(a.l.variation, 1)}</span></span>
            </a>
          ))}</div>
        </section>
      </>}
    </>
  );
}
