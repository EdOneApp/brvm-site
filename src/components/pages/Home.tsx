"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useMarket } from "@/lib/market";
import { Freshness, Reveal, SessionPill, Skeleton } from "@/components/ui";
import Hero3D from "@/components/Hero3D";
import Spark from "@/components/charts/Spark";
import Treemap from "@/components/charts/Treemap";
import { Counter, HorizontalPin, MaskTitle, Marquee, Parallax } from "@/components/fx/Fx";
import { arrow, fmtDate, fmtNum, fmtPct, niceName, pctClass, tagClass } from "@/lib/format";
import { indexName, societe } from "@/lib/societes";
import { computeScore } from "@/lib/score";
import { perf } from "@/lib/analytics";

const CHAPTERS = [
  { at: 0, n: "01", t: "Huit pays, une bourse", d: "Bénin, Burkina Faso, Côte d'Ivoire, Guinée-Bissau, Mali, Niger, Sénégal, Togo : une seule cote, à Abidjan." },
  { at: 0.2, n: "02", t: "Les sociétés cotées", d: "Chaque colonne est une société. Sa hauteur suit sa capitalisation, sa couleur son secteur." },
  { at: 0.42, n: "03", t: "La séance du jour", d: "Le vert monte, le rouge baisse : voici la dernière séance publiée par la BRVM." },
  { at: 0.7, n: "04", t: "À vous de jouer", d: "Comprendre, comparer, simuler, puis investir avec une SGI agréée." },
];
const STEPS = [
  ["Comprendre", "Une action, c'est une part d'entreprise. Une obligation, un prêt. Un fonds, un panier tout prêt. On commence par là.", "M4 6h16M4 12h10M4 18h7"],
  ["Se fixer un cap", "Un objectif, un horizon, un montant que l'on peut laisser travailler sans y toucher. C'est la boussole de tout le reste.", "M12 3v18M3 12h18M12 3l3 3M12 3L9 6"],
  ["Choisir sa SGI", "Seule une Société de Gestion et d'Intermédiation agréée peut passer vos ordres. Comparez frais et services.", "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"],
  ["Ouvrir son compte-titres", "La SGI ouvre un compte-titres et un compte espèces. Vous l'approvisionnez, et c'est prêt.", "M3 7h18v12H3zM3 11h18"],
  ["Passer son premier ordre", "Le titre, la quantité, une limite de prix, une durée. À cours limité, vous gardez la main sur le prix.", "M5 12l4 4L19 6"],
  ["Laisser le temps faire", "Dividendes, coupons, patience. On suit, on lit les communiqués, on ne panique pas à chaque séance.", "M12 7v5l3 2M12 21a9 9 0 110-18 9 9 0 010 18z"],
];

export default function Home() {
  const d = useMarket();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [p, setP] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let seen = false; try { seen = !!sessionStorage.getItem("xofa_intro"); } catch {}
    if (seen) setReady(true);
    const on = () => setReady(true);
    window.addEventListener("xofa:loaded", on);
    const onScroll = () => {
      const el = section.current; if (!el) return;
      const r = el.getBoundingClientRect(), total = el.offsetHeight - innerHeight;
      const v = Math.min(1, Math.max(0, -r.top / total));
      progress.current = v; setP(v);
    };
    onScroll(); addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); window.removeEventListener("xofa:loaded", on); };
  }, []);

  const actions = d ? Object.entries(d.actions).map(([code, s]) => ({ code, ...s, l: s.history[s.history.length - 1] })) : [];
  const byVar = actions.slice().sort((a, b) => b.l.variation - a.l.variation);
  const m = d?.market, idx = d?.indices || {};
  const podium = actions.map(a => ({ a, s: computeScore(a) })).sort((x, y) => y.s.score - x.s.score).slice(0, 3);
  const intro = Math.max(0, 1 - p / 0.12);
  let chapter = 0; CHAPTERS.forEach((c, i) => { if (p >= c.at) chapter = i; });

  return (
    <>
      <section ref={section} className="story bleed" style={{ height: "400vh" }} aria-label="La BRVM en quatre chapitres">
        <div className="story-sticky">
          <Hero3D data={d} progress={progress} story />
          <div className="story-veil" />
          <div className="story-intro" style={{ opacity: intro, transform: `translateY(${(1 - intro) * -60}px)`, visibility: intro < 0.02 ? "hidden" : "visible" }}>
            <div className="inner">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}><span className="eyebrow">Bourse Régionale des Valeurs Mobilières</span></motion.div>
              <MaskTitle as="h1" text="La bourse de l'UEMOA, *enfin* *lisible.*" play={ready} delay={0.1} />
              <motion.p className="lead" initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.7 }}>
                Les cours, les sociétés, les indices et tout ce qu&apos;il faut savoir pour investir depuis Abidjan, Dakar, Cotonou ou Lomé. Des données publiques, racontées simplement.
              </motion.p>
              <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.85 }}>
                <Link href="/actions" className="btn btn-primary" data-cursor="Ouvrir">Voir les cours <span className="arr">→</span></Link>
                <Link href="/debuter" className="btn btn-ghost">Je débute en bourse</Link>
              </motion.div>
              <motion.div style={{ marginTop: 26 }} initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.1 }}><SessionPill market={m} source={d?.source} /></motion.div>
            </div>
          </div>
          <div className="story-chapter" style={{ opacity: Math.min(1, Math.max(0, (p - 0.06) / 0.06)) }}>
            <div className="inner">
              <motion.div key={chapter} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                <div className="n">{CHAPTERS[chapter].n}</div>
                <div className="t">{CHAPTERS[chapter].t}</div>
                <p className="d">{CHAPTERS[chapter].d}</p>
                {chapter === 3 && <div className="hero-actions" style={{ pointerEvents: "auto" }}><Link href="/debuter" className="btn btn-primary">Le guide du débutant <span className="arr">→</span></Link><Link href="/simulateur" className="btn">Simuler un placement</Link></div>}
              </motion.div>
              <div className="story-progress">
                <div style={{ display: "flex", justifyContent: "space-between" }} className="mono">{CHAPTERS.map((c, i) => <span key={c.n} style={{ fontSize: ".7rem", color: i <= chapter ? "var(--kola)" : "var(--muted)" }}>{c.n}</span>)}</div>
                <div className="bar"><i style={{ width: `${p * 100}%` }} /></div>
              </div>
            </div>
          </div>
          <div className="scroll-cue" style={{ opacity: intro }}><span>DÉFILER</span><i /></div>
        </div>
      </section>

      {d && <Marquee items={byVar.map(a => <span key={a.code} className="marquee-item"><span>{a.code}</span><small className="dim">{fmtNum(a.l.cours)}</small><small className={pctClass(a.l.variation)}>{arrow(a.l.variation)} {fmtPct(a.l.variation)}</small><span className="star">✦</span></span>)} />}

      <section className="section">
        <div style={{ marginBottom: 18 }}><Freshness market={m} /></div>
        {d && m ? (
          <div className="stat-row">
            <div><b><Counter value={actions.length} /></b><span>sociétés cotées, de sept secteurs</span></div>
            <div><b><Counter value={Math.round(m.capitalisationActions / 1e9)} /> <small style={{ fontSize: ".4em" }} className="dim">Md</small></b><span>de francs CFA de capitalisation actions</span></div>
            <div><b><span className="up"><Counter value={m.breadth.up} /></span> / <span className="down"><Counter value={m.breadth.down} /></span></b><span>hausses et baisses le {fmtDate(m.date)}</span></div>
            <div><b><Counter value={Object.keys(d.obligations).length} /></b><span>lignes obligataires d&apos;États et d&apos;entreprises</span></div>
          </div>
        ) : <Skeleton h={140} />}
      </section>

      <section className="section">
        <div className="split">
          <Parallax src="/media/abidjan-plateau.jpg" alt="Le Plateau, quartier des affaires d'Abidjan" caption="Abidjan · Le Plateau" />
          <div>
            <span className="chapter-num">01 — LA BRVM</span>
            <MaskTitle text="Une bourse partagée par *huit* pays." />
            <p className="lead" style={{ marginTop: 18 }}>Ouverte le 16 septembre 1998, la BRVM réunit sur une seule cote les entreprises et les États du Bénin, du Burkina Faso, de la Côte d&apos;Ivoire, de la Guinée-Bissau, du Mali, du Niger, du Sénégal et du Togo.</p>
            <p className="dim">Un investisseur de Dakar achète une action d&apos;Abidjan comme s&apos;il était sur place, dans la même monnaie, par l&apos;intermédiaire de sa SGI. Les titres sont conservés par un dépositaire central unique, le DC/BR, sous le contrôle de l&apos;AMF-UMOA.</p>
            <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginTop: 24 }}><Link className="link-arrow" href="/brvm">Comment elle fonctionne →</Link><Link className="link-arrow" href="/histoire">Son histoire →</Link></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title"><div><span className="chapter-num">02 — LA CARTE DU MARCHÉ</span><MaskTitle text="Toute la cote *d'un* *regard.*" /></div><Link className="link-arrow" href="/carte">Plein écran →</Link></div>
        <Reveal>{d ? <Treemap height={480} leaves={actions.map(a => ({ code: a.code, nom: niceName(a.nom), sect: societe(a.code)?.secteur || "Autres", cap: a.l.capGlob || 1, v: a.l.variation }))} /> : <Skeleton h={480} />}</Reveal>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Surface selon la capitalisation, couleur selon la variation de la dernière séance. Cliquez une case pour ouvrir la fiche.</p>
      </section>

      <section className="section">
        <div className="section-title"><div><span className="chapter-num">03 — LA SÉANCE</span><MaskTitle text="Ceux qui *montent,* ceux qui *baissent.*" /></div><Link className="link-arrow" href="/actions">Toutes les actions →</Link></div>
        <div className="grid-2" style={{ gap: 40 }}>
          {([["Plus fortes hausses", byVar.slice(0, 5)], ["Plus fortes baisses", byVar.slice(-5).reverse()]] as const).map(([title, list], k) => (
            <Reveal key={title} delay={k * 0.08}>
              <div className="k-label" style={{ marginBottom: 10 }}>{title}</div>
              {list.map((a, i) => (
                <Link key={a.code} href={`/detail?type=action&code=${a.code}`} className="rank-line">
                  <span className="mono muted">{String(i + 1).padStart(2, "0")}</span>
                  <span><b>{a.code}</b><small>{niceName(a.nom)}</small></span>
                  <span className="sp"><Spark values={a.history.slice(-20).map(z => z.cours)} /></span>
                  <span className="num">{fmtNum(a.l.cours)}</span>
                  <span className={`num ${pctClass(a.l.variation)}`}>{fmtPct(a.l.variation)}</span>
                </Link>
              ))}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 30 }}>
        <div className="section-title"><div><span className="chapter-num">04 — DÉBUTER</span><MaskTitle text="Six étapes pour *se* *lancer.*" /></div><Link className="link-arrow" href="/debuter">Le guide complet →</Link></div>
      </section>
      <HorizontalPin>
        {STEPS.map(([t, p2, path], i) => (
          <article key={t} className="hstep">
            <span className="num">{i + 1}</span>
            <div className="ill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg></div>
            <h3>{t}</h3><p>{p2}</p>
          </article>
        ))}
        <article className="hstep" style={{ background: "linear-gradient(160deg,#1f3f33,#0f211b)", justifyContent: "center" }}>
          <h3 style={{ marginTop: 0 }}>Prêt ? <em className="serif-em">Commencez par comprendre.</em></h3>
          <div className="hero-actions"><Link className="btn btn-primary" href="/debuter">Le guide pas à pas <span className="arr">→</span></Link><Link className="btn" href="/sgi">Trouver une SGI</Link></div>
        </article>
      </HorizontalPin>

      <section className="section">
        <div className="section-title"><div><span className="chapter-num">05 — BONS PLANS</span><MaskTitle text="Le classement *du* *jour.*" /></div><Link className="link-arrow" href="/bons-plans">Méthode et classement complet →</Link></div>
        <div className="podium">
          {podium.map(({ a, s }, i) => (
            <Reveal key={a.code} delay={i * 0.08}><Link className="card" href={`/detail?type=action&code=${a.code}`} style={{ position: "relative", overflow: "hidden" }}><span className="rank-big">{i + 1}</span>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}><div className="score-ring" style={{ ["--p" as string]: s.score }}><b>{s.score}</b></div><div><span className="code-badge">{a.code}</span><div style={{ marginTop: 8, fontWeight: 600 }}>{niceName(a.nom)}</div><div className="muted" style={{ fontSize: ".8rem" }}>{societe(a.code)?.secteur}</div></div></div>
              <div className="num" style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}><span>{fmtNum(a.l.cours)} FCFA</span><span className={pctClass(a.l.variation)}>{fmtPct(a.l.variation)}</span></div>
            </Link></Reveal>
          ))}
        </div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 12 }}>Score indicatif calculé sur des données publiques. Ce n&apos;est pas un conseil en investissement.</p>
      </section>

      <section className="section">
        <Reveal className="media-band" style={{ minHeight: 520 }}>
          <video autoPlay muted loop playsInline preload="none" poster="/media/abidjan-poster.jpg"><source src="/media/video/abidjan.mp4" type="video/mp4" /></video>
          <span className="credit">Vidéo : Pexels</span>
          <div className="inner">
            <p className="quote-block">« Investir, c&apos;est <em>financer</em> les entreprises d&apos;ici, et partager leur réussite. »</p>
            <p className="dim" style={{ marginTop: 18, maxWidth: "52ch" }}>Banques, opérateurs télécoms, agro-industrie, énergie, distribution : les sociétés de la cote sont celles que vous croisez chaque jour.</p>
            <div className="hero-actions"><Link href="/societes" className="btn btn-primary">Découvrir les sociétés <span className="arr">→</span></Link></div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <div className="section-title"><div><span className="chapter-num">06 — LES INDICES</span><MaskTitle text="Le pouls *du* *marché.*" /></div><Link className="link-arrow" href="/indices">Tous les indices →</Link></div>
        <div className="grid-4">
          {["BRVMC", "BRVM30", "BRVMPRESTIGE", "BRVMPRINCIPAL"].filter(c => idx[c]).map((c, k) => { const i = idx[c], l = i.history[i.history.length - 1]; const pf = perf(i.history, "cloture", "all"); return (
            <Reveal key={c} delay={k * 0.06}><Link href={`/detail?type=indice&code=${c}`} className="card idx-card">
              <div className="row"><div className="nm">{indexName(c)}</div><span className={`tag ${tagClass(l.variation)}`}>{fmtPct(l.variation)}</span></div>
              <div className="big-num">{fmtNum(l.cloture, 2)}</div>
              <div style={{ marginTop: 12 }}><Spark values={i.history.slice(-90).map(z => z.cloture)} h={46} /></div>
              <div className="muted" style={{ fontSize: ".76rem", marginTop: 6 }}>{pf !== null ? <>Depuis le {fmtDate(i.history[0].date)} : <span className={pctClass(pf)}>{fmtPct(pf)}</span></> : ""}</div>
            </Link></Reveal>
          ); })}
        </div>
      </section>

      <section className="section">
        <div className="section-title"><div><span className="chapter-num">07 — APPRENDRE</span><MaskTitle text="Tout comprendre, *sans* *jargon.*" /></div></div>
        <div className="learn-list">
          {[
            ["/debuter", "Débuter en bourse", "Le guide pas à pas, de la première question au premier ordre"],
            ["/guides/actions", "Comprendre les actions", "Dividendes, plus-values, PER, risques : ce que vous achetez vraiment"],
            ["/guides/obligations", "Comprendre les obligations", "Coupons, échéances, coupon couru et risques expliqués"],
            ["/ordres", "Les ordres de bourse", "Au mieux, à cours limité, validité : les règles de la BRVM"],
            ["/opcvm", "FCP, SICAV et OPCVM", "Investir à plusieurs, confié à des professionnels"],
            ["/sgi", "SGI et SGO", "L'annuaire des intermédiaires, avec leurs contacts"],
            ["/faq", "Questions fréquentes", "Les questions que tout le monde se pose"],
            ["/lexique", "Le lexique", "Plus de cent vingt termes, expliqués simplement"],
          ].map(([href, t, s], i) => (
            <Reveal key={href} delay={i * 0.03}><Link href={href} className="learn-row"><span className="mono">{String(i + 1).padStart(2, "0")}</span><span className="t">{t}</span><span className="s">{s}</span><span className="arr">→</span></Link></Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal className="cta-band">
          <div><h2>Et ailleurs <em>en Afrique&nbsp;?</em></h2><p>Johannesburg, Casablanca, Lagos, Nairobi, Douala : seize places financières, leur histoire et leur fonctionnement.</p></div>
          <Link href="/bourses-africaines" className="btn btn-primary">Les bourses africaines <span className="arr">→</span></Link>
        </Reveal>
      </section>

      <Reveal as="section" className="card" style={{ fontSize: ".86rem", color: "var(--text-dim)", marginTop: 10 }}>
        <b style={{ color: "var(--text)" }}>À propos de Xofa</b> · Xofa est un tableau de bord non officiel qui présente les données publiques de la Bourse Régionale des Valeurs Mobilières (actions, obligations, indices). La fonctionnalité optionnelle « <Link href="/portefeuille" style={{ color: "var(--kola-2)" }}>Mon portefeuille</Link> » permet de suivre une liste de titres personnelle : elle demande, avec votre consentement explicite, un accès limité à un unique fichier privé dans votre propre Google Drive (aucun autre fichier, aucune donnée personnelle en dehors de cette liste). Détails complets dans notre <Link href="/politique-confidentialite" style={{ color: "var(--kola-2)" }}>politique de confidentialité</Link> et nos <Link href="/conditions-utilisation" style={{ color: "var(--kola-2)" }}>conditions d&apos;utilisation</Link>.
      </Reveal>
    </>
  );
}
