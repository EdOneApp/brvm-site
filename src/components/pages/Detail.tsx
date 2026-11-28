"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useMarket, type ActionPoint, type IndexPoint, type BondPoint } from "@/lib/market";
import { Banner, Freshness, Reveal, Skeleton } from "@/components/ui";
import PriceChart from "@/components/charts/PriceChart";
import Spark from "@/components/charts/Spark";
import { arrow, fmtCompact, fmtDate, fmtFCFA, fmtNum, fmtPct, niceName, pctClass, tagClass } from "@/lib/format";
import { OBL_LABEL, indexName, obligationType, profil, societe, SECT_INDEX } from "@/lib/societes";
import { betaVsIndex, maxDrawdown, perf, rsi, volatility } from "@/lib/analytics";
import { computeScore } from "@/lib/score";
import { GLOSSAIRE } from "@/data/glossaire";

const def = (t: string) => GLOSSAIRE.find(g => g.term.toLowerCase().startsWith(t.toLowerCase()))?.def || "";
const Metric = ({ l, v, g }: { l: string; v: React.ReactNode; g?: string }) => <div className="metric-cell" title={g ? def(g) : ""}><div className="l">{l}</div><div className="v">{v}</div></div>;
function Perf({ h, field }: { h: Record<string, unknown>[]; field: string }) {
  const items: [string, number | "all"][] = [["5 séances", 5], ["1 mois", 22], ["3 mois", 66], ["Depuis le début", "all"]];
  return <div className="perf-row">{items.map(([l, n]) => { const p = perf(h, field as never, n); return <div className="perf" key={l}><div className="k-label">{l}</div><div className={`v ${pctClass(p)}`}>{fmtPct(p)}</div></div>; })}</div>;
}

export default function Detail() {
  const sp = useSearchParams();
  const type = sp.get("type") || "action", code = sp.get("code") || "";
  const d = useMarket();
  useEffect(() => { if (d) { const e = type === "action" ? d.actions[code] : type === "obligation" ? d.obligations[code] : d.indices[code]; if (e) document.title = `${type === "indice" ? indexName(code, e.nom) : niceName(e.nom)} (${code}) · Xofa`; } }, [d, type, code]);
  if (!d) return <div style={{ paddingTop: 50 }}><Skeleton h={120} /><div style={{ height: 20 }} /><Skeleton h={420} /></div>;

  if (type === "action" && d.actions[code]) {
    const s = d.actions[code], h = s.history, l = h[h.length - 1] as ActionPoint, so = societe(code), pr = profil(code);
    const closes = h.map(p => p.cours), hi = Math.max(...closes), lo = Math.min(...closes);
    const bt = d.indices.BRVMC ? betaVsIndex(h, d.indices.BRVMC.history) : null;
    const r = rsi(closes), vol = volatility(h, "cours"), mdd = maxDrawdown(closes), sc = computeScore(s);
    const flott = l.capGlob ? ((l.capFlott || 0) / l.capGlob) * 100 : null;
    const peers = so ? Object.entries(d.actions).filter(([c]) => c !== code && societe(c)?.secteur === so.secteur).map(([c, x]) => ({ c, x, l: x.history[x.history.length - 1] })).sort((a, b) => (b.l.capGlob || 0) - (a.l.capGlob || 0)).slice(0, 6) : [];
    const sectIdx = so && d.indices[SECT_INDEX[so.secteur]];
    return (
      <>
        <div className="detail-hero">
          <div>
            <Reveal><div className="code-big">ACTION · {code}</div></Reveal>
            <Reveal delay={0.05}><h1>{so?.nomComplet || niceName(s.nom)}</h1></Reveal>
            <Reveal delay={0.1} className="detail-meta">{so && <><span className="tag tag-indigo">{so.secteur}</span><span className="tag tag-line">{so.pays}</span>{so.introduction && <span className="tag tag-line">Cotée depuis le {so.introduction}</span>}</>}</Reveal>
          </div>
          <Reveal className="detail-price" delay={0.1}>
            <div className="px">{fmtNum(l.cours)}<span style={{ fontSize: "1rem", color: "var(--muted)" }}> FCFA</span></div>
            <div className={`tag ${tagClass(l.variation)}`} style={{ marginTop: 8 }}>{arrow(l.variation)} {fmtPct(l.variation)} · séance du {fmtDate(l.date)}</div>
          </Reveal>
        </div>
        <Freshness market={d.market} />
        {s.splits?.map(x => <Banner key={x.date}>Le {fmtDate(x.date)}, le cours a été {x.factor < 1 ? `divisé par environ ${fmtNum(1 / x.factor, 0)}` : `multiplié par environ ${fmtNum(x.factor, 0)}`} sans variation équivalente publiée : il s&apos;agit très probablement d&apos;une opération sur titre (fractionnement ou regroupement d&apos;actions). Les cours antérieurs sont ajustés sur le graphique et dans les calculs pour rester comparables.</Banner>)}
        <Reveal><PriceChart points={h.map(p => ({ date: p.date, value: p.cours, volume: p.volValeur }))} color="#1fa37a" /></Reveal>
        <section className="section" style={{ paddingTop: 28 }}><Perf h={h as never} field="cours" /></section>

        <div className="grid-2">
          <Reveal>
            <div className="section-head"><h2 style={{ fontSize: "1.15rem" }}>Indicateurs de marché</h2></div>
            <div className="metric-grid">
              <Metric l="PER" g="PER" v={l.per ? fmtNum(l.per, 2) : "n/d"} />
              <Metric l="Capitalisation" g="Capitalisation boursière" v={fmtCompact(l.capGlob)} />
              <Metric l="Capitalisation flottante" g="Capitalisation flottante" v={fmtCompact(l.capFlott)} />
              <Metric l="Flottant estimé" g="Flottant" v={flott !== null && flott > 0 ? fmtNum(flott, 1) + " %" : "n/d"} />
              <Metric l="Poids dans la cote" v={fmtNum(l.capGlobPct, 2) + " %"} />
              <Metric l="Titres en circulation" v={fmtNum(l.nbTitres)} />
              <Metric l="Volume (séance)" g="Volume échangé" v={fmtNum(l.volTitres) + " titres"} />
              <Metric l="Valeur échangée" g="Valeur échangée" v={fmtFCFA(l.volValeur)} />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="section-head"><h2 style={{ fontSize: "1.15rem" }}>Analyse sur l&apos;historique</h2><span className="desc">{h.length} séances</span></div>
            <div className="metric-grid">
              <Metric l="Plus haut" v={fmtNum(hi)} /><Metric l="Plus bas" v={fmtNum(lo)} />
              <Metric l="Volatilité annualisée" g="Volatilité" v={vol !== null ? fmtNum(vol, 1) + " %" : "n/d"} />
              <Metric l="Pire repli (drawdown)" g="Drawdown" v={<span className="down">{fmtNum(mdd, 1)} %</span>} />
              <Metric l="RSI 14 séances" g="RSI" v={r !== null ? <>{fmtNum(r, 0)} <span className="muted" style={{ fontSize: ".75rem" }}>{r > 70 ? "surachat" : r < 30 ? "survente" : "neutre"}</span></> : "n/d"} />
              <Metric l="Bêta vs Composite" g="Bêta" v={bt?.beta != null ? fmtNum(bt.beta, 2) : "n/d"} />
              <Metric l="Corrélation vs Composite" g="Corrélation" v={bt?.corr != null ? fmtNum(bt.corr, 2) : "n/d"} />
              <Metric l="Score bons plans" v={<Link className="link" href="/bons-plans">{sc.score}/100</Link>} />
            </div>
          </Reveal>
        </div>

        <section className="section">
          <Reveal className="section-head"><h2 style={{ fontSize: "1.15rem" }}>Calculs dérivés</h2></Reveal>
          <div className="grid-3">
            <div className="card"><div className="k-label">Bénéfice net par action estimé</div><div className="big-num">{l.per ? fmtNum(l.cours / l.per) + " FCFA" : "n/d"}</div><p style={{ marginTop: 6, fontSize: ".78rem" }}>= cours ÷ PER</p></div>
            <div className="card"><div className="k-label">Prix moyen de la séance</div><div className="big-num">{l.volTitres ? fmtNum((l.volValeur || 0) / l.volTitres) + " FCFA" : "n/d"}</div><p style={{ marginTop: 6, fontSize: ".78rem" }}>= valeur échangée ÷ titres échangés</p></div>
            <div className="card"><div className="k-label">Valeur boursière de 1 % du capital</div><div className="big-num">{fmtCompact((l.capGlob || 0) / 100)}</div><p style={{ marginTop: 6, fontSize: ".78rem" }}>= capitalisation ÷ 100</p></div>
          </div>
          <div style={{ marginTop: 16 }}><Banner>Ces calculs sont dérivés des données publiques du jour, à but pédagogique. Ils ne remplacent pas les états financiers audités de la société.</Banner></div>
        </section>

        {(pr || so) && (
          <section className="section" style={{ paddingTop: 0 }}>
            <Reveal className="card" style={{ display: "grid", gap: 18 }}>
              <div className="section-head" style={{ margin: 0 }}><h2 style={{ fontSize: "1.15rem" }}>La société</h2><Link className="link" href={`/societes/${code}`}>Présentation complète →</Link></div>
              {pr && <p style={{ fontSize: "1rem" }}>{pr.texte}</p>}
              <div className="hero-actions" style={{ marginTop: 0 }}>
                <Link className="btn btn-sm btn-primary" href={`/simulateur?code=${code}`}>Simuler un placement</Link>
                <Link className="btn btn-sm" href={`/comparer?codes=${code}${peers[0] ? "," + peers[0].c : ""}`}>Comparer</Link>
                <Link className="btn btn-sm" href="/portefeuille">Ajouter à mon portefeuille</Link>
                {so?.fiche && <a className="btn btn-sm btn-ghost" href={so.fiche} target="_blank" rel="noopener">Fiche brvm.org ↗</a>}
              </div>
            </Reveal>
          </section>
        )}

        {peers.length > 0 && (
          <section className="section" style={{ paddingTop: 0 }}>
            <Reveal className="section-head"><div><h2 style={{ fontSize: "1.15rem" }}>Même secteur : {so!.secteur}</h2>{sectIdx && <div className="desc">Indice sectoriel : {fmtNum(sectIdx.history.at(-1)?.cloture, 2)} ({fmtPct(sectIdx.history.at(-1)?.variation)})</div>}</div></Reveal>
            <div className="card-grid">{peers.map(p => (
              <Link key={p.c} className="card" href={`/detail?type=action&code=${p.c}`}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span className="code-badge">{p.c}</span><span className={`tag ${tagClass(p.l.variation)}`}>{fmtPct(p.l.variation)}</span></div>
                <div style={{ marginTop: 10, fontWeight: 600 }}>{niceName(p.x.nom)}</div>
                <div className="num" style={{ marginTop: 6 }}>{fmtNum(p.l.cours)} FCFA</div>
                <div style={{ marginTop: 8 }}><Spark values={p.x.history.slice(-30).map(z => z.cours)} /></div>
              </Link>
            ))}</div>
          </section>
        )}
      </>
    );
  }

  if (type === "obligation" && d.obligations[code]) {
    const s = d.obligations[code], h = s.history, l = h[h.length - 1] as BondPoint, tk = obligationType(code);
    const cp = (s.nom.match(/(\d+[.,]\d+)\s*%/) || [])[1], yrs = s.nom.match(/(\d{4})\s*-\s*(\d{4})/);
    return (
      <>
        <div className="detail-hero">
          <div><div className="code-big">OBLIGATION · {code}</div><h1>{s.nom}</h1><div className="detail-meta"><span className="tag tag-kola">{OBL_LABEL[tk]}</span></div></div>
          <div className="detail-price"><div className="px">{fmtNum(l.cours, 2)}</div><div className="muted" style={{ marginTop: 8 }}>Cours pied de coupon, séance du {fmtDate(l.date)}</div></div>
        </div>
        <Freshness market={d.market} />
        <PriceChart points={h.map(p => ({ date: p.date, value: p.cours }))} color="#d8b36a" decimals={2} showMA={false} />
        <section className="section" style={{ paddingTop: 28 }}>
          <div className="metric-grid">
            <Metric l="Coupon nominal" g="Coupon" v={cp ? cp.replace(".", ",") + " %" : "n/d"} />
            <Metric l="Période" g="Échéance" v={yrs ? `${yrs[1]} – ${yrs[2]}` : "n/d"} />
            <Metric l="Date d'émission" v={s.dateEmission || "n/d"} />
            <Metric l="Coupon couru" g="Coupon couru" v={fmtNum(l.couponCouru, 2)} />
            <Metric l="Dernier paiement" v={l.dernierPaiementDate || "n/d"} />
            <Metric l="Valeur du dernier paiement" v={fmtNum(l.dernierPaiementValeur, 2)} />
            <Metric l="Prix total (pied de coupon + couru)" g="Coupon couru" v={fmtNum(l.cours + (l.couponCouru || 0), 2)} />
            <Metric l="Type d'émetteur" v={OBL_LABEL[tk]} />
          </div>
          <div style={{ marginTop: 18 }}><Banner>Le type d&apos;émetteur est déduit du préfixe du code (EO, TP, SUK pour les États ; F pour les titrisations). Vérifiez toujours la note d&apos;information officielle de l&apos;emprunt. <Link href="/simulateur#obligation">Simuler les coupons d&apos;une obligation</Link>.</Banner></div>
        </section>
      </>
    );
  }

  if (type === "indice" && d.indices[code]) {
    const s = d.indices[code], h = s.history, l = h[h.length - 1] as IndexPoint;
    const closes = h.map(p => p.cloture);
    return (
      <>
        <div className="detail-hero">
          <div><div className="code-big">INDICE · {(s.categorie || "").toUpperCase()}</div><h1>{indexName(code, s.nom)}</h1></div>
          <div className="detail-price"><div className="px">{fmtNum(l.cloture, 2)}</div><div className={`tag ${tagClass(l.variation)}`} style={{ marginTop: 8 }}>{arrow(l.variation)} {fmtPct(l.variation)} · {fmtDate(l.date)}</div></div>
        </div>
        <Freshness market={d.market} />
        <PriceChart points={h.map(p => ({ date: p.date, value: p.cloture }))} color="#3ddc97" decimals={2} unit="points" />
        <section className="section" style={{ paddingTop: 28 }}><Perf h={h as never} field="cloture" /></section>
        <div className="metric-grid">
          <Metric l="Clôture précédente" v={fmtNum(l.cloturePrec, 2)} />
          <Metric l="Variation du jour" g="Variation du jour" v={fmtPct(l.variation)} />
          <Metric l="Plus haut / plus bas" v={`${fmtNum(Math.max(...closes), 2)} / ${fmtNum(Math.min(...closes), 2)}`} />
          <Metric l="Volatilité annualisée" g="Volatilité" v={fmtNum(volatility(h, "cloture"), 1) + " %"} />
          <Metric l="Pire repli" g="Drawdown" v={fmtNum(maxDrawdown(closes), 1) + " %"} />
          <Metric l="Variation annuelle publiée" g="Variation YTD" v={fmtPct(l.ytd)} />
        </div>
      </>
    );
  }

  return (
    <div style={{ padding: "80px 0", textAlign: "center" }}>
      <h1>Titre introuvable</h1>
      <p className="muted">Le code « {code} » ne correspond à aucune valeur BRVM connue.</p>
      <Link href="/actions" className="btn btn-primary" style={{ marginTop: 16 }}>← Retour aux actions</Link>
    </div>
  );
}
