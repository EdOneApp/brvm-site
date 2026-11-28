import Link from "next/link";
import { notFound } from "next/navigation";
import { SOCIETES, SECT_COL, profil } from "@/lib/societes";
import seed from "@/data/seed.json";
const SEED = seed as unknown as { actions: Record<string, { nom: string }> };
import { niceName } from "@/lib/format";
import SocieteLive from "@/components/pages/SocieteLive";
import { Reveal } from "@/components/ui";

export function generateStaticParams() { return Object.keys(SOCIETES).map(code => ({ code })); }
export const dynamicParams = false;
const nameOf = (code: string) => SOCIETES[code]?.nomComplet || niceName(SEED.actions[code]?.nom) || code;
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = profil(code);
  return { title: `${nameOf(code)} (${code})`, description: p ? p.texte.slice(0, 155) : `${nameOf(code)}, société cotée à la BRVM.` };
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const s = SOCIETES[code]; if (!s) notFound();
  const p = profil(code);
  return (
    <>
      <section className="page-hero">
        <Reveal><Link href="/societes" className="link" style={{ fontSize: ".86rem" }}>← Toutes les sociétés</Link></Reveal>
        <Reveal delay={0.04}><div className="code-big" style={{ marginTop: 18 }}>{code} · {s.secteur.toUpperCase()}</div></Reveal>
        <Reveal delay={0.08}><h1 style={{ maxWidth: "24ch" }}>{nameOf(code)}</h1></Reveal>
        <Reveal delay={0.12}><p className="lead">{p?.texte || s.activite}</p></Reveal>
      </section>
      <div className="grid-2" style={{ gridTemplateColumns: "1fr 1.2fr", alignItems: "start" }}>
        <Reveal className="card">
          <dl className="kv">
            <dt>Code</dt><dd className="mono">{code}</dd>
            <dt>Secteur</dt><dd><span className="tag" style={{ background: SECT_COL[s.secteur] + "22", color: SECT_COL[s.secteur] }}>{s.secteur}</span></dd>
            <dt>Pays</dt><dd>{s.pays}</dd>
            <dt>Activité</dt><dd>{s.activite}</dd>
            <dt>Cotée depuis</dt><dd>{s.introduction ? `le ${s.introduction}` : "date non renseignée sur brvm.org"}</dd>
            {s.site && <><dt>Site officiel</dt><dd><a className="link" href={s.site} target="_blank" rel="noopener">{s.site.replace(/^https?:\/\//, "")} ↗</a></dd></>}
            {s.fiche && <><dt>Fiche émetteur</dt><dd><a className="link" href={s.fiche} target="_blank" rel="noopener">brvm.org ↗</a></dd></>}
          </dl>
        </Reveal>
        {p && <Reveal className="card" delay={0.08}><div className="k-label" style={{ marginBottom: 12 }}>Métiers et services</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{p.services.map(x => <span key={x} className="tag tag-line" style={{ fontSize: ".82rem", padding: "8px 12px" }}>{x}</span>)}</div>
          {s.introduction === "16/09/1998" && <p style={{ marginTop: 18, fontSize: ".9rem" }}>Elle fait partie des sociétés cotées dès la première séance de la BRVM, le 16 septembre 1998, héritées de l&apos;ancienne Bourse des Valeurs d&apos;Abidjan. <Link className="link" href="/histoire">L&apos;histoire de la BRVM</Link></p>}
        </Reveal>}
      </div>
      <section className="section"><Reveal className="section-head"><h2>En bourse</h2></Reveal><SocieteLive code={code} /></section>
      <p className="muted" style={{ fontSize: ".78rem" }}>Présentation rédigée par Xofa à partir d&apos;informations publiques, sans chiffre financier. Pour les comptes, dividendes et documents officiels, consultez la fiche émetteur sur brvm.org et le site de la société.</p>
    </>
  );
}
