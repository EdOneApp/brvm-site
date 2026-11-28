import Link from "next/link";
import Mark from "./Mark";
import { NAV } from "@/lib/nav";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="foot-big">Investir, <em>c&apos;est</em><br />comprendre d&apos;abord.</p>
        <div className="foot-grid">
          <div>
            <Link href="/" className="brand" style={{ marginBottom: 14 }}><Mark id="f" /><div>Xofa</div></Link>
            <p>Tableau de bord indépendant de la Bourse Régionale des Valeurs Mobilières, construit à partir des données publiques de <a href="https://www.brvm.org" target="_blank" rel="noopener" style={{ color: "var(--indigo-2)" }}>brvm.org</a>. Il ne remplace ni les publications officielles de la BRVM, ni le Bulletin Officiel de la Cote.</p>
          </div>
          {NAV.map(g => (
            <div key={g.label}><h4>{g.label}</h4>{g.items.map(i => <Link key={i.href} href={i.href}>{i.label}</Link>)}</div>
          ))}
        </div>
        <div className="disclaimer">
          Cours différés, issus des pages publiques de brvm.org et historisés automatiquement. Xofa fournit des informations générales et des calculs indicatifs : rien sur ce site n&apos;est un conseil en investissement personnalisé. Les performances passées ne préjugent pas des performances futures. Avant toute décision, adressez-vous à une SGI agréée par l&apos;AMF-UMOA.
          <br /><br />
          <Link href="/politique-confidentialite">Politique de confidentialité</Link> · <Link href="/conditions-utilisation">Conditions d&apos;utilisation</Link> · <Link href="/sources">Sources et méthode</Link> · Xofa n&apos;est pas affilié à la BRVM.
        </div>
        <div className="credit-line">
          <span>© {new Date().getFullYear()} Xofa · Données publiques de la BRVM</span>
          <a className="me" href="https://guedegbe.com" target="_blank" rel="noopener" data-cursor="Portfolio">Réalisé par <b>Daniel Guedegbe</b> ↗</a>
        </div>
      </div>
    </footer>
  );
}
