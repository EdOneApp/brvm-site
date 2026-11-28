import Link from "next/link";
import { Reveal, Banner } from "@/components/ui";
export const metadata = { title: "FCP, SICAV et OPCVM : investir via un fonds", description: "Comprendre les OPCVM de l'UEMOA : FCP, SICAV, valeur liquidative, types de fonds, frais, et le rôle des SGO et des dépositaires." };
const TYPES = [["Monétaire", "Placements à court terme, peu risqués", 15], ["Obligataire", "Principalement des obligations, pour un revenu régulier", 40], ["Diversifié", "Un mélange d'actions, d'obligations et de liquidités", 60], ["Actions", "Principalement des actions, plus volatil, sur le long terme", 85]] as const;
export default function Page() {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">Gestion collective</span></Reveal>
        <Reveal delay={0.06}><h1>FCP, SICAV et OPCVM : investir à plusieurs.</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">Un OPCVM (Organisme de Placement Collectif en Valeurs Mobilières) regroupe l&apos;épargne de nombreux investisseurs et la confie à des professionnels, qui la placent dans un portefeuille diversifié d&apos;actions et d&apos;obligations.</p></Reveal>
      </section>
      <div className="grid-2">
        <Reveal className="card feature"><div className="k-label">FCP</div><h3 style={{ marginTop: 10 }}>Fonds Commun de Placement</h3><p>Une copropriété de valeurs mobilières, sans personnalité morale. Vous détenez des parts ; le fonds est géré par une SGO et ses actifs sont conservés par un dépositaire.</p></Reveal>
        <Reveal className="card feature kola" delay={0.06}><div className="k-label">SICAV</div><h3 style={{ marginTop: 10 }}>Société d&apos;Investissement à Capital Variable</h3><p>Un OPCVM constitué en société : les investisseurs en sont actionnaires et peuvent voter. Son capital varie en permanence au rythme des souscriptions et des rachats.</p></Reveal>
      </div>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Le mécanisme</span><h2>La valeur liquidative</h2></div></Reveal>
        <div className="grid-3">
          <div className="card"><div className="big-num">Actif net</div><p style={{ marginTop: 8 }}>La valeur de tous les titres et liquidités du fonds, moins ses dettes et frais.</p></div>
          <div className="card"><div className="big-num">÷ Nombre de parts</div><p style={{ marginTop: 8 }}>Le nombre total de parts détenues par l&apos;ensemble des porteurs.</p></div>
          <div className="card"><div className="big-num" style={{ color: "var(--kola-2)" }}>= Valeur liquidative</div><p style={{ marginTop: 8 }}>Le prix d&apos;une part, auquel on souscrit et on rachète.</p></div>
        </div>
      </section>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Du plus prudent au plus dynamique</span><h2>Les grandes familles de fonds</h2></div></Reveal>
        <div className="bars">{TYPES.map(([t, p, r]) => (
          <Reveal key={t} className="bar-row" style={{ gridTemplateColumns: "160px 1fr 1fr" }}><b>{t}</b><span className="bar-track"><span className="bar-fill" style={{ left: 0, width: `${r}%`, background: "linear-gradient(90deg,var(--up),var(--kola),var(--down))" }} /></span><span className="dim" style={{ fontSize: ".86rem" }}>{p}</span></Reveal>
        ))}</div>
        <p className="muted" style={{ fontSize: ".78rem", marginTop: 10 }}>Barre : niveau de risque relatif, à titre indicatif. Le prospectus de chaque fonds indique son profil de risque réel.</p>
      </section>
      <section className="section">
        <div className="grid-3">
          <Reveal className="card"><h3>Les avantages</h3><p>Diversification immédiate, gestion professionnelle, accès avec de petits montants, pas de décision titre par titre.</p></Reveal>
          <Reveal className="card" delay={0.05}><h3>Les contreparties</h3><p>Frais de gestion annuels, parfois des droits d&apos;entrée ou de sortie, et aucune garantie de performance.</p></Reveal>
          <Reveal className="card" delay={0.1}><h3>Avant de souscrire</h3><p>Lisez le prospectus : objectif, stratégie, risques, frais, durée de placement recommandée. Vérifiez l&apos;agrément de la SGO.</p></Reveal>
        </div>
      </section>
      <section className="section">
        <Reveal className="cta-band"><div><h2>Trouver une société de gestion</h2><p>L&apos;annuaire publié par la BRVM liste les SGO de l&apos;Union, avec leurs coordonnées.</p></div><Link href="/sgi#sgo" className="btn btn-kola">Voir les SGO <span className="arr">→</span></Link></Reveal>
      </section>
      <Banner>Les OPCVM de l&apos;UEMOA sont agréés et contrôlés par l&apos;AMF-UMOA. Contenu pédagogique, à compléter par le prospectus du fonds et l&apos;avis d&apos;un professionnel.</Banner>
    </>
  );
}
