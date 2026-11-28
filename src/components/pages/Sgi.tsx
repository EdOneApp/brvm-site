"use client";
import { useState } from "react";
import { PageHero, Reveal, Banner } from "@/components/ui";
import { SGI, SGO, type Intervenant } from "@/lib/societes";

const I = {
  pin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7-6.3-7-11a7 7 0 0114 0c0 4.7-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>,
  tel: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
  web: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></svg>,
};
const ABBR: Record<string, string> = { "Côte d'Ivoire": "CI", "Sénégal": "SN", "Bénin": "BJ", "Burkina Faso": "BF", "Mali": "ML", "Niger": "NE", "Togo": "TG", "Guinée-Bissau": "GW" };
function Card({ x }: { x: Intervenant }) {
  return (
    <div className="card contact-card">
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}><span className="country-flag">{ABBR[x.pays] || "?"}</span><h3 style={{ margin: 0, fontSize: ".98rem" }}>{x.nom}</h3></div>
      <div className="k-label">{x.pays}</div>
      {x.adresse && <div className="c">{I.pin}<span>{x.adresse}{x.bp ? ` · ${x.bp}` : ""}</span></div>}
      {x.tel && <a className="c" href={`tel:${x.tel.split("/")[0].replace(/[^\d+]/g, "")}`}>{I.tel}<span>{x.tel}</span></a>}
      {x.email && <a className="c" href={`mailto:${x.email.trim()}`}>{I.mail}<span>{x.email.trim()}</span></a>}
      {x.site && <a className="c" href={x.site} target="_blank" rel="noopener">{I.web}<span>{x.site.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></a>}
    </div>
  );
}
export default function Sgi() {
  const [pays, setPays] = useState(""); const [q, setQ] = useState("");
  const paysList = Array.from(new Set([...SGI, ...SGO].map(x => x.pays))).sort();
  const filt = (l: Intervenant[]) => l.filter(x => (!pays || x.pays === pays) && (!q || (x.nom + x.adresse).toLowerCase().includes(q.toLowerCase())));
  const per = paysList.map(p => [p, SGI.filter(x => x.pays === p).length] as const);
  return (
    <>
      <PageHero eyebrow="Les intermédiaires du marché" title="SGI et SGO : par qui passer pour investir" lead={`Pour acheter une action ou une obligation à la BRVM, il faut passer par une SGI. Pour investir via un fonds, par une SGO. Voici l'annuaire publié par la BRVM : ${SGI.length} SGI et ${SGO.length} SGO, avec leurs coordonnées.`} />
      <div className="grid-2" style={{ marginBottom: 30 }}>
        <Reveal className="card feature"><div className="k-label">SGI · Société de Gestion et d&apos;Intermédiation</div><h3 style={{ marginTop: 10 }}>Votre courtier en bourse</h3><p>Seule habilitée à transmettre vos ordres d&apos;achat et de vente à la BRVM. Elle ouvre et tient votre compte-titres, conserve vos titres et encaisse dividendes et coupons pour vous. Agréée par l&apos;AMF-UMOA, elle doit être une société anonyme, avec un capital minimum fixé par le régulateur à un milliard de FCFA selon la BRVM.</p></Reveal>
        <Reveal className="card feature kola" delay={0.08}><div className="k-label">SGO · Société de Gestion d&apos;OPCVM</div><h3 style={{ marginTop: 10 }}>Le gérant de vos fonds</h3><p>Elle gère des fonds collectifs (FCP, SICAV) : vous achetez des parts, des professionnels choisissent les titres. Une solution pour diversifier avec de petits montants. <a className="link" href="/opcvm">Comprendre les OPCVM →</a></p></Reveal>
      </div>
      <Reveal className="card" style={{ marginBottom: 26 }}>
        <div className="k-label" style={{ marginBottom: 14 }}>Répartition des SGI par pays</div>
        <div className="bars">{per.sort((a, b) => b[1] - a[1]).map(([p, n]) => <button key={p} className="bar-row" style={{ background: "none", border: 0, color: "inherit", textAlign: "left", cursor: "pointer", gridTemplateColumns: "160px 1fr 40px" }} onClick={() => setPays(pays === p ? "" : p)}><span style={{ fontWeight: pays === p ? 700 : 400 }}>{p}</span><span className="bar-track"><span className="bar-fill" style={{ left: 0, width: `${(n / per[0][1]) * 100}%`, background: "linear-gradient(90deg,var(--indigo),var(--kola))" }} /></span><span className="v">{n}</span></button>)}</div>
      </Reveal>
      <div className="filters">
        <input type="search" placeholder="Rechercher un nom, une ville…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher" />
        <select value={pays} onChange={e => setPays(e.target.value)} aria-label="Pays"><option value="">Tous les pays</option>{paysList.map(p => <option key={p}>{p}</option>)}</select>
      </div>
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="section-head"><h2>Les SGI <span className="muted mono" style={{ fontSize: "1rem" }}>({filt(SGI).length})</span></h2></div>
        <div className="card-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))" }}>{filt(SGI).map(x => <Card key={x.nom} x={x} />)}</div>
      </section>
      <section className="section" id="sgo">
        <div className="section-head"><h2>Les SGO <span className="muted mono" style={{ fontSize: "1rem" }}>({filt(SGO).length})</span></h2></div>
        <div className="card-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))" }}>{filt(SGO).map(x => <Card key={x.nom} x={x} />)}</div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="section-head"><h2>Bien choisir sa SGI</h2></Reveal>
        <div className="grid-3">
          <div className="card"><h3>Vérifiez l&apos;agrément</h3><p>L&apos;AMF-UMOA publie la liste officielle des intervenants agréés : c&apos;est elle qui fait foi, cet annuaire peut avoir un temps de retard.</p></div>
          <div className="card"><h3>Comparez les frais</h3><p>Courtage par ordre, droits de garde, frais de tenue de compte : demandez le barème complet par écrit avant d&apos;ouvrir un compte.</p></div>
          <div className="card"><h3>Testez le service</h3><p>Ouverture de compte à distance, passage d&apos;ordres en ligne, relevés, conseil : choisissez une SGI qui répond à vos usages.</p></div>
        </div>
      </section>
      <Banner>Annuaire relevé le 28 novembre 2026 sur les pages « Courtiers (SGI) » et « Sociétés de Gestion d&apos;OPCVM » de brvm.org. Les coordonnées sont celles publiées par la BRVM. Vérifiez l&apos;agrément en vigueur sur <a href="https://www.amf-umoa.org" target="_blank" rel="noopener">amf-umoa.org</a>.</Banner>
    </>
  );
}
