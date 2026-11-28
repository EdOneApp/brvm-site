import Link from "next/link";
import { Reveal } from "@/components/ui";
import LiveStats from "@/components/LiveStats";
import { PAYS_UEMOA } from "@/data/editorial";

export const metadata = { title: "La BRVM : fonctionnement, acteurs et chiffres", description: "Comment fonctionne la Bourse Régionale des Valeurs Mobilières : huit pays, une cote, le DC/BR, l'AMF-UMOA, les SGI, les compartiments et les indices." };

const ACTEURS = [
  ["BRVM", "La bourse", "Organise le marché, admet les titres à la cote, fixe les règles de cotation et publie chaque jour le Bulletin Officiel de la Cote."],
  ["DC/BR", "Dépositaire Central / Banque de Règlement", "Conserve les titres de tous les investisseurs, assure le règlement-livraison des transactions et le paiement des dividendes et des coupons."],
  ["AMF-UMOA", "Le régulateur", "Autorité des Marchés Financiers de l'UMOA, ex-CREPMF : elle agrée les intervenants, vise les opérations et protège l'épargne publique."],
  ["SGI", "Les courtiers", "Seules habilitées à transmettre les ordres des investisseurs au marché. Elles tiennent les comptes-titres de leurs clients."],
  ["SGO", "Les gérants de fonds", "Gèrent les OPCVM (FCP et SICAV) qui investissent l'épargne collective en actions et obligations."],
  ["ANB", "Les antennes nationales", "Une Antenne Nationale de Bourse dans chaque pays membre relaie la BRVM auprès des investisseurs et des émetteurs."],
];
const ETAPES = [
  ["Vous donnez un ordre", "À votre SGI, qui l'horodate dès réception et doit le présenter à la séance suivante."],
  ["L'ordre rejoint le carnet", "Les ordres d'achat et de vente sont confrontés dans le système central, sans compensation préalable."],
  ["Le cours se forme", "En continu, chaque ordre est confronté immédiatement aux ordres en attente ; au fixing, un cours d'équilibre maximise le volume échangé. Un seul cours s'applique à chaque transaction."],
  ["Le règlement-livraison", "Le DC/BR échange les titres contre l'argent entre les SGI : depuis 2007, le délai est de trois jours ouvrés (T+3)."],
  ["La publication officielle", "Le Bulletin Officiel de la Cote, établi après chaque séance et publié le lendemain, fait foi."],
];

export default function Page() {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">Bourse Régionale des Valeurs Mobilières</span></Reveal>
        <Reveal delay={0.06}><h1>Une bourse, huit pays, une seule cote.</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">La BRVM est la bourse commune aux huit États de l&apos;UEMOA. Créée le 18 décembre 1996 et ouverte le 16 septembre 1998, elle a son siège à Abidjan et une antenne dans chaque pays. On y échange en franc CFA des actions de sociétés et des obligations d&apos;États et d&apos;entreprises.</p></Reveal>
        <Reveal delay={0.18}><LiveStats /></Reveal>
      </section>
      <Reveal className="media-band" style={{ minHeight: 420 }}>
        <img src="/media/abidjan-plateau.jpg" alt="Le quartier du Plateau à Abidjan, centre des affaires" loading="lazy" />
        <span className="credit">Photo : Unsplash</span>
        <div className="inner"><span className="eyebrow">Abidjan, Plateau</span><h2>Le siège de la bourse régionale</h2><p className="dim">La BRVM est installée au 18, rue Joseph Anoma, au cœur du quartier d&apos;affaires du Plateau.</p></div>
      </Reveal>

      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Les huit pays membres</span><h2>Un marché, une monnaie</h2></div></Reveal>
        <div className="grid-4">{PAYS_UEMOA.map((p, i) => <Reveal key={p.nom} delay={i * 0.04} className="card"><div className="k-label">{p.ville}</div><h3 style={{ marginTop: 8, marginBottom: 0 }}>{p.nom}</h3></Reveal>)}</div>
        <p className="muted" style={{ marginTop: 14, fontSize: ".86rem" }}>Tous partagent le franc CFA (XOF) émis par la BCEAO. Un investisseur de Dakar peut acheter une action d&apos;une société de Lomé ou d&apos;Abidjan comme s&apos;il était sur place.</p>
      </section>

      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Qui fait quoi</span><h2>Les acteurs du marché</h2></div></Reveal>
        <div className="grid-3">{ACTEURS.map(([s, t, p], i) => <Reveal key={s} delay={i * 0.05} className={`card feature${i % 2 ? " kola" : ""}`}><div className="ico" style={{ font: "700 .72rem var(--f-mono)" }}>{s}</div><h3>{t}</h3><p>{p}</p></Reveal>)}</div>
      </section>

      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Le parcours d&apos;un ordre</span><h2>Comment se déroule une transaction</h2></div><Link className="link" href="/ordres">Les types d&apos;ordres →</Link></Reveal>
        <div className="steps">{ETAPES.map(([t, p], i) => <Reveal key={t} delay={i * 0.05} className="step"><h3>{t}</h3><p>{p}</p></Reveal>)}</div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 12 }}>Source : Règlement général de la BRVM (version de février 2020) et chronologie officielle de la BRVM.</p>
      </section>

      <section className="section">
        <div className="grid-2">
          <Reveal className="card">
            <span className="eyebrow">Les compartiments</span>
            <h3>Prestige, Principal, Croissance</h3>
            <p>Depuis le 2 janvier 2023, les actions sont réparties en trois compartiments selon la taille, la liquidité et la gouvernance des sociétés. Le compartiment Prestige rassemble les sociétés les plus exigeantes ; le compartiment Croissance, ouvert en 2018 sous le nom de troisième compartiment, accueille les petites et moyennes entreprises.</p>
          </Reveal>
          <Reveal className="card" delay={0.08}>
            <span className="eyebrow">Les indices</span>
            <h3>Composite, BRVM 30, Prestige, secteurs</h3>
            <p>Le BRVM Composite suit toute la cote. Le BRVM 30, lancé en 2023 en base 100, suit les trente valeurs les plus liquides et a remplacé le BRVM 10. Depuis 2025, sept indices sectoriels suivent chacun un secteur officiel. <Link className="link" href="/indices">Voir les indices</Link></p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <Reveal className="cta-band"><div><h2>Prêt à faire le premier pas ?</h2><p>Le guide du débutant vous accompagne, du choix d&apos;une SGI à votre premier ordre.</p></div><Link className="btn btn-kola" href="/debuter">Débuter en bourse <span className="arr">→</span></Link></Reveal>
      </section>
    </>
  );
}
