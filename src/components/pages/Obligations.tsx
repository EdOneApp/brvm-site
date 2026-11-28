"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useMarket } from "@/lib/market";
import { Freshness, PageHero, Reveal, Skeleton } from "@/components/ui";
import SortTable from "@/components/SortTable";
import RowCard from "@/components/RowCard";
import Donut from "@/components/charts/Donut";
import { fmtFCFA, fmtNum } from "@/lib/format";
import { OBL_LABEL, obligationType } from "@/lib/societes";

type R = { code: string; nom: string; type: string; tk: "etat" | "titrisation" | "institution"; dateEmission: string; cours: number; couponCouru: number; coupon: number | null; fin: number | null };
const TAG = { etat: "tag-kola", titrisation: "tag-indigo", institution: "tag-nul" };

export default function Obligations() {
  const d = useMarket();
  const [q, setQ] = useState(""); const [chip, setChip] = useState("all");
  const rows: R[] = useMemo(() => d ? Object.entries(d.obligations).map(([code, s]) => {
    const l = s.history[s.history.length - 1], tk = obligationType(code);
    const cp = s.nom.match(/(\d+[.,]\d+)\s*%/); const yr = s.nom.match(/(\d{4})\s*-\s*(\d{4})/);
    return { code, nom: s.nom, type: OBL_LABEL[tk], tk, dateEmission: s.dateEmission || "", cours: l.cours, couponCouru: l.couponCouru || 0, coupon: cp ? parseFloat(cp[1].replace(",", ".")) : null, fin: yr ? +yr[2] : null };
  }) : [], [d]);
  const nq = q.trim().toLowerCase();
  const f = rows.filter(r => (!nq || r.code.toLowerCase().includes(nq) || r.nom.toLowerCase().includes(nq)) && (chip === "all" || r.tk === chip));
  const counts = { etat: rows.filter(r => r.tk === "etat").length, titrisation: rows.filter(r => r.tk === "titrisation").length, institution: rows.filter(r => r.tk === "institution").length };
  const coupons = rows.map(r => r.coupon).filter((x): x is number => x !== null);
  const avg = coupons.length ? coupons.reduce((s, x) => s + x, 0) / coupons.length : null;
  const byYear: Record<number, number> = {}; rows.forEach(r => r.fin && (byYear[r.fin] = (byYear[r.fin] || 0) + 1));
  const years = Object.entries(byYear).sort(); const maxY = Math.max(1, ...years.map(([, n]) => n));
  return (
    <>
      <PageHero eyebrow={`${rows.length || "…"} lignes obligataires`} title="Obligations" lead={<>Emprunts des États de l&apos;Union, d&apos;institutions régionales, d&apos;entreprises et titrisations (FCTC). Le type est déduit du préfixe du code : vérifiez toujours la note d&apos;information officielle. <Link href="/lexique?q=obligation" className="link">Comprendre les obligations</Link></>} />
      <Freshness market={d?.market} />
      {d && (
        <div className="grid-2" style={{ marginBottom: 26 }}>
          <Reveal className="card" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
            <Donut size={170} label={String(rows.length)} sub="LIGNES" slices={[{ label: "État", value: counts.etat, color: "#d8b36a" }, { label: "Titrisation", value: counts.titrisation, color: "#1fa37a" }, { label: "Institution", value: counts.institution, color: "#8c9a93" }]} />
            <div className="donut-legend" style={{ flex: 1, minWidth: 180 }}>
              <div><i style={{ background: "#d8b36a" }} />États / Trésors publics<span className="v">{counts.etat}</span></div>
              <div><i style={{ background: "#1fa37a" }} />Titrisations (FCTC)<span className="v">{counts.titrisation}</span></div>
              <div><i style={{ background: "#8c9a93" }} />Institutions et privés<span className="v">{counts.institution}</span></div>
              {avg !== null && <div style={{ marginTop: 8 }}>Coupon moyen affiché<span className="v">{fmtNum(avg, 2)} %</span></div>}
            </div>
          </Reveal>
          <Reveal className="card" delay={0.08}>
            <div className="k-label" style={{ marginBottom: 14 }}>Échéancier : lignes par année de dernière échéance</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 130 }}>
              {years.map(([y, n]) => <div key={y} title={`${y} : ${n}`} style={{ flex: 1, height: `${(n / maxY) * 100}%`, background: "linear-gradient(var(--indigo-2),var(--indigo-deep))", borderRadius: "4px 4px 0 0", minWidth: 4 }} />)}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }} className="muted mono"><span>{years[0]?.[0]}</span><span>{years.at(-1)?.[0]}</span></div>
          </Reveal>
        </div>
      )}
      <div className="filters">
        <input type="search" placeholder="Rechercher un code ou un émetteur…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher" />
        {[["all", "Toutes"], ["etat", "État / Trésor"], ["titrisation", "Titrisation (FCTC)"], ["institution", "Institution / Privée"]].map(([k, l]) => <button key={k} className={`chip${chip === k ? " active" : ""}`} onClick={() => setChip(k)}>{l}</button>)}
        <span className="count-pill">{f.length} résultats</span>
      </div>
      {!d ? <Skeleton h={600} /> : (
        <SortTable<R> rows={f} initial={{ key: "code", dir: "asc" }} onRow={r => `/detail?type=obligation&code=${encodeURIComponent(r.code)}`}
          cols={[
            { key: "code", label: "Code", render: r => <span className="code-badge">{r.code}</span> },
            { key: "nom", label: "Emprunt", render: r => <span className="name-cell">{r.nom}</span> },
            { key: "type", label: "Type", render: r => <span className={`tag ${TAG[r.tk]}`}>{r.type}</span> },
            { key: "coupon", label: "Coupon", num: true, render: r => (r.coupon !== null ? fmtNum(r.coupon, 2) + " %" : "—") },
            { key: "dateEmission", label: "Émission", num: true },
            { key: "cours", label: "Cours", num: true, render: r => fmtNum(r.cours, 2) },
            { key: "couponCouru", label: "Coupon couru", num: true, render: r => fmtNum(r.couponCouru, 2) },
          ]}
          card={r => <RowCard href={`/detail?type=obligation&code=${encodeURIComponent(r.code)}`} code={r.code} title={r.nom} tag={r.type} tagCls={TAG[r.tk]} price={fmtFCFA(r.cours, 2)} extras={[["Coupon", r.coupon !== null ? fmtNum(r.coupon, 2) + " %" : "—"], ["Émission", r.dateEmission || "—"], ["Coupon couru", fmtNum(r.couponCouru, 2)]]} />}
        />
      )}
    </>
  );
}
