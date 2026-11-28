"use client";
import { useMarket } from "@/lib/market";
import { fmtCompact, fmtDate, fmtNum } from "@/lib/format";
export default function LiveStats() {
  const d = useMarket();
  const items: [string, string][] = d ? [
    ["Sociétés cotées", String(Object.keys(d.actions).length)],
    ["Lignes obligataires", String(Object.keys(d.obligations).length)],
    ["Capitalisation actions", fmtCompact(d.market.capitalisationActions)],
    ["BRVM Composite", fmtNum(d.indices.BRVMC?.history.at(-1)?.cloture, 2)],
  ] : [["Sociétés cotées", "…"], ["Lignes obligataires", "…"], ["Capitalisation actions", "…"], ["BRVM Composite", "…"]];
  return <><div className="hero-stats">{items.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>{d && <p className="muted" style={{ fontSize: ".76rem", marginTop: 10 }}>Données de la séance du {fmtDate(d.market.date)}.</p>}</>;
}
