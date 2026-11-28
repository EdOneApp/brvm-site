"use client";
import Link from "next/link";
import { useMarket } from "@/lib/market";
import { arrow, fmtNum, fmtPct, pctClass } from "@/lib/format";

export default function Ticker() {
  const d = useMarket();
  if (!d) return <div className="ticker" aria-hidden="true"><div className="ticker-track"><span className="ticker-item">Chargement du marché…</span></div></div>;
  const list = Object.entries(d.actions).map(([code, s]) => ({ code, l: s.history[s.history.length - 1] })).sort((a, b) => b.l.variation - a.l.variation);
  const items = (k: string) => list.map(({ code, l }) => (
    <Link key={k + code} className="ticker-item" href={`/detail?type=action&code=${code}`} tabIndex={-1}>
      <span className="code">{code}</span><span className="num">{fmtNum(l.cours)}</span><span className={`${pctClass(l.variation)} num`}>{arrow(l.variation)} {fmtPct(l.variation)}</span>
    </Link>
  ));
  return <div className="ticker" aria-label="Défilement des cours"><div className="ticker-track">{items("a")}{items("b")}</div></div>;
}
