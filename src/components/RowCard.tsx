import Link from "next/link";
export default function RowCard({ href, code, title, tag, tagCls, price, extras = [] }: { href: string; code: string; title: string; tag?: string; tagCls?: string; price?: string; extras?: [string, string][] }) {
  return (
    <Link href={href} className="card row-card">
      <div className="row-card-head"><div><span className="code-badge">{code}</span><div className="row-card-title">{title}</div></div>{tag !== undefined && <span className={`tag ${tagCls}`}>{tag}</span>}</div>
      {price !== undefined && <div className="row-card-price">{price}</div>}
      {extras.length > 0 && <div className="row-card-extras">{extras.map(([l, v]) => <div className="field" key={l}><span className="l">{l}</span><span className="v">{v}</span></div>)}</div>}
    </Link>
  );
}
