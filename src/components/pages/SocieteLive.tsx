"use client";
import Link from "next/link";
import { useMarket } from "@/lib/market";
import { Skeleton } from "@/components/ui";
import PriceChart from "@/components/charts/PriceChart";
import { arrow, fmtCompact, fmtDate, fmtNum, fmtPct, niceName, tagClass } from "@/lib/format";
import { perf } from "@/lib/analytics";
import { computeScore } from "@/lib/score";
import { SOCIETES } from "@/lib/societes";

export default function SocieteLive({ code }: { code: string }) {
  const d = useMarket();
  if (!d) return <Skeleton h={460} />;
  const s = d.actions[code];
  if (!s) return <p className="muted">Pas encore de cours pour ce titre.</p>;
  const l = s.history[s.history.length - 1], so = SOCIETES[code];
  const peers = Object.entries(d.actions).filter(([c]) => c !== code && SOCIETES[c]?.secteur === so?.secteur).slice(0, 4);
  return (
    <>
      <div className="board" style={{ marginBottom: 18 }}>
        <div className="board-cell"><div className="label">Cours · {fmtDate(l.date)}</div><div className="value">{fmtNum(l.cours)}</div><div className={`delta`}><span className={`tag ${tagClass(l.variation)}`}>{arrow(l.variation)} {fmtPct(l.variation)}</span></div></div>
        <div className="board-cell"><div className="label">Capitalisation</div><div className="value">{fmtCompact(l.capGlob)}</div><div className="delta nul">{fmtNum(l.capGlobPct, 2)} % de la cote</div></div>
        <div className="board-cell"><div className="label">PER</div><div className="value">{l.per ? fmtNum(l.per, 2) : "n/d"}</div><div className="delta nul">Sur 20 séances : {fmtPct(perf(s.history, "cours", 20))}</div></div>
        <div className="board-cell"><div className="label">Score bons plans</div><div className="value">{computeScore(s).score}/100</div><div className="delta nul">indicatif</div></div>
      </div>
      <PriceChart points={s.history.map(p => ({ date: p.date, value: p.cours, volume: p.volValeur }))} />
      <div className="hero-actions">
        <Link className="btn btn-primary" href={`/detail?type=action&code=${code}`}>Analyse détaillée <span className="arr">→</span></Link>
        <Link className="btn" href={`/simulateur?code=${code}`}>Simuler un placement</Link>
        {peers.length > 0 && <Link className="btn" href={`/comparer?codes=${[code, ...peers.slice(0, 2).map(p => p[0])].join(",")}`}>Comparer au secteur</Link>}
      </div>
      {peers.length > 0 && <div className="card-grid" style={{ marginTop: 26 }}>{peers.map(([c, x]) => { const z = x.history[x.history.length - 1]; return <Link key={c} href={`/societes/${c}`} className="card"><span className="code-badge">{c}</span><div style={{ marginTop: 8, fontWeight: 600 }}>{niceName(x.nom)}</div><div className="num" style={{ marginTop: 6 }}>{fmtNum(z.cours)} FCFA <span className={z.variation > 0 ? "up" : z.variation < 0 ? "down" : "nul"}>{fmtPct(z.variation)}</span></div></Link>; })}</div>}
    </>
  );
}
