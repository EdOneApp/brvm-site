"use client";
import Link from "next/link";
import { useMarket } from "@/lib/market";
import { Freshness, Reveal, SessionPill, Skeleton } from "@/components/ui";
import Hero3D from "@/components/Hero3D";
import Spark from "@/components/charts/Spark";
import Treemap from "@/components/charts/Treemap";
import { arrow, fmtCompact, fmtNum, fmtPct, niceName, pctClass, tagClass, fmtDate } from "@/lib/format";
import { indexName, societe } from "@/lib/societes";
import { computeScore } from "@/lib/score";
import { perf } from "@/lib/analytics";

export default function Home() {
  const d = useMarket();
  const actions = d ? Object.entries(d.actions).map(([code, s]) => ({ code, ...s, l: s.history[s.history.length - 1] })) : [];
  const byVar = actions.slice().sort((a, b) => b.l.variation - a.l.variation);
  const m = d?.market;
  const idx = d?.indices || {};
  const b = m?.breadth || { up: 0, down: 0, flat: 0 }, tot = b.up + b.down + b.flat || 1;
  const sect = Object.entries(idx).filter(([, i]) => i.categorie === "sectoriel").map(([code, i]) => ({ code, ...i, l: i.history[i.history.length - 1] })).sort((x, y) => y.l.variation - x.l.variation);
  const maxAbs = Math.max(1, ...sect.map(s => Math.abs(s.l.variation)));
  const podium = actions.map(a => ({ a, s: computeScore(a) })).sort((x, y) => y.s.score - x.s.score).slice(0, 3);

  const Row = ({ a }: { a: typeof actions[number] }) => (
    <tr onClick={() => (location.href = `/detail?type=action&code=${a.code}`)}>
      <td><span className="code-badge">{a.code}</span><div className="name-cell" style={{ marginTop: 6 }}>{niceName(a.nom)}</div></td>
      <td className="num">{fmtNum(a.l.cours)}</td>
      <td className={`num ${pctClass(a.l.variation)}`}>{fmtPct(a.l.variation)}</td>
      <td className="num" style={{ width: 100 }}><Spark values={a.history.slice(-20).map(p => p.cours)} /></td>
    </tr>
  );

  return (
    <>
      <section className="hero-home">
        <div>
          <Reveal><span className="eyebrow">Bourse Régionale des Valeurs Mobilières · 8 pays</span></Reveal>
          <Reveal delay={0.06}><h1>La bourse de l&apos;UEMOA, <em>lisible</em> par tous.</h1></Reveal>
          <Reveal delay={0.12}><p className="lead">Les cours {d ? `des ${actions.length} sociétés cotées à Abidjan, ${Object.keys(d.obligations).length} lignes obligataires et ${Object.keys(d.indices).length} indices` : "des sociétés cotées, des obligations et des indices"}, collectés sur brvm.org et historisés séance après séance. Pour suivre, comprendre et apprendre à investir.</p></Reveal>
          <Reveal delay={0.18} style={{ marginTop: 22 }}><SessionPill market={m} source={d?.source} /></Reveal>
          <Reveal delay={0.24} className="hero-actions">
            <Link href="/actions" className="btn btn-primary">Explorer les actions <span className="arr">→</span></Link>
            <Link href="/debuter" className="btn">Je débute en bourse</Link>
          </Reveal>
        </div>
        <Hero3D data={d} />
      </section>

      {d && m ? (
        <Reveal className="board">
          {[["BRVM Composite", "BRVMC"], ["BRVM 30", "BRVM30"]].map(([label, code]) => {
            const l = idx[code]?.history.at(-1);
            return <div className="board-cell" key={code}><div className="label">{label}</div><div className="value">{fmtNum(l?.cloture, 2)}</div><div className={`delta ${pctClass(l?.variation)}`}>{arrow(l?.variation)} {fmtPct(l?.variation)}</div></div>;
          })}
          <div className="board-cell"><div className="label">Capitalisation actions</div><div className="value">{fmtCompact(m.capitalisationActions)}</div><div className={`delta ${pctClass(m.variationCapVeille)}`}>{arrow(m.variationCapVeille)} {fmtPct(m.variationCapVeille)} sur la séance</div></div>
          <div className="board-cell"><div className="label">Valeur échangée</div><div className="value">{fmtCompact(m.valeurTransactions)}</div><div className="delta nul">{m.nombreSocietes} sociétés cotées</div></div>
        </Reveal>
      ) : <Skeleton h={110} />}
      <div style={{ marginTop: 18 }}><Freshness market={m} /></div>

      <section className="section">
        <div className="grid-2">
          <Reveal className="card">
            <div className="section-head" style={{ marginBottom: 16 }}><h2 style={{ fontSize: "1.2rem" }}>Le souffle du marché</h2><span className="k-label">{fmtDate(m?.date)}</span></div>
            <div className="breadth"><span style={{ width: `${(b.up / tot) * 100}%`, background: "var(--up)" }} /><span style={{ width: `${(b.flat / tot) * 100}%`, background: "var(--nul)" }} /><span style={{ width: `${(b.down / tot) * 100}%`, background: "var(--down)" }} /></div>
            <div className="grid-3" style={{ marginTop: 18, gap: 10 }}>
              {([["En hausse", b.up, "up"], ["Stables", b.flat, "nul"], ["En baisse", b.down, "down"]] as const).map(([l, n, c]) => <div key={l}><div className="k-label">{l}</div><div className={`big-num ${c}`}>{n}</div></div>)}
            </div>
            <p className="muted" style={{ fontSize: ".82rem", marginTop: 16, marginBottom: 0 }}>Nombre de sociétés en hausse, en baisse ou stables sur la dernière séance publiée.</p>
          </Reveal>
          <Reveal className="card" delay={0.08}>
            <div className="section-head" style={{ marginBottom: 16 }}><h2 style={{ fontSize: "1.2rem" }}>Les secteurs du jour</h2><Link className="link" href="/indices">Indices →</Link></div>
            <div className="bars">
              {sect.map(s => { const v = s.l.variation, w = (Math.abs(v) / maxAbs) * 50; return (
                <Link className="bar-row" key={s.code} href={`/detail?type=indice&code=${s.code}`}><span>{indexName(s.code)}</span><span className="bar-track"><span className="mid" /><span className="bar-fill" style={{ [v >= 0 ? "left" : "right"]: "50%", width: `${w}%`, background: v >= 0 ? "var(--up)" : "var(--down)" }} /></span><span className={`v ${pctClass(v)}`}>{fmtPct(v)}</span></Link>
              ); })}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="section-head"><div><span className="eyebrow">Carte thermique</span><h2>Toute la cote en un regard</h2></div><Link className="link" href="/carte">Plein écran →</Link></Reveal>
        <Reveal>{d ? <Treemap height={440} leaves={actions.map(a => ({ code: a.code, nom: niceName(a.nom), sect: societe(a.code)?.secteur || "Autres", cap: a.l.capGlob || 1, v: a.l.variation }))} /> : <Skeleton h={440} />}</Reveal>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Surface selon la capitalisation, couleur selon la variation de la dernière séance. Cliquez une case pour ouvrir la fiche.</p>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="grid-2">
          <Reveal>
            <div className="section-head"><h2>Plus fortes hausses</h2><Link className="link" href="/actions">Toutes les actions →</Link></div>
            <div className="table-shell"><table className="data"><thead><tr><th>Titre</th><th className="num">Cours</th><th className="num">Var.</th><th className="num">20 séances</th></tr></thead><tbody>{byVar.slice(0, 5).map(a => <Row key={a.code} a={a} />)}</tbody></table></div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="section-head"><h2>Plus fortes baisses</h2><span className="desc">Dernière séance</span></div>
            <div className="table-shell"><table className="data"><thead><tr><th>Titre</th><th className="num">Cours</th><th className="num">Var.</th><th className="num">20 séances</th></tr></thead><tbody>{byVar.slice(-5).reverse().map(a => <Row key={a.code} a={a} />)}</tbody></table></div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <Reveal className="section-head"><h2>Les indices</h2><Link className="link" href="/indices">Indices sectoriels et total return →</Link></Reveal>
        <div className="grid-4">
          {["BRVMC", "BRVM30", "BRVMPRESTIGE", "BRVMPRINCIPAL"].filter(c => idx[c]).map((c, k) => { const i = idx[c], l = i.history[i.history.length - 1]; const p = perf(i.history, "cloture", "all"); return (
            <Reveal key={c} delay={k * 0.06}><Link href={`/detail?type=indice&code=${c}`} className="card idx-card">
              <div className="row"><div className="nm">{indexName(c)}</div><span className={`tag ${tagClass(l.variation)}`}>{fmtPct(l.variation)}</span></div>
              <div className="big-num">{fmtNum(l.cloture, 2)}</div>
              <div style={{ marginTop: 12 }}><Spark values={i.history.slice(-90).map(p => p.cloture)} h={46} /></div>
              <div className="muted" style={{ fontSize: ".76rem", marginTop: 6 }}>{p !== null ? <>Depuis le {fmtDate(i.history[0].date)} : <span className={pctClass(p)}>{fmtPct(p)}</span></> : `${i.history.length} séance`}</div>
            </Link></Reveal>
          ); })}
        </div>
      </section>

      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Score indicatif, méthode ouverte</span><h2>Les bons plans du jour</h2></div><Link className="link" href="/bons-plans">Le classement complet →</Link></Reveal>
        <div className="podium">
          {podium.map(({ a, s }, i) => (
            <Reveal key={a.code} delay={i * 0.08}><Link className="card" href={`/detail?type=action&code=${a.code}`} style={{ position: "relative", overflow: "hidden" }}><span className="rank-big">{i + 1}</span>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}><div className="score-ring" style={{ ["--p" as string]: s.score }}><b>{s.score}</b></div><div><span className="code-badge">{a.code}</span><div style={{ marginTop: 8, fontWeight: 600 }}>{niceName(a.nom)}</div><div className="muted" style={{ fontSize: ".8rem" }}>{societe(a.code)?.secteur}</div></div></div>
              <div className="num" style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}><span>{fmtNum(a.l.cours)} FCFA</span><span className={pctClass(a.l.variation)}>{fmtPct(a.l.variation)}</span></div>
            </Link></Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal className="media-band">
          <video autoPlay muted loop playsInline preload="none" poster="/media/abidjan-poster.jpg"><source src="/media/video/abidjan.mp4" type="video/mp4" /></video>
          <div className="inner">
            <span className="eyebrow">Abidjan, siège de la BRVM</span>
            <h2>Une bourse, huit pays, une seule cote.</h2>
            <p className="dim">Depuis le 16 septembre 1998, le Bénin, le Burkina Faso, la Côte d&apos;Ivoire, la Guinée-Bissau, le Mali, le Niger, le Sénégal et le Togo partagent la même bourse, le même dépositaire central et la même monnaie.</p>
            <div className="hero-actions"><Link href="/brvm" className="btn btn-primary">Comprendre la BRVM <span className="arr">→</span></Link><Link href="/histoire" className="btn">Son histoire</Link></div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="section-head"><div><span className="eyebrow">Comprendre et passer à l&apos;action</span><h2>Tout pour bien démarrer</h2></div></Reveal>
        <div className="grid-4">
          {[
            ["/debuter", "Débuter en bourse", "Ouvrir un compte, choisir une SGI, passer son premier ordre : le guide pas à pas.", "M4 19h16M6 15l4-4 3 3 5-6"],
            ["/simulateur", "Simulateur", "Rejouez un placement sur l'historique réel ou projetez une épargne. Calculs illustratifs.", "M3 17l6-6 4 4 8-8M15 7h6v6"],
            ["/sgi", "SGI et SGO", "L'annuaire des intermédiaires de l'UEMOA, pays par pays, avec leurs contacts.", "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"],
            ["/societes", "Sociétés cotées", "Métiers, services, secteur, pays et date d'introduction de chaque société.", "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"],
          ].map(([href, t, p, path], k) => (
            <Reveal key={href} delay={k * 0.06}><Link className={`card feature${k % 2 ? " kola" : ""}`} href={href}><div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg></div><h3>{t}</h3><p>{p}</p><div className="go link">Ouvrir →</div></Link></Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal className="cta-band">
          <div><h2>Les autres bourses d&apos;Afrique</h2><p>Johannesburg, Casablanca, Lagos, Nairobi, Douala… Situez la BRVM parmi les places financières du continent et comparez leur fonctionnement.</p></div>
          <Link href="/bourses-africaines" className="btn btn-kola">Voir les bourses africaines <span className="arr">→</span></Link>
        </Reveal>
      </section>

      <Reveal as="section" className="card" style={{ fontSize: ".86rem", color: "var(--text-dim)", marginTop: 10 }}>
        <b style={{ color: "var(--text)" }}>À propos de Xofa</b> · Xofa est un tableau de bord non officiel qui présente les données publiques de la Bourse Régionale des Valeurs Mobilières (actions, obligations, indices). La fonctionnalité optionnelle « <Link href="/portefeuille" style={{ color: "var(--indigo-2)" }}>Mon portefeuille</Link> » permet de suivre une liste de titres personnelle : elle demande, avec votre consentement explicite, un accès limité à un unique fichier privé dans votre propre Google Drive (aucun autre fichier, aucune donnée personnelle en dehors de cette liste). Détails complets dans notre <Link href="/politique-confidentialite" style={{ color: "var(--indigo-2)" }}>politique de confidentialité</Link> et nos <Link href="/conditions-utilisation" style={{ color: "var(--indigo-2)" }}>conditions d&apos;utilisation</Link>.
      </Reveal>
    </>
  );
}
