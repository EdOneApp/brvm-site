import Link from "next/link";
import { Reveal, Banner } from "@/components/ui";
export const metadata = { title: "Débuter en bourse à la BRVM : le guide pas à pas", description: "Comment investir à la BRVM quand on n'y connaît rien : comprendre, choisir une SGI, ouvrir un compte-titres, passer son premier ordre, suivre et diversifier." };
const STEPS = [
  ["Comprendre ce que vous achetez", <>Une <b>action</b> fait de vous copropriétaire d&apos;une société : vous profitez de ses dividendes et de la hausse du cours, mais vous subissez aussi ses baisses. Une <b>obligation</b> est un prêt à un État ou une entreprise, rémunéré par un coupon. Un <b>fonds (FCP)</b> mélange de nombreux titres pour vous. <Link className="link" href="/lexique">Le lexique</Link></>],
  ["Fixer votre objectif et votre horizon", <>Épargne de précaution, projet dans cinq ans, retraite : plus votre horizon est long, plus vous pouvez supporter les variations. N&apos;investissez en actions que l&apos;argent dont vous n&apos;aurez pas besoin à court terme.</>],
  ["Choisir une SGI agréée", <>Seule une Société de Gestion et d&apos;Intermédiation peut passer vos ordres à la BRVM. Comparez frais, services et accessibilité, et vérifiez l&apos;agrément auprès de l&apos;AMF-UMOA. <Link className="link" href="/sgi">L&apos;annuaire des SGI</Link></>],
  ["Ouvrir votre compte-titres", <>La SGI vous fait signer une convention de compte et vous indique les pièces à fournir. Vous obtenez un compte-titres, pour vos valeurs, et un compte espèces, que vous approvisionnez par virement ou dépôt.</>],
  ["Passer votre premier ordre", <>Indiquez le titre, le sens (achat), la quantité, une limite de prix et une durée de validité. Sur une valeur peu échangée, préférez un <b>ordre à cours limité</b> pour maîtriser votre prix. <Link className="link" href="/ordres">Les types d&apos;ordres</Link></>],
  ["Suivre et rester patient", <>Les dividendes et coupons arrivent sur votre compte espèces. Suivez vos titres sur Xofa, lisez les communiqués des sociétés, et évitez de réagir à chaque variation de séance. <Link className="link" href="/portefeuille">Mon portefeuille</Link></>],
];
const ERREURS = [
  ["Tout miser sur un titre", "Répartissez entre plusieurs sociétés et secteurs : la diversification amortit les mauvaises surprises."],
  ["Acheter « au mieux » une valeur illiquide", "Sur un titre peu échangé, un ordre sans limite peut être exécuté bien au-dessus du dernier cours."],
  ["Suivre une rumeur", "Fiez-vous aux publications officielles des sociétés et de la BRVM, pas aux messages de groupes."],
  ["Oublier les frais", "Courtage, droits de garde, fiscalité des dividendes : ils pèsent sur la performance réelle."],
  ["Investir l'argent du quotidien", "La bourse fluctue : gardez une épargne disponible à côté."],
  ["Confondre score et conseil", "Les bons plans de Xofa sont un point de départ d'analyse, pas une recommandation."],
];
export default function Page() {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">Guide du débutant</span></Reveal>
        <Reveal delay={0.06}><h1>Débuter en bourse, sans rien y connaître.</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">Six étapes pour passer de la curiosité à votre premier investissement à la BRVM, avec les bons réflexes et les pièges à éviter.</p></Reveal>
      </section>
      <Reveal className="media-band" style={{ minHeight: 300, marginBottom: 34 }}>
        <video autoPlay muted loop playsInline preload="none" poster="/media/trading-screen.jpg"><source src="/media/video/market.mp4" type="video/mp4" /></video>
        <span className="credit">Vidéo : Pexels</span>
        <div className="inner"><h2>La bourse n&apos;est pas réservée aux experts.</h2><p className="dim">Il faut surtout comprendre ce que l&apos;on achète, savoir pourquoi, et se donner du temps.</p></div>
      </Reveal>
      <div className="grid-2" style={{ gridTemplateColumns: "1.4fr 1fr", gap: 30, alignItems: "start" }}>
        <div className="steps">{STEPS.map(([t, p], i) => <Reveal key={String(t)} delay={i * 0.04} className="step"><h3>{t}</h3><p>{p}</p></Reveal>)}</div>
        <div style={{ display: "grid", gap: 16, position: "sticky", top: 120 }}>
          <Reveal className="photo" style={{ aspectRatio: "4/3" }}><img src="/media/meeting.jpg" alt="Échange entre un conseiller et un client" loading="lazy" /></Reveal>
          <Reveal className="card feature kola"><h3>Et si je passe par un fonds ?</h3><p>Avec un FCP, vous confiez votre épargne à une SGO qui la place dans un panier diversifié. Moins de décisions à prendre, des frais de gestion en contrepartie.</p><Link className="link go" href="/opcvm">FCP, SICAV et OPCVM →</Link></Reveal>
          <Reveal className="card feature"><h3>Testez avant d&apos;investir</h3><p>Rejouez un placement sur l&apos;historique réel d&apos;une action, ou projetez une épargne régulière.</p><Link className="link go" href="/simulateur">Le simulateur →</Link></Reveal>
        </div>
      </div>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Les pièges classiques</span><h2>Six erreurs à éviter</h2></div></Reveal>
        <div className="grid-3">{ERREURS.map(([t, p], i) => <Reveal key={t} delay={i * 0.04} className="card"><h3>{t}</h3><p>{p}</p></Reveal>)}</div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="section-head"><h2>Actions, obligations ou fonds ?</h2></Reveal>
        <div className="table-shell"><table className="data">
          <thead><tr><th></th><th>Action</th><th>Obligation</th><th>Fonds (FCP)</th></tr></thead>
          <tbody>
            {[["Ce que vous détenez", "Une part de société", "Une créance sur un émetteur", "Des parts d'un panier de titres"], ["Ce qui vous rapporte", "Dividendes et plus-value", "Coupons réguliers", "Performance du fonds"], ["Le risque", "Élevé : le cours peut baisser fortement", "Modéré : risque de défaut ou de taux", "Selon le type de fonds"], ["Qui s'en occupe", "Vous, via votre SGI", "Vous, via votre SGI", "Une SGO"], ["Pour qui", "Horizon long, tolérance aux variations", "Recherche de revenus réguliers", "Débutants, petits montants, diversification"]].map(r => <tr key={r[0]} style={{ cursor: "default" }}><td className="muted">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}
          </tbody></table></div>
      </section>
      <Banner>Ce guide est pédagogique : il ne remplace pas le conseil d&apos;un professionnel agréé qui tient compte de votre situation personnelle.</Banner>
    </>
  );
}
