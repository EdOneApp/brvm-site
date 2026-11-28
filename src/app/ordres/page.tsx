import Link from "next/link";
import { Reveal, Banner } from "@/components/ui";
import { ORDRE_EXEC, ORDRE_MENTIONS, ORDRE_PRIX, ORDRE_VALIDITE } from "@/data/editorial";
export const metadata = { title: "Les ordres de bourse à la BRVM", description: "Ordre au mieux, ordre à cours limité, validité jour, mensuelle, à date déterminée ou à exécution, tout ou rien : les règles de la BRVM expliquées." };
export default function Page() {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">Gestion des ordres</span></Reveal>
        <Reveal delay={0.06}><h1>Les ordres de bourse, mode d&apos;emploi.</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">Un ordre est l&apos;instruction que vous donnez à votre SGI pour acheter ou vendre. Bien le rédiger, c&apos;est maîtriser le prix payé et le moment de l&apos;exécution. Voici les règles prévues par le Règlement général de la BRVM.</p></Reveal>
      </section>
      <section className="section" style={{ paddingTop: 10 }}>
        <Reveal className="section-head"><h2>Ce que contient un ordre</h2></Reveal>
        <div className="grid-3">{ORDRE_MENTIONS.map((m, i) => <Reveal key={m} delay={i * 0.04} className="card" style={{ display: "flex", gap: 14, alignItems: "center" }}><span className="score-ring" style={{ width: 44, height: 44, ["--p" as string]: (i + 1) * 16.6 }}><b style={{ fontSize: ".9rem" }}>{i + 1}</b></span><span>{m}</span></Reveal>)}</div>
      </section>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Article 44</span><h2>Le prix : au mieux ou à cours limité</h2></div></Reveal>
        <div className="grid-2">{ORDRE_PRIX.map((o, i) => (
          <Reveal key={o.nom} delay={i * 0.06} className={`card feature${i ? " kola" : ""}`}>
            <h3>{o.nom}</h3><p>{o.def}</p>
            <dl className="kv" style={{ marginTop: 16 }}><dt>Pour</dt><dd>{o.pour}</dd><dt>Attention</dt><dd>{o.risque}</dd></dl>
          </Reveal>
        ))}</div>
        <Reveal className="card" style={{ marginTop: 18 }}>
          <div className="k-label" style={{ marginBottom: 12 }}>Exemple</div>
          <p style={{ color: "var(--text)" }}>Une action cote 10 000 FCFA. Vous passez un ordre d&apos;achat de 50 titres <b>à cours limité à 10 200 FCFA</b> : vous ne paierez jamais plus de 10 200 FCFA par titre. Si les vendeurs demandent davantage pendant toute la durée de validité, l&apos;ordre n&apos;est pas exécuté et votre argent reste disponible.</p>
        </Reveal>
      </section>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Article 45</span><h2>La durée de validité</h2></div></Reveal>
        <div className="grid-4">{ORDRE_VALIDITE.map((o, i) => <Reveal key={o.nom} delay={i * 0.04} className="card"><h3>{o.nom}</h3><p>{o.def}</p></Reveal>)}</div>
        <p className="muted" style={{ marginTop: 12, fontSize: ".86rem" }}>Sans indication, l&apos;ordre est réputé « jour ».</p>
      </section>
      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Article 46</span><h2>L&apos;exécution partielle</h2></div></Reveal>
        <div className="grid-2">{ORDRE_EXEC.map((o, i) => <Reveal key={o.nom} delay={i * 0.05} className="card"><h3>{o.nom}</h3><p>{o.def}</p></Reveal>)}</div>
      </section>
      <section className="section">
        <Reveal className="section-head"><h2>Les bons réflexes</h2></Reveal>
        <div className="grid-3">
          <div className="card"><h3>Regardez la liquidité</h3><p>La valeur échangée par séance, visible sur chaque fiche Xofa, indique si un titre s&apos;échange facilement.</p></div>
          <div className="card"><h3>Vous pouvez modifier ou annuler</h3><p>Le donneur d&apos;ordres peut modifier ou annuler son ordre tant qu&apos;il n&apos;est pas exécuté, en passant par sa SGI.</p></div>
          <div className="card"><h3>L&apos;heure compte</h3><p>Chaque ordre est horodaté par la SGI dès sa réception : à prix égal, le premier arrivé est le premier servi.</p></div>
        </div>
      </section>
      <Banner>Source : Règlement général de la BRVM, version de février 2020, articles 42 à 50. La BRVM peut introduire d&apos;autres types de stipulations par instruction : votre SGI vous indique ceux qu&apos;elle accepte. <Link href="/lexique?q=ordre">Lexique des ordres</Link></Banner>
    </>
  );
}
