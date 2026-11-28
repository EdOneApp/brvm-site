"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useMarket } from "@/lib/market";
import { Banner, Freshness, PageHero, Reveal, Skeleton } from "@/components/ui";
import { computeScore } from "@/lib/score";
import { fmtNum, fmtPct, niceName, pctClass } from "@/lib/format";
import { SECTEURS, SECT_COL, societe } from "@/lib/societes";

export default function BonsPlans() {
  const d = useMarket();
  const [sect, setSect] = useState(""); const [q, setQ] = useState(""); const [hover, setHover] = useState<string | null>(null);
  const scored = useMemo(() => d ? Object.entries(d.actions).map(([code, a]) => ({ code, a, l: a.history[a.history.length - 1], s: computeScore(a), so: societe(code) })).sort((x, y) => y.s.score - x.s.score) : [], [d]);
  const rich = scored[0]?.s.rich;
  const w = scored[0]?.s.w;
  const list = scored.filter(r => (!sect || r.so?.secteur === sect) && (!q || r.code.toLowerCase().includes(q.toLowerCase()) || r.a.nom.toLowerCase().includes(q.toLowerCase())));
  // nuage PER / tendance
  const pts = scored.filter(r => r.s.per && r.s.per > 0 && r.s.per < 60 && r.s.tendance !== null);
  const W = 900, H = 380, pad = 44;
  const xs = (per: number) => pad + (per / 60) * (W - pad * 2);
  const tmin = Math.min(-10, ...pts.map(p => p.s.tendance!)), tmax = Math.max(10, ...pts.map(p => p.s.tendance!));
  const ys = (t: number) => H - pad - ((t - tmin) / (tmax - tmin)) * (H - pad * 2);
  return (
    <>
      <PageHero eyebrow="Score indicatif · 100 % calculé, 0 % conseil" title="Bons plans du jour" lead="Un classement des actions calculé à partir de signaux publics : valorisation, tendance, dynamique du jour et liquidité. Ce n'est pas une recommandation d'achat, c'est un point de départ pour votre propre analyse." />
      <Freshness market={d?.market} />
      {!d ? <Skeleton h={500} /> : <>
        <div className="podium">
          {scored.slice(0, 3).map((r, i) => (
            <Reveal key={r.code} delay={i * 0.08}><Link className="card" href={`/detail?type=action&code=${r.code}`} style={{ position: "relative", overflow: "hidden" }}><span className="rank-big">{i + 1}</span>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}><div className="score-ring" style={{ ["--p" as string]: r.s.score }}><b>{r.s.score}</b></div><div><span className="code-badge">{r.code}</span><div style={{ marginTop: 8, fontWeight: 600 }}>{niceName(r.a.nom)}</div><div className="muted" style={{ fontSize: ".8rem" }}>{r.so?.secteur}</div></div></div>
              <div className="score-bar-track" style={{ marginTop: 18 }}><span className="seg-v" style={{ width: `${r.s.scoreVal * r.s.w.val}%` }} /><span className="seg-t" style={{ width: `${r.s.scoreTendance * r.s.w.tend}%` }} /><span className="seg-m" style={{ width: `${r.s.scoreMomentum * r.s.w.mom}%` }} /><span className="seg-l" style={{ width: `${r.s.scoreLiquidite * r.s.w.liq}%` }} /></div>
              <div className="num" style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}><span>{fmtNum(r.l.cours)} FCFA</span><span>PER {r.s.per ? fmtNum(r.s.per, 1) : "n/d"}</span><span className={pctClass(r.s.tendance)}>20 s. {fmtPct(r.s.tendance, 1)}</span></div>
            </Link></Reveal>
          ))}
        </div>

        <Reveal as="section" className="card" style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: "1.15rem" }}>La méthode, en toute transparence</h2>
          <div className="grid-4" style={{ marginTop: 14 }}>
            <div><b style={{ color: "var(--kola-2)" }}>{Math.round((w?.val || 0) * 100)} % · Valorisation</b><p className="dim" style={{ fontSize: ".88rem", marginTop: 6 }}>Un PER proche de 5 obtient 100, un PER de 40 ou plus obtient 0. Sans PER publié, le score est neutre (50).</p></div>
            <div><b style={{ color: "var(--indigo-2)" }}>{Math.round((w?.tend || 0) * 100)} % · Tendance 20 séances</b><p className="dim" style={{ fontSize: ".88rem", marginTop: 6 }}>Variation du cours sur les 20 dernières séances, de -10 % (0) à +10 % (100). Activée dès 10 séances d&apos;historique.</p></div>
            <div><b style={{ color: "#8f88ff" }}>{Math.round((w?.mom || 0) * 100)} % · Dynamique du jour</b><p className="dim" style={{ fontSize: ".88rem", marginTop: 6 }}>Variation de la dernière séance, de -5 % (0) à +5 % (100). Un signal de très court terme.</p></div>
            <div><b style={{ color: "var(--up)" }}>{Math.round((w?.liq || 0) * 100)} % · Liquidité</b><p className="dim" style={{ fontSize: ".88rem", marginTop: 6 }}>Part moyenne du titre dans la valeur échangée sur 20 séances (8 % ou plus = 100). Un titre liquide s&apos;achète et se revend plus facilement.</p></div>
          </div>
          <div className="legend-dots" style={{ marginTop: 16 }}><span><i style={{ background: "var(--kola)" }} />Valorisation</span><span><i style={{ background: "var(--indigo-2)" }} />Tendance</span><span><i style={{ background: "var(--indigo-deep)" }} />Jour</span><span><i style={{ background: "var(--up)" }} />Liquidité</span></div>
          {!rich && <div style={{ marginTop: 14 }}><Banner kind="warn" icon="!">L&apos;historique compte moins de 10 séances : le score utilise la méthode d&apos;origine (PER 50 %, jour 30 %, liquidité 20 %).</Banner></div>}
        </Reveal>

        <section className="section">
          <Reveal className="section-head"><div><h2>La carte des opportunités</h2><div className="desc">Valorisation (PER) en abscisse, tendance sur 20 séances en ordonnée, taille selon la liquidité</div></div></Reveal>
          <Reveal className="chart-shell" style={{ overflowX: "auto" }}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 560, display: "block" }} role="img" aria-label="Nuage de points PER et tendance">
              <rect x={xs(0)} y={ys(tmax)} width={xs(15) - xs(0)} height={ys(0) - ys(tmax)} fill="rgba(47,220,143,.06)" />
              <text x={xs(0) + 8} y={ys(tmax) + 16} fill="var(--up)" style={{ font: "500 10px var(--f-mono)" }}>PER bas et tendance positive</text>
              {[0, 10, 20, 30, 40, 50, 60].map(x => <g key={x}><line x1={xs(x)} x2={xs(x)} y1={pad} y2={H - pad} stroke="rgba(236,232,255,.06)" /><text x={xs(x)} y={H - pad + 16} textAnchor="middle" fill="var(--muted)" style={{ font: "500 10px var(--f-mono)" }}>{x}</text></g>)}
              <line x1={pad} x2={W - pad} y1={ys(0)} y2={ys(0)} stroke="rgba(236,232,255,.2)" strokeDasharray="4 4" />
              {[tmin, 0, tmax].map(t => <text key={t} x={pad - 8} y={ys(t) + 3} textAnchor="end" fill="var(--muted)" style={{ font: "500 10px var(--f-mono)" }}>{fmtNum(t, 0)} %</text>)}
              <text x={W - pad} y={H - 8} textAnchor="end" fill="var(--muted)" style={{ font: "500 10px var(--f-mono)" }}>PER →</text>
              {pts.map(p => (
                <g key={p.code} onMouseEnter={() => setHover(p.code)} onMouseLeave={() => setHover(null)} onClick={() => (location.href = `/detail?type=action&code=${p.code}`)} style={{ cursor: "pointer" }}>
                  <circle cx={xs(p.s.per!)} cy={ys(p.s.tendance!)} r={5 + Math.sqrt(p.s.liq) * 4} fill={SECT_COL[p.so?.secteur || ""] || "#8a8ea8"} fillOpacity={hover === p.code ? 0.95 : 0.6} stroke="#07080f" />
                  {(hover === p.code || p.s.score >= scored[4]?.s.score) && <text x={xs(p.s.per!) + 10} y={ys(p.s.tendance!) + 4} fill="var(--text)" style={{ font: "600 11px var(--f-mono)" }}>{p.code}</text>}
                </g>
              ))}
            </svg>
            <div className="legend-dots" style={{ marginTop: 10 }}>{SECTEURS.map(s => <span key={s}><i style={{ background: SECT_COL[s] }} />{s}</span>)}</div>
          </Reveal>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <Reveal className="section-head"><h2>Le classement complet</h2></Reveal>
          <div className="filters">
            <input type="search" placeholder="Rechercher…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher" />
            <select value={sect} onChange={e => setSect(e.target.value)} aria-label="Secteur"><option value="">Tous les secteurs</option>{SECTEURS.map(s => <option key={s}>{s}</option>)}</select>
          </div>
          <div className="list-shell">
            {list.map(r => (
              <div className="score-row" key={r.code} onClick={() => (location.href = `/detail?type=action&code=${r.code}`)}>
                <div className="rank">#{scored.indexOf(r) + 1}</div>
                <div>
                  <div><span className="code-badge">{r.code}</span> <span className="dim" style={{ fontSize: ".86rem", marginLeft: 6 }}>{niceName(r.a.nom)}</span></div>
                  <div className="score-bar-track"><span className="seg-v" style={{ width: `${r.s.scoreVal * r.s.w.val}%` }} /><span className="seg-t" style={{ width: `${r.s.scoreTendance * r.s.w.tend}%` }} /><span className="seg-m" style={{ width: `${r.s.scoreMomentum * r.s.w.mom}%` }} /><span className="seg-l" style={{ width: `${r.s.scoreLiquidite * r.s.w.liq}%` }} /></div>
                  <div className="muted" style={{ fontSize: ".72rem", marginTop: 5 }}>Valorisation {r.s.scoreVal} · Tendance {r.s.scoreTendance} · Jour {r.s.scoreMomentum} · Liquidité {r.s.scoreLiquidite}</div>
                </div>
                <div className="num px-col" style={{ textAlign: "right" }}><div style={{ fontWeight: 600 }}>{fmtNum(r.l.cours)} FCFA</div><div className={pctClass(r.l.variation)}>{fmtPct(r.l.variation)}</div></div>
                <div className="score-val">{r.s.score}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <Reveal className="section-head"><h2>Ce que ce score ne mesure pas</h2></Reveal>
          <div className="grid-3">
            <div className="card"><h3>Les dividendes</h3><p>Le rendement n&apos;est pas publié dans les données de séance : consultez les rapports des sociétés cotées sur brvm.org.</p></div>
            <div className="card"><h3>La qualité du bilan</h3><p>Dette, trésorerie, croissance du chiffre d&apos;affaires : à analyser dans les états financiers officiels.</p></div>
            <div className="card"><h3>Votre situation</h3><p>Objectif, horizon, tolérance au risque : seul un professionnel agréé peut vous conseiller. <Link className="link" href="/sgi">Trouver une SGI</Link></p></div>
          </div>
        </section>
      </>}
    </>
  );
}
