import Link from "next/link";
export default function NotFound() {
  return (
    <div style={{ padding: "100px 0", textAlign: "center" }}>
      <div className="code-big">ERREUR 404</div>
      <h1 style={{ marginTop: 16 }}>Cette page n&apos;est pas cotée.</h1>
      <p className="lead" style={{ margin: "0 auto 28px" }}>Le lien est peut-être ancien, ou la page a changé d&apos;adresse.</p>
      <div className="hero-actions" style={{ justifyContent: "center" }}><Link className="btn btn-primary" href="/">Tableau de bord</Link><Link className="btn" href="/actions">Les actions</Link></div>
    </div>
  );
}
