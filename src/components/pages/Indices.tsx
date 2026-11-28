"use client";
import Link from "next/link";
import { useMarket } from "@/lib/market";
import { Freshness, PageHero, Reveal, Skeleton } from "@/components/ui";
import Spark from "@/components/charts/Spark";
import MultiLine from "@/components/charts/MultiLine";
import { arrow, fmtDate, fmtNum, fmtPct, pctClass, tagClass } from "@/lib/format";
import { SECT_COL, indexName } from "@/lib/societes";
import { perf, volatility } from "@/lib/analytics";

export default function Indices() {
  const d = useMarket();
  const list = d ? Object.entries(d.indices).map(([code, i]) => ({ code, ...i, l: i.history[i.history.length - 1] })) : [];
  const main = list.filter(i => i.categorie === "principal"), sect = list.filter(i => i.categorie === "sectoriel").sort((a, b) => b.l.variation - a.l.variation), tr = list.filter(i => i.categorie === "total-return");
  const Card = ({ i }: { i: typeof list[number] }) => { const p = perf(i.history, "cloture", "all"); return (
    <Link href={`/detail?type=indice&code=${i.code}`} className="card idx-card">
      <div className="row"><div className="nm">{indexName(i.code, i.nom)}</div><span className={`tag ${tagClass(i.l.variation)}`}>{fmtPct(i.l.variation)}</span></div>
      <div className="big-num">{fmtNum(i.l.cloture, 2)}</div>
      <div style={{ marginTop: 12 }}><Spark values={i.history.slice(-120).map(p => p.cloture)} h={50} /></div>
      <div className="muted" style={{ fontSize: ".76rem", marginTop: 6 }}>Clôture préc. {fmtNum(i.l.cloturePrec, 2)} · depuis le {fmtDate(i.history[0].date)} <span className={pctClass(p)}>{fmtPct(p)}</span></div>
    </Link>
  ); };
  return (
    <>
      <PageHero eyebrow="Indices principaux · sectoriels · total return" title="Indices BRVM" lead="Le BRVM Composite couvre toute la cote ; le BRVM 30 suit les trente valeurs les plus liquides ; le BRVM Prestige et le BRVM Principal suivent leurs compartiments. Les sept indices sectoriels découpent le marché par activité." />
      <Freshness market={d?.market} />
      {!d ? <Skeleton h={400} /> : <>
        <section className="section" style={{ paddingTop: 10 }}>
          <Reveal className="section-head"><h2>Indices principaux</h2></Reveal>
          <div className="grid-4">{main.map((i, k) => <Reveal key={i.code} delay={k * 0.05}><Card i={i} /></Reveal>)}</div>
        </section>
        <section className="section">
          <Reveal className="section-head"><div><h2>Les secteurs face à face</h2><div className="desc">Base 100 au début de l&apos;historique collecté</div></div></Reveal>
          <Reveal className="chart-shell"><MultiLine lines={sect.map(s => ({ name: indexName(s.code), color: SECT_COL[indexName(s.code)] || "#8a8ea8", points: s.history.map(p => ({ date: p.date, value: p.cloture })) }))} /></Reveal>
        </section>
        <section className="section">
          <Reveal className="section-head"><div><h2>Indices sectoriels</h2><div className="desc">Classés par variation de la séance</div></div></Reveal>
          <div className="table-shell cards-on-mobile">
            <table className="data"><thead><tr><th>Secteur</th><th className="num">Clôture</th><th className="num">Var. jour</th><th className="num">20 séances</th><th className="num">Depuis le début</th><th className="num">Volatilité</th><th className="num">Tendance</th></tr></thead>
              <tbody>{sect.map(i => (
                <tr key={i.code} onClick={() => (location.href = `/detail?type=indice&code=${i.code}`)}>
                  <td><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: SECT_COL[indexName(i.code)], marginRight: 10 }} />{indexName(i.code)}</td>
                  <td className="num">{fmtNum(i.l.cloture, 2)}</td>
                  <td className={`num ${pctClass(i.l.variation)}`}>{arrow(i.l.variation)} {fmtPct(i.l.variation)}</td>
                  <td className={`num ${pctClass(perf(i.history, "cloture", 20))}`}>{fmtPct(perf(i.history, "cloture", 20))}</td>
                  <td className={`num ${pctClass(perf(i.history, "cloture", "all"))}`}>{fmtPct(perf(i.history, "cloture", "all"))}</td>
                  <td className="num">{fmtPct(volatility(i.history, "cloture"), 1).replace("+", "")}</td>
                  <td className="num" style={{ width: 110 }}><Spark values={i.history.slice(-60).map(p => p.cloture)} /></td>
                </tr>
              ))}</tbody></table>
          </div>
          <div className="mobile-cards">{sect.map(i => <Card key={i.code} i={i} />)}</div>
        </section>
        <section className="section">
          <Reveal className="section-head"><div><h2>Indice Total Return</h2><div className="desc">Performance dividendes réinvestis</div></div></Reveal>
          <div className="grid-4">{tr.map(i => <Card key={i.code} i={i} />)}</div>
        </section>
      </>}
    </>
  );
}
