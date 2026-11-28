import Link from "next/link";
import { Reveal } from "@/components/ui";
import { TIMELINE } from "@/data/editorial";
export const metadata = { title: "Histoire de la BRVM", description: "De la Bourse des Valeurs d'Abidjan (1976) à la cotation en continu et aux nouveaux indices : la chronologie officielle de la BRVM." };
export default function Page() {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">Chronologie officielle</span></Reveal>
        <Reveal delay={0.06}><h1>L&apos;histoire de la BRVM</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">Cinquante ans d&apos;histoire financière ouest-africaine : du traité de l&apos;UMOA à la Bourse des Valeurs d&apos;Abidjan, puis à la naissance d&apos;une bourse partagée par huit pays.</p></Reveal>
      </section>
      <div className="grid-2" style={{ gridTemplateColumns: "1.3fr 1fr", alignItems: "start", gap: 40 }}>
        <div className="timeline">{TIMELINE.map((t, i) => <Reveal key={t.date} delay={Math.min(i, 4) * 0.04} className="tl-item"><div className="tl-date">{t.date}</div><h3>{t.titre}</h3><p>{t.texte}</p></Reveal>)}</div>
        <div style={{ position: "sticky", top: 120, display: "grid", gap: 16 }}>
          <Reveal className="photo" style={{ aspectRatio: "4/5" }}><img src="/media/abidjan-city.jpg" alt="Abidjan, vue de la ville" loading="lazy" /></Reveal>
          <Reveal className="card"><span className="quote-mark">“</span><p style={{ fontSize: "1.02rem", color: "var(--text)" }}>La BRVM est née de la volonté de huit États de mettre en commun leur épargne pour financer leurs entreprises et leurs investissements.</p><p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Les sociétés de l&apos;ancienne Bourse des Valeurs d&apos;Abidjan ont rejoint la BRVM : beaucoup y sont cotées depuis la première séance du 16 septembre 1998. <Link className="link" href="/societes">Voir les sociétés</Link></p></Reveal>
        </div>
      </div>
      <p className="src">Sources : page « Historique » de <a href="https://www.brvm.org/fr/historique" target="_blank" rel="noopener">brvm.org</a> ; avis de la BRVM sur la réorganisation des compartiments (2023) et la nouvelle nomenclature sectorielle (2025).</p>
    </>
  );
}
