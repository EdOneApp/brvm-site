"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMarket } from "@/lib/market";
import { Banner, PageHero, Reveal } from "@/components/ui";
import * as P from "@/lib/drivePortfolio";
import { fmtFCFA, fmtNum, fmtPct, niceName, pctClass, arrow } from "@/lib/format";
import Spark from "@/components/charts/Spark";

export default function Portefeuille() {
  const d = useMarket();
  const [state, setState] = useState<"init" | "ready" | "in" | "error">("init");
  const [err, setErr] = useState("");
  const [list, setList] = useState<P.Item[]>([]);
  const [add, setAdd] = useState(""); const [qty, setQty] = useState(""); const [prix, setPrix] = useState("");
  useEffect(() => {
    P.loadGsi().then(() => { P.init(l => { setList(l); setState("in"); }, e => { setErr(e); setState("error"); }); setState("ready"); }).catch(() => { setErr("Impossible de charger la connexion Google."); setState("error"); });
  }, []);
  const rows = d ? list.map(i => ({ i, s: d.actions[i.code] })).filter(x => x.s) : [];
  const val = rows.reduce((t, { i, s }) => t + (i.qty || 0) * s.history[s.history.length - 1].cours, 0);
  const cost = rows.reduce((t, { i }) => t + (i.qty && i.prix ? i.qty * i.prix : 0), 0);
  const all = d ? Object.keys(d.actions).sort() : [];
  async function doAdd() { if (!add) return; setList(await P.upsert({ code: add, type: "action", addedAt: new Date().toISOString(), ...(qty ? { qty: +qty } : {}), ...(prix ? { prix: +prix } : {}) })); setAdd(""); setQty(""); setPrix(""); }
  return (
    <>
      <PageHero eyebrow="Privé · stocké dans VOTRE Google Drive" title="Mon portefeuille" lead="Suivez une liste de titres, et si vous le souhaitez la quantité et le prix d'achat. Vos données sont enregistrées dans un fichier privé de votre propre Google Drive (dossier caché de l'application) : ce site n'y accède qu'une fois connecté, et personne d'autre ne peut les voir." />
      <Reveal className="card" style={{ marginBottom: 24 }}>
        {state === "in" ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <span>✅ Connecté : portefeuille synchronisé avec votre Google Drive.</span>
            <button className="btn btn-sm" onClick={() => { P.signOut(); setList([]); setState("ready"); }}>Se déconnecter</button>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div><b>Connectez-vous avec Google</b><p className="muted" style={{ margin: "4px 0 0", fontSize: ".86rem" }}>Accès limité à un seul fichier privé créé par Xofa dans votre Drive. Aucune autre donnée n&apos;est lue.</p></div>
            <button className="btn btn-primary" disabled={state !== "ready"} onClick={() => P.signIn()}>Se connecter avec Google</button>
          </div>
        )}
        {state === "error" && <div style={{ marginTop: 12 }}><Banner kind="warn" icon="!">Connexion impossible : {err}</Banner></div>}
      </Reveal>
      {state === "in" && d && (
        <>
          <div className="filters">
            <select value={add} onChange={e => setAdd(e.target.value)} aria-label="Titre"><option value="">Choisir un titre…</option>{all.map(c => <option key={c} value={c}>{c} · {niceName(d.actions[c].nom)}</option>)}</select>
            <input type="search" inputMode="numeric" placeholder="Quantité (optionnel)" value={qty} onChange={e => setQty(e.target.value.replace(/\D/g, ""))} style={{ flex: "0 1 190px" }} aria-label="Quantité" />
            <input type="search" inputMode="numeric" placeholder="Prix d'achat (optionnel)" value={prix} onChange={e => setPrix(e.target.value.replace(/[^\d.]/g, ""))} style={{ flex: "0 1 210px" }} aria-label="Prix d'achat" />
            <button className="btn btn-primary" onClick={doAdd}>+ Ajouter</button>
          </div>
          {val > 0 && <div className="board" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 18 }}>
            <div className="board-cell"><div className="label">Valeur estimée</div><div className="value">{fmtFCFA(val)}</div></div>
            <div className="board-cell"><div className="label">Prix de revient</div><div className="value">{cost ? fmtFCFA(cost) : "—"}</div></div>
            <div className="board-cell"><div className="label">Plus ou moins-value latente</div><div className={`value ${pctClass(val - cost)}`}>{cost ? `${fmtFCFA(val - cost)} (${fmtPct((val / cost - 1) * 100)})` : "—"}</div></div>
          </div>}
          <div className="table-shell">
            <table className="data"><thead><tr><th>Titre</th><th className="num">Cours</th><th className="num">Variation</th><th className="num">Tendance</th><th className="num">Quantité</th><th className="num">Valeur</th><th className="num">+/- value</th><th></th></tr></thead>
              <tbody>{rows.length ? rows.map(({ i, s }) => { const l = s.history[s.history.length - 1]; const v = (i.qty || 0) * l.cours; const pv = i.qty && i.prix ? v - i.qty * i.prix : null; return (
                <tr key={i.code} style={{ cursor: "default" }}>
                  <td><Link href={`/detail?type=action&code=${i.code}`}><span className="code-badge">{i.code}</span> <span className="name-cell">{niceName(s.nom)}</span></Link></td>
                  <td className="num">{fmtNum(l.cours)}</td><td className={`num ${pctClass(l.variation)}`}>{arrow(l.variation)} {fmtPct(l.variation)}</td>
                  <td className="num" style={{ width: 100 }}><Spark values={s.history.slice(-20).map(p => p.cours)} /></td>
                  <td className="num">{i.qty ? fmtNum(i.qty) : "—"}</td><td className="num">{i.qty ? fmtNum(v) : "—"}</td>
                  <td className={`num ${pctClass(pv)}`}>{pv !== null ? fmtNum(pv) : "—"}</td>
                  <td><button className="btn btn-sm" onClick={async () => setList(await P.remove(i.code))}>Retirer</button></td>
                </tr>
              ); }) : <tr><td colSpan={8} style={{ padding: 28, textAlign: "center", color: "var(--muted)" }}>Votre portefeuille est vide : ajoutez un titre ci-dessus.</td></tr>}</tbody></table>
          </div>
        </>
      )}
      <p className="muted" style={{ fontSize: ".82rem", marginTop: 20 }}>Le portefeuille est une liste de suivi personnelle, pas un compte-titres réel : aucun ordre n&apos;est passé, aucune donnée bancaire n&apos;est demandée. Voir notre <Link className="link" href="/politique-confidentialite">politique de confidentialité</Link>.</p>
    </>
  );
}
