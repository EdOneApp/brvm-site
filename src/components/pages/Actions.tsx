"use client";
import { useMemo, useState } from "react";
import { useMarket } from "@/lib/market";
import { Freshness, PageHero, Reveal, Skeleton } from "@/components/ui";
import SortTable from "@/components/SortTable";
import RowCard from "@/components/RowCard";
import Spark from "@/components/charts/Spark";
import { arrow, fmtCompact, fmtFCFA, fmtNum, fmtPct, niceName, pctClass, tagClass } from "@/lib/format";
import { SECTEURS, societe } from "@/lib/societes";
import { perf } from "@/lib/analytics";

type R = { code: string; nom: string; secteur: string; pays: string; cours: number; variation: number; p20: number | null; per: number | null; capGlob: number; volValeur: number; spark: number[] };

export default function Actions() {
  const d = useMarket();
  const [q, setQ] = useState(""); const [chip, setChip] = useState("all"); const [sect, setSect] = useState(""); const [pays, setPays] = useState("");
  const rows: R[] = useMemo(() => d ? Object.entries(d.actions).map(([code, s]) => {
    const l = s.history[s.history.length - 1], so = societe(code);
    return { code, nom: niceName(s.nom), secteur: so?.secteur || "—", pays: so?.pays || "—", cours: l.cours, variation: l.variation, p20: perf(s.history, "cours", 20), per: l.per ?? null, capGlob: l.capGlob || 0, volValeur: l.volValeur || 0, spark: s.history.slice(-30).map(p => p.cours) };
  }) : [], [d]);
  const paysList = Array.from(new Set(rows.map(r => r.pays))).sort();
  const nq = q.trim().toLowerCase();
  const filtered = rows.filter(r => (!nq || r.code.toLowerCase().includes(nq) || r.nom.toLowerCase().includes(nq)) && (chip === "all" || (chip === "up" ? r.variation > 0 : chip === "down" ? r.variation < 0 : r.variation === 0)) && (!sect || r.secteur === sect) && (!pays || r.pays === pays));
  return (
    <>
      <PageHero eyebrow={`${rows.length || 48} sociétés cotées`} title="Actions" lead="Toutes les actions de la BRVM : cours, variation, tendance sur 20 séances, PER, capitalisation et valeur échangée. Cliquez une ligne pour la fiche détaillée." />
      <Freshness market={d?.market} />
      <Reveal className="filters">
        <input type="search" placeholder="Rechercher un code ou une société…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher" />
        <select value={sect} onChange={e => setSect(e.target.value)} aria-label="Secteur"><option value="">Tous les secteurs</option>{SECTEURS.map(s => <option key={s}>{s}</option>)}</select>
        <select value={pays} onChange={e => setPays(e.target.value)} aria-label="Pays"><option value="">Tous les pays</option>{paysList.map(s => <option key={s}>{s}</option>)}</select>
      </Reveal>
      <div className="filters" style={{ marginTop: -8 }}>
        {[["all", "Toutes"], ["up", "En hausse"], ["down", "En baisse"], ["flat", "Stables"]].map(([k, l]) => <button key={k} className={`chip${chip === k ? " active" : ""}`} onClick={() => setChip(k)}>{l}</button>)}
        <span className="count-pill">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
      </div>
      {!d ? <Skeleton h={600} /> : (
        <SortTable<R> rows={filtered} initial={{ key: "capGlob", dir: "desc" }} onRow={r => `/detail?type=action&code=${r.code}`}
          cols={[
            { key: "code", label: "Code", render: r => <span className="code-badge">{r.code}</span> },
            { key: "nom", label: "Société", render: r => <><div>{r.nom}</div><div className="muted" style={{ fontSize: ".76rem" }}>{r.secteur} · {r.pays}</div></> },
            { key: "cours", label: "Cours", num: true, render: r => fmtNum(r.cours) },
            { key: "variation", label: "Var. jour", num: true, render: r => <span className={pctClass(r.variation)}>{arrow(r.variation)} {fmtPct(r.variation)}</span> },
            { key: "p20", label: "20 séances", num: true, render: r => <span className={pctClass(r.p20)}>{fmtPct(r.p20)}</span> },
            { key: "spark", label: "Tendance", num: true, sortable: false, render: r => <div style={{ width: 90, marginLeft: "auto" }}><Spark values={r.spark} /></div> },
            { key: "per", label: "PER", num: true, render: r => (r.per ? fmtNum(r.per, 2) : "—") },
            { key: "capGlob", label: "Capitalisation", num: true, render: r => fmtCompact(r.capGlob) },
            { key: "volValeur", label: "Valeur échangée", num: true, render: r => fmtCompact(r.volValeur) },
          ]}
          card={r => <RowCard href={`/detail?type=action&code=${r.code}`} code={r.code} title={r.nom} tag={`${arrow(r.variation)} ${fmtPct(r.variation)}`} tagCls={tagClass(r.variation)} price={fmtFCFA(r.cours)} extras={[["20 séances", fmtPct(r.p20)], ["PER", r.per ? fmtNum(r.per, 2) : "—"], ["Capitalisation", fmtCompact(r.capGlob)], ["Valeur échangée", fmtCompact(r.volValeur)]]} />}
        />
      )}
      <p className="muted" style={{ fontSize: ".8rem", marginTop: 14 }}>Cours en FCFA. Source : brvm.org, historisé par Xofa. Le PER n&apos;est pas affiché quand le bénéfice est négatif ou non publié.</p>
    </>
  );
}
