"use client";
import { useState } from "react";
import { PageHero, Reveal, Banner } from "@/components/ui";
import { BOURSES } from "@/data/editorial";

export default function Bourses() {
  const regions = Array.from(new Set(BOURSES.map(b => b.region)));
  const [reg, setReg] = useState("");
  const list = BOURSES.filter(b => !reg || b.region === reg);
  const oldest = BOURSES.slice().sort((a, b) => parseInt(a.annee) - parseInt(b.annee));
  return (
    <>
      <PageHero eyebrow={`${BOURSES.length} places financières`} title="Les bourses africaines" lead="La BRVM n'est pas seule : du Cap au Caire, de Lagos à Nairobi, le continent compte de nombreuses bourses. Elles fonctionnent sur les mêmes principes (cote, intermédiaires agréés, dépositaire, régulateur), avec chacune sa monnaie et ses indices." />
      <Reveal className="media-band" style={{ minHeight: 300 }}>
        <img src="/media/trading-screen.jpg" alt="Écran de cotation" loading="lazy" />
        <span className="credit">Photo : Unsplash</span>
        <div className="inner"><h2>Deux bourses régionales, un cas unique</h2><p className="dim">La BRVM (huit pays de l&apos;UEMOA) et la BVMAC (six pays de la CEMAC) sont les deux bourses partagées par plusieurs États, chacune avec son franc CFA.</p></div>
      </Reveal>
      <section className="section">
        <div className="filters"><button className={`chip${!reg ? " active" : ""}`} onClick={() => setReg("")}>Toutes</button>{regions.map(r => <button key={r} className={`chip${reg === r ? " active" : ""}`} onClick={() => setReg(r)}>{r}</button>)}</div>
        <div className="card-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))" }}>
          {list.map((b, i) => (
            <Reveal key={b.sigle} delay={Math.min(i, 6) * 0.04} className="card" style={{ height: "100%", borderColor: b.xofa ? "rgba(216,179,106,.45)" : undefined }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="code-badge">{b.sigle}</span><span className="k-label">{b.region}</span></div>
              <h3 style={{ marginTop: 12 }}>{b.nom}</h3>
              <p style={{ fontSize: ".88rem" }}>{b.note}</p>
              <dl className="kv" style={{ marginTop: 14, fontSize: ".86rem" }}>
                <dt>Pays</dt><dd>{b.pays}</dd><dt>Siège</dt><dd>{b.ville}</dd><dt>Année</dt><dd>{b.annee}</dd><dt>Indice</dt><dd>{b.indice}</dd><dt>Devise</dt><dd>{b.devise}</dd><dt>Régulateur</dt><dd>{b.regulateur}</dd>
              </dl>
              <a className="link" href={b.site} target="_blank" rel="noopener" style={{ marginTop: 14, fontSize: ".86rem" }}>Site officiel ↗</a>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="section-head"><div><span className="eyebrow">Frise</span><h2>De la plus ancienne à la plus jeune</h2></div></Reveal>
        <Reveal className="chart-shell" style={{ overflowX: "auto" }}>
          <div style={{ position: "relative", minWidth: 760, height: 150 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 2, background: "linear-gradient(90deg,var(--indigo),var(--kola))" }} />
            {oldest.map((b, i) => { const y = parseInt(b.annee), x = ((y - 1880) / (2025 - 1880)) * 100; return (
              <div key={b.sigle} style={{ position: "absolute", left: `${x}%`, top: i % 2 ? 84 : 6, transform: "translateX(-50%)", textAlign: "center", width: 70 }}>
                {i % 2 === 0 && <><div className="mono" style={{ fontSize: ".72rem", fontWeight: 600, color: b.xofa ? "var(--kola-2)" : "var(--text)" }}>{b.sigle}</div><div className="muted mono" style={{ fontSize: ".66rem" }}>{y}</div></>}
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: b.xofa ? "var(--kola)" : "var(--indigo-2)", margin: i % 2 ? "-20px auto 6px" : "6px auto 0", position: "relative", top: i % 2 ? 0 : 12 }} />
                {i % 2 === 1 && <><div className="mono" style={{ fontSize: ".72rem", fontWeight: 600 }}>{b.sigle}</div><div className="muted mono" style={{ fontSize: ".66rem" }}>{y}</div></>}
              </div>
            ); })}
          </div>
        </Reveal>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="section-head"><h2>Comment fonctionne une bourse africaine</h2></Reveal>
        <div className="grid-4">
          <div className="card"><h3>Un régulateur</h3><p>Il agrée les intermédiaires, vise les émissions et protège les épargnants (AMF-UMOA pour la BRVM, COSUMAF pour la BVMAC…).</p></div>
          <div className="card"><h3>Des intermédiaires</h3><p>Courtiers agréés (les SGI dans l&apos;UEMOA) qui transmettent les ordres des investisseurs.</p></div>
          <div className="card"><h3>Un dépositaire central</h3><p>Il conserve les titres et assure le règlement-livraison (le DC/BR pour la BRVM).</p></div>
          <div className="card"><h3>Des indices</h3><p>Un indice large et des indices de référence plus étroits, comme le BRVM Composite et le BRVM 30.</p></div>
        </div>
      </section>
      <Banner>Faits de structure tirés des sites officiels des bourses : nous n&apos;affichons volontairement aucun chiffre de capitalisation ou de performance, qui change en permanence. Années : création ou démarrage de la bourse sous sa forme d&apos;origine.</Banner>
    </>
  );
}
