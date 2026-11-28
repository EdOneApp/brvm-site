"use client";
import Link from "next/link";
import { useState } from "react";
import { useMarket } from "@/lib/market";
import { PageHero, Reveal } from "@/components/ui";
import Spark from "@/components/charts/Spark";
import { SECTEURS, SECT_COL, SOCIETES, profil } from "@/lib/societes";
import { fmtCompact, fmtNum, fmtPct, pctClass } from "@/lib/format";

export default function Societes() {
  const d = useMarket();
  const [sect, setSect] = useState(""); const [pays, setPays] = useState(""); const [q, setQ] = useState("");
  const codes = Object.keys(SOCIETES).sort();
  const paysList = Array.from(new Set(Object.values(SOCIETES).map(s => s.pays))).sort();
  const f = codes.filter(c => { const s = SOCIETES[c]; const n = (s.nomComplet || "") + " " + c + " " + (d?.actions[c]?.nom || "") + " " + s.activite; return (!sect || s.secteur === sect) && (!pays || s.pays === pays) && (!q || n.toLowerCase().includes(q.toLowerCase())); });
  const count = (s: string) => codes.filter(c => SOCIETES[c].secteur === s).length;
  return (
    <>
      <PageHero eyebrow={`${codes.length} sociétés cotées · 7 secteurs`} title="Les sociétés cotées à la BRVM" lead="Qui fait quoi à la cote : métier, services, secteur officiel, pays et date d'introduction en bourse de chaque société, avec ses cours en direct." />
      <div className="grid-4" style={{ marginBottom: 26 }}>
        {SECTEURS.slice(0, 4).map(s => <button key={s} className="card" style={{ textAlign: "left", cursor: "pointer", borderColor: sect === s ? SECT_COL[s] : undefined }} onClick={() => setSect(sect === s ? "" : s)}><div className="k-label">{s}</div><div className="big-num" style={{ color: SECT_COL[s] }}>{count(s)}</div></button>)}
      </div>
      <div className="filters">
        <input type="search" placeholder="Rechercher une société, un métier…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher" />
        <select value={sect} onChange={e => setSect(e.target.value)} aria-label="Secteur"><option value="">Tous les secteurs</option>{SECTEURS.map(s => <option key={s}>{s}</option>)}</select>
        <select value={pays} onChange={e => setPays(e.target.value)} aria-label="Pays"><option value="">Tous les pays</option>{paysList.map(s => <option key={s}>{s}</option>)}</select>
        <span className="count-pill">{f.length} sociétés</span>
      </div>
      <div className="card-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))" }}>
        {f.map((c, k) => { const s = SOCIETES[c], a = d?.actions[c], l = a?.history[a.history.length - 1], pr = profil(c); return (
          <Reveal key={c} delay={Math.min(k, 8) * 0.03}><Link className="card" href={`/societes/${c}`} style={{ height: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="code-badge">{c}</span>{l && <span className={`tag ${l.variation > 0 ? "tag-up" : l.variation < 0 ? "tag-down" : "tag-nul"}`}>{fmtPct(l.variation)}</span>}</div>
            <h3 style={{ margin: 0, fontSize: "1rem" }}>{s.nomComplet || a?.nom || c}</h3>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><span className="tag" style={{ background: SECT_COL[s.secteur] + "22", color: SECT_COL[s.secteur] }}>{s.secteur}</span><span className="tag tag-line">{s.pays}</span></div>
            <p style={{ fontSize: ".86rem", flex: 1 }}>{pr ? pr.texte.split(". ")[0] + "." : s.activite}</p>
            {a && <><Spark values={a.history.slice(-40).map(p => p.cours)} h={34} /><div className="num" style={{ display: "flex", justifyContent: "space-between", fontSize: ".84rem" }}><span>{fmtNum(l!.cours)} FCFA</span><span className="muted">cap. {fmtCompact(l!.capGlob)}</span></div></>}
          </Link></Reveal>
        ); })}
      </div>
      <p className="muted" style={{ fontSize: ".8rem", marginTop: 20 }}>Secteurs : nomenclature officielle de la BRVM. Dates d&apos;introduction : fiches émetteurs publiées sur brvm.org. Présentations : rédaction Xofa, sans chiffre financier.</p>
    </>
  );
}
