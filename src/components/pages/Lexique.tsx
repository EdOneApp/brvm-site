"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/ui";
import { CATS, GLOSSAIRE } from "@/data/glossaire";
import { norm } from "@/lib/format";

export default function Lexique() {
  const sp = useSearchParams();
  const [q, setQ] = useState(""); const [cat, setCat] = useState<string>("");
  useEffect(() => { const x = sp.get("q"); if (x) setQ(x); }, [sp]);
  const list = useMemo(() => { const n = norm(q).trim(); return GLOSSAIRE.filter(g => (!cat || g.cat === cat) && (!n || norm(g.term).includes(n) || norm(g.def).includes(n))).sort((a, b) => a.term.localeCompare(b.term, "fr")); }, [q, cat]);
  return (
    <>
      <PageHero eyebrow="Comprendre avant d'investir" title="Le lexique de la bourse" lead={`${GLOSSAIRE.length} termes expliqués simplement : le marché, les actions, les obligations, les fonds, les ordres, l'analyse et les acteurs de la BRVM.`} />
      <div className="filters"><input type="search" placeholder="Rechercher un terme ou un mot…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher un terme" /><span className="count-pill">{list.length} terme{list.length > 1 ? "s" : ""}</span></div>
      <div className="filters" style={{ marginTop: -6 }}>
        <button className={`chip${!cat ? " active" : ""}`} onClick={() => setCat("")}>Tous</button>
        {CATS.map(c => <button key={c} className={`chip${cat === c ? " active" : ""}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <dl className="glossary-grid">
        {list.map(g => (
          <div className="glossary-item" key={g.term} id={g.term}>
            <div className="k-label" style={{ marginBottom: 8 }}>{g.cat}</div>
            <dt>{g.term}</dt><dd>{g.def}</dd>
            {g.voir && <Link className="link" href={g.voir} style={{ marginTop: 10, fontSize: ".85rem" }}>En savoir plus →</Link>}
          </div>
        ))}
      </dl>
      <p className="muted" style={{ fontSize: ".8rem", marginTop: 20 }}>Définitions pédagogiques, simplifiées. Les définitions réglementaires complètes figurent dans le Règlement général de la BRVM et les textes de l&apos;AMF-UMOA.</p>
    </>
  );
}
